
import React, { useState, useEffect } from 'react';
import { Button } from '../Button';
import { SimulationGuide } from '../../types';

interface ChemistrySimProps {
  guide: SimulationGuide;
  onSuccess: () => void;
}

export const ChemistrySim: React.FC<ChemistrySimProps> = ({ guide, onSuccess }) => {
  const [type, setType] = useState<'water'|'ammonia'|'combustion'|'photosynthesis'>('water');
  const [showGuide, setShowGuide] = useState(true);
  
  useEffect(() => {
    if (guide.config.moleculeType) {
        setType(guide.config.moleculeType);
    }
  }, [guide]);

  // Default coeffs state, resize based on config
  const [coeffs, setCoeffs] = useState([1, 1, 1, 1]); 

  const configs = {
      water: {
          equation: "H₂ + O₂ → H₂O",
          slots: 3,
          labels: ['H₂', 'O₂', 'H₂O'],
          colors: [['#38bdf8'], ['#ef4444'], ['#38bdf8', '#ef4444']],
          check: (c: number[]) => c[0]===2 && c[1]===1 && c[2]===2
      },
      ammonia: {
          equation: "N₂ + H₂ → NH₃",
          slots: 3,
          labels: ['N₂', 'H₂', 'NH₃'],
          colors: [['#a855f7'], ['#38bdf8'], ['#a855f7', '#38bdf8']],
          check: (c: number[]) => c[0]===1 && c[1]===3 && c[2]===2
      },
      combustion: {
          equation: "CH₄ + O₂ → CO₂ + H₂O",
          slots: 4,
          labels: ['CH₄', 'O₂', 'CO₂', 'H₂O'],
          colors: [['#22c55e', '#38bdf8'], ['#ef4444'], ['#22c55e', '#ef4444'], ['#38bdf8', '#ef4444']],
          check: (c: number[]) => c[0]===1 && c[1]===2 && c[2]===1 && c[3]===2
      },
      photosynthesis: {
          equation: "CO₂ + H₂O → C₆H₁₂O₆ + O₂",
          slots: 4,
          labels: ['CO₂', 'H₂O', 'C₆H₁₂O₆', 'O₂'],
          colors: [['#22c55e', '#ef4444'], ['#38bdf8', '#ef4444'], ['#22c55e', '#38bdf8', '#ef4444'], ['#ef4444']],
          check: (c: number[]) => c[0]===6 && c[1]===6 && c[2]===1 && c[3]===6
      }
  };

  const currentConfig = configs[type];

  // Reset coeffs when type changes
  useEffect(() => {
      setCoeffs(new Array(currentConfig.slots).fill(1));
  }, [type, currentConfig.slots]);

  const checkAnswer = () => {
    if (currentConfig.check(coeffs)) {
      onSuccess();
    }
  };

  const updateCoeff = (index: number, val: number) => {
      const newCoeffs = [...coeffs];
      newCoeffs[index] = Math.max(1, Math.min(12, val)); // Allow up to 12 for photosynthesis
      setCoeffs(newCoeffs);
  };

  return (
    <div className="flex flex-col items-center w-full relative h-full">
        
        {/* Mission Briefing Overlay */}
        {showGuide && (
        <div className="absolute inset-0 z-30 bg-black/95 backdrop-blur-xl rounded-[1rem] flex items-center justify-center p-4">
            <div className="text-center max-w-md w-full">
                <h3 className="text-neon-green font-black text-2xl mb-4 tracking-widest">{guide.title}</h3>
                <div className="text-left bg-gray-900 border border-gray-700 p-6 rounded-2xl mb-8 space-y-4 shadow-2xl">
                    <p className="text-white text-sm font-medium">{guide.objective}</p>
                    <div className="h-px bg-gray-700 my-2"></div>
                    <p className="text-neon-blue text-xs font-mono mt-2">{guide.controlsExplanation}</p>
                </div>
                <Button onClick={() => setShowGuide(false)} variant="primary" fullWidth className="shadow-neon-green animate-pulse py-3">
                    ENTRAR AL LABORATORIO
                </Button>
            </div>
        </div>
        )}

        <div className="text-center mb-6 w-full flex-none">
            <div className="bg-black/50 px-6 py-3 rounded-2xl border border-white/10 inline-block shadow-lg backdrop-blur-md">
                <span className="font-mono text-neon-green text-lg md:text-2xl font-bold tracking-widest break-all">{currentConfig.equation}</span>
            </div>
        </div>

        {/* Scrollable Molecule Area */}
        <div className="flex-1 w-full overflow-y-auto min-h-0 mb-4 px-2">
            <div className="flex flex-wrap justify-center items-center content-start gap-4 md:gap-6 pb-4">
                {currentConfig.labels.map((label, i) => {
                    return (
                        <React.Fragment key={i}>
                            {i > 0 && (
                                <span className="text-xl md:text-3xl font-black text-gray-600 self-center">
                                    {i === (type === 'combustion' || type === 'photosynthesis' ? 2 : 2) ? '→' : '+'}
                                </span>
                            )}
                            
                            <div className="flex flex-col items-center p-3 md:p-4 bg-slate-900/80 border border-gray-700 rounded-3xl shadow-xl transition-all hover:border-neon-blue/50 group min-w-[100px] md:min-w-[140px]">
                                
                                {/* Coefficient Input */}
                                <div className="relative mb-2 md:mb-4">
                                    <input 
                                        type="number" 
                                        value={coeffs[i] || 1} 
                                        onChange={e => updateCoeff(i, parseInt(e.target.value))}
                                        className="w-12 h-12 md:w-16 md:h-16 text-center text-xl md:text-3xl font-black bg-black rounded-2xl border-2 border-gray-600 focus:border-neon-green outline-none text-white transition-all z-10 relative"
                                    />
                                </div>
                                
                                <span className="font-bold text-gray-300 text-sm md:text-lg mb-2 font-mono">{label}</span>
                                
                                {/* 3D Atom Visualization (Simplified for performance) */}
                                <div className="flex flex-wrap gap-1 md:gap-2 mt-2 w-full justify-center max-w-[120px]">
                                    {Array.from({ length: Math.min(6, coeffs[i] || 1) }).map((_, idx) => (
                                        <div key={idx} className="relative w-3 h-3 md:w-5 md:h-5" style={{ animationDelay: `${idx * 0.1}s` }}>
                                            <div 
                                                className="absolute inset-0 rounded-full shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.5)]"
                                                style={{ 
                                                    background: `radial-gradient(circle at 30% 30%, white, ${currentConfig.colors[i][idx % currentConfig.colors[i].length]})` 
                                                }}
                                            ></div>
                                        </div>
                                    ))}
                                    {(coeffs[i] || 1) > 6 && <span className="text-xs text-gray-500">...</span>}
                                </div>
                            </div>
                        </React.Fragment>
                    );
                })}
            </div>
        </div>

        <div className="flex-none w-full max-w-xs pb-4">
             <Button onClick={checkAnswer} variant="primary" size="lg" fullWidth className="shadow-neon-green tracking-widest hover:scale-105">
                INICIAR REACCIÓN
            </Button>
        </div>
    </div>
  );
};
