import React, { useState, useEffect } from 'react';
import { Button } from '../Button';
import { SimulationGuide } from '../../types';

interface SlopeSimProps {
  guide: SimulationGuide;
  onSuccess: () => void;
}

export const SlopeSim: React.FC<SlopeSimProps> = ({ guide, onSuccess }) => {
  const [slope, setSlope] = useState(1);
  const [intercept, setIntercept] = useState(0);
  const [targetSlope, setTargetSlope] = useState(1);
  const [targetIntercept, setTargetIntercept] = useState(0);
  const [showGuide, setShowGuide] = useState(true);

  useEffect(() => {
    const range = guide.config.slopeRange || 2;
    const m = Math.floor(Math.random() * range) + 1;
    const isNegative = range > 3 && Math.random() > 0.5;
    setTargetSlope(isNegative ? -m : m);
    setTargetIntercept(Math.floor(Math.random() * 6) - 3);
  }, [guide]);

  const checkAnswer = () => {
    if (slope === targetSlope && intercept === targetIntercept) {
      onSuccess();
    }
  };

  // SVG Graph settings
  const width = 300;
  const height = 300;
  const range = 10; 
  const scale = width / (range * 2);

  const getLineCoords = (m: number, b: number) => {
    const x1 = -range;
    const y1 = m * x1 + b;
    const x2 = range;
    const y2 = m * x2 + b;
    return {
        x1: (x1 + range) * scale,
        y1: height - (y1 + range) * scale,
        x2: (x2 + range) * scale,
        y2: height - (y2 + range) * scale
    };
  };

  const userLine = getLineCoords(slope, intercept);
  const targetLine = getLineCoords(targetSlope, targetIntercept);

  return (
    <div className="flex flex-col items-center w-full relative h-full">
        
        {/* Mission Briefing Overlay */}
        {showGuide && (
        <div className="absolute inset-0 z-30 bg-black/95 backdrop-blur-xl rounded-[1rem] flex items-center justify-center p-4">
            <div className="text-center max-w-md w-full">
                <h3 className="text-neon-blue font-black text-xl mb-4 tracking-widest">{guide.title}</h3>
                <div className="text-left bg-gray-900 border border-gray-700 p-6 rounded-xl mb-8 space-y-4 shadow-2xl">
                     <p className="text-white text-sm font-medium">{guide.objective}</p>
                     <p className="text-neon-purple text-xs font-mono mt-2">{guide.controlsExplanation}</p>
                </div>
                <Button onClick={() => setShowGuide(false)} variant="primary" fullWidth className="shadow-neon-blue animate-pulse py-3">
                    CONFIGURAR SISTEMA
                </Button>
            </div>
        </div>
        )}

        <div className="flex flex-col md:flex-row gap-4 items-center justify-center w-full flex-1 overflow-y-auto min-h-0">
            
            {/* Graph Visualization - Centered and constrained */}
            <div className="bg-slate-900 p-2 md:p-4 rounded-3xl border border-gray-700 shadow-2xl relative order-2 md:order-1 flex-none w-[280px] h-[280px] md:w-[320px] md:h-[320px]">
                <div className="absolute top-4 right-4 text-right z-10">
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">OBJETIVO</p>
                    <p className="text-xs md:text-sm font-mono text-neon-green bg-black/50 px-2 rounded border border-neon-green/30">
                        y = {targetSlope}x {targetIntercept >= 0 ? '+' : ''}{targetIntercept}
                    </p>
                </div>
                
                <div className="rounded-xl flex justify-center border border-gray-800 relative bg-[#0B0C15] overflow-hidden w-full h-full">
                    <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" className="overflow-visible">
                        {/* Grid */}
                        <defs>
                            <pattern id="grid" width={scale} height={scale} patternUnits="userSpaceOnUse">
                                <path d={`M ${scale} 0 L 0 0 0 ${scale}`} fill="none" stroke="#1e293b" strokeWidth="1"/>
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                        
                        {/* Axes */}
                        <line x1={width/2} y1={0} x2={width/2} y2={height} stroke="#475569" strokeWidth="2" />
                        <line x1={0} y1={height/2} x2={width} y2={height/2} stroke="#475569" strokeWidth="2" />
                        
                        {/* Target Line (Ghost) */}
                        <line 
                            x1={targetLine.x1} y1={targetLine.y1} 
                            x2={targetLine.x2} y2={targetLine.y2} 
                            stroke="#10B981" 
                            strokeWidth="4" 
                            strokeDasharray="8,8"
                            opacity="0.3"
                        />

                        {/* User Line (Active) */}
                        <line 
                            x1={userLine.x1} y1={userLine.y1} 
                            x2={userLine.x2} y2={userLine.y2} 
                            stroke="#F97316" 
                            strokeWidth="4" 
                            strokeLinecap="round"
                            className="drop-shadow-[0_0_10px_rgba(249,115,22,1)]"
                        />
                        
                        {/* Points */}
                        <circle cx={width/2} cy={height - (intercept + range)*scale} r="4" fill="#F97316" />
                    </svg>
                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-row md:flex-col gap-2 md:gap-4 w-full md:w-auto max-w-xs order-1 md:order-2 flex-shrink-0">
                <div className="bg-cyber-card p-3 rounded-2xl border border-gray-700 shadow-xl flex-1">
                    <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1 tracking-widest">Pendiente (m)</label>
                    <div className="flex items-center justify-between bg-black rounded-xl p-1 border border-gray-800">
                        <button onClick={() => setSlope(s => s - 1)} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-neon-orange hover:text-white transition font-bold text-lg">-</button>
                        <span className="text-lg md:text-xl font-bold font-mono text-white">{slope}</span>
                        <button onClick={() => setSlope(s => s + 1)} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-neon-orange hover:text-white transition font-bold text-lg">+</button>
                    </div>
                </div>

                <div className="bg-cyber-card p-3 rounded-2xl border border-gray-700 shadow-xl flex-1">
                    <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1 tracking-widest">Intercepto (b)</label>
                    <div className="flex items-center justify-between bg-black rounded-xl p-1 border border-gray-800">
                        <button onClick={() => setIntercept(s => s - 1)} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-neon-orange hover:text-white transition font-bold text-lg">-</button>
                        <span className="text-lg md:text-xl font-bold font-mono text-white">{intercept}</span>
                        <button onClick={() => setIntercept(s => s + 1)} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-neon-orange hover:text-white transition font-bold text-lg">+</button>
                    </div>
                </div>
            </div>
        </div>

        <div className="mt-4 flex-none w-full max-w-xs pb-4">
             <Button onClick={checkAnswer} variant="secondary" fullWidth className="shadow-neon-blue py-3">
                VERIFICAR TRAZADO
            </Button>
        </div>
    </div>
  );
};