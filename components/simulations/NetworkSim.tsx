
import React, { useState, useEffect } from 'react';
import { Button } from '../Button';
import { SimulationGuide } from '../../types';

interface NetworkSimProps {
  guide: SimulationGuide;
  onSuccess: () => void;
}

interface Dot {
    id: number;
    reqCoverage: number;
    reqSpeed: number;
    reqSubsidy: number;
    status: 'offline' | 'slow' | 'connected';
}

export const NetworkSim: React.FC<NetworkSimProps> = ({ guide, onSuccess }) => {
  const [showGuide, setShowGuide] = useState(true);
  
  const [budget, setBudget] = useState(4000);
  const [stats, setStats] = useState({
      coverage: 15,
      speed: 15,
      subsidy: 15
  });

  const [dots, setDots] = useState<Dot[]>([]);
  const [connectedCount, setConnectedCount] = useState(0);

  // Initialize Map
  useEffect(() => {
      const newDots = Array.from({ length: 40 }).map((_, i) => ({
          id: i,
          reqCoverage: Math.floor(Math.random() * 70) + 10, // 10-80
          reqSpeed: Math.floor(Math.random() * 70) + 10,
          reqSubsidy: Math.floor(Math.random() * 60) + 5, // Lower subsidy req
          status: 'offline' as const
      }));
      setDots(newDots);
      // Recalculate initially
      const count = newDots.filter(d => {
           // Initial check (likely 0)
           const connected = (15 >= d.reqCoverage && 15 >= d.reqSpeed && 15 >= d.reqSubsidy);
           return connected;
      }).length;
      setConnectedCount(count);
  }, []);

  // Update Logic - Fixed for Synchronicity
  useEffect(() => {
      setDots(prevDots => {
          const updatedDots = prevDots.map(dot => {
              let status: 'offline'|'slow'|'connected' = 'offline';
              if (stats.coverage >= dot.reqCoverage) {
                  status = 'slow'; // Connected but maybe slow/expensive
                  if (stats.speed >= dot.reqSpeed && stats.subsidy >= dot.reqSubsidy) {
                      status = 'connected';
                  }
              }
              return { ...dot, status };
          });
          
          // Calculate count derived from the updated state
          const newCount = updatedDots.filter(d => d.status === 'connected').length;
          setConnectedCount(newCount);
          
          return updatedDots;
      });
  }, [stats]);

  useEffect(() => {
      if (connectedCount >= 32) { // 80% of 40 is 32
          setTimeout(onSuccess, 1500);
      }
  }, [connectedCount, onSuccess]);

  const costs = {
      coverage: Math.floor(stats.coverage * 1.2), // Cheaper multiplier
      speed: Math.floor(stats.speed * 1.2),
      subsidy: Math.floor(stats.subsidy * 1.2)
  };

  const buy = (type: 'coverage'|'speed'|'subsidy') => {
      const cost = costs[type];
      if (budget >= cost) {
          setBudget(b => b - cost);
          setStats(s => ({ ...s, [type]: s[type] + 10 })); // Stronger upgrade
      }
  };

  const restart = () => {
      setBudget(4000);
      setStats({ coverage: 15, speed: 15, subsidy: 15 });
  };

  const isStuck = budget < Math.min(costs.coverage, costs.speed, costs.subsidy) && connectedCount < 32;

  return (
    <div className="flex flex-col items-center w-full relative h-full bg-[#050505] text-white overflow-hidden">
        
        {/* Mission Briefing */}
        {showGuide && (
        <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-xl rounded-[1rem] flex items-center justify-center p-4">
            <div className="text-center max-w-md w-full border border-neon-pink/30 p-8 rounded-2xl shadow-[0_0_50px_rgba(255,0,85,0.2)]">
                <h3 className="text-neon-pink font-black text-2xl mb-2 tracking-widest uppercase">Mapa de Conexión</h3>
                <div className="text-left bg-gray-900/80 border border-gray-700 p-6 rounded-xl mb-8 space-y-4">
                    <p className="text-white text-sm">
                        Conecta al 80% de la población. Cada comunidad tiene necesidades diferentes.
                    </p>
                    <ul className="text-xs text-gray-300 space-y-2">
                        <li>📡 <strong>Cobertura:</strong> Para alcanzar la señal.</li>
                        <li>⚡ <strong>Velocidad:</strong> Para que funcione bien.</li>
                        <li>💸 <strong>Subsidio:</strong> Para que puedan pagarlo.</li>
                    </ul>
                </div>
                <Button onClick={() => setShowGuide(false)} variant="primary" fullWidth className="shadow-neon-pink bg-neon-pink text-black border-neon-pink hover:bg-white animate-pulse font-black tracking-widest">
                    INICIAR PROYECTO
                </Button>
            </div>
        </div>
        )}

        {/* TOP HUD */}
        <div className="w-full flex justify-between items-center bg-gray-900/90 p-4 rounded-b-2xl border-b border-gray-800 mb-2 backdrop-blur-md z-20">
             <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-gray-400">Presupuesto</span>
                <span className={`text-2xl font-mono font-bold ${budget < 200 ? 'text-neon-red animate-pulse' : 'text-neon-green'}`}>${budget}M</span>
             </div>
             <div className="text-center">
                 <span className="text-[10px] uppercase font-bold text-gray-400">Meta: 80%</span>
                 <div className="w-48 h-4 bg-gray-800 rounded-full mt-1 border border-gray-700 relative overflow-hidden">
                     <div className="h-full bg-neon-blue transition-all duration-500" style={{ width: `${(connectedCount / 40) * 100}%` }}></div>
                     <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow-md">
                         {Math.round((connectedCount / 40) * 100)}% CONECTADO
                     </span>
                 </div>
             </div>
        </div>

        {/* MAP VISUALIZATION */}
        <div className="flex-1 w-full relative flex items-center justify-center p-4 bg-gray-900/20 rounded-xl my-2 border border-white/5 overflow-y-auto">
            <div className="grid grid-cols-5 sm:grid-cols-8 gap-3 p-4">
                {dots.map((dot) => {
                    // Logic to see what is missing
                    const missingSignal = stats.coverage < dot.reqCoverage;
                    const missingSpeed = stats.speed < dot.reqSpeed;
                    const missingSubsidy = stats.subsidy < dot.reqSubsidy;

                    return (
                        <div 
                            key={dot.id}
                            className={`w-8 h-8 rounded-full transition-all duration-500 shadow-lg flex items-center justify-center text-[10px] relative
                                ${dot.status === 'connected' ? 'bg-neon-green shadow-[0_0_10px_#00FF94] scale-110' : 
                                  dot.status === 'slow' ? 'bg-yellow-400 shadow-[0_0_5px_#FACC15]' : 
                                  'bg-red-900 opacity-50'}
                            `}
                        >
                            {/* Status Icon Overlay */}
                            {dot.status !== 'connected' && (
                                <span className="absolute -top-1 -right-1 text-xs">
                                    {missingSignal ? '📡' : missingSpeed ? '⚡' : missingSubsidy ? '💸' : ''}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>

        {/* CONTROLS */}
        <div className="w-full p-4 grid grid-cols-3 gap-2 md:gap-4 bg-gray-900/80 backdrop-blur-md border-t border-gray-800 flex-none">
             
             {/* UPGRADE 1 */}
             <button onClick={() => buy('coverage')} disabled={budget < costs.coverage} 
                className="flex flex-col items-center p-3 rounded-xl border border-neon-orange bg-black/40 hover:bg-neon-orange/20 disabled:opacity-30 disabled:border-gray-700 transition-all">
                 <span className="text-xl mb-1">📡</span>
                 <span className="text-[10px] font-bold uppercase text-neon-orange">Nivel {Math.floor(stats.coverage/10)}</span>
                 <span className="text-xs font-mono mt-1 text-gray-400">${costs.coverage}M</span>
             </button>

             {/* UPGRADE 2 */}
             <button onClick={() => buy('speed')} disabled={budget < costs.speed} 
                className="flex flex-col items-center p-3 rounded-xl border border-neon-blue bg-black/40 hover:bg-neon-blue/20 disabled:opacity-30 disabled:border-gray-700 transition-all">
                 <span className="text-xl mb-1">⚡</span>
                 <span className="text-[10px] font-bold uppercase text-neon-blue">Nivel {Math.floor(stats.speed/10)}</span>
                 <span className="text-xs font-mono mt-1 text-gray-400">${costs.speed}M</span>
             </button>

             {/* UPGRADE 3 */}
             <button onClick={() => buy('subsidy')} disabled={budget < costs.subsidy} 
                className="flex flex-col items-center p-3 rounded-xl border border-neon-green bg-black/40 hover:bg-neon-green/20 disabled:opacity-30 disabled:border-gray-700 transition-all">
                 <span className="text-xl mb-1">💸</span>
                 <span className="text-[10px] font-bold uppercase text-neon-green">Nivel {Math.floor(stats.subsidy/10)}</span>
                 <span className="text-xs font-mono mt-1 text-gray-400">${costs.subsidy}M</span>
             </button>
        </div>

        {isStuck && (
            <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 bg-black/80 p-4 rounded-xl border border-red-500 animate-bounce">
                <Button onClick={restart} variant="danger" size="sm">REINICIAR</Button>
            </div>
        )}
    </div>
  );
};
