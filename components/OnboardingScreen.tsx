
import React, { useState } from 'react';
import { Button } from './Button';
import { IMAGES } from '../services/imageAssets';

interface OnboardingScreenProps {
  onComplete: (name: string, age: number) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [step, setStep] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1 && name.trim()) {
        setStep(2);
    } else if (step === 2 && age) {
        onComplete(name, parseInt(age));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#050505] flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-[#050505] to-black">
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" style={{ 
          backgroundImage: 'linear-gradient(#00FF94 1px, transparent 1px), linear-gradient(90deg, #00FF94 1px, transparent 1px)', 
          backgroundSize: '40px 40px',
          transform: 'perspective(500px) rotateX(60deg) translateY(-100px) scale(2)'
      }}></div>

      <div className="max-w-md w-full bg-[#0f111a] border border-neon-green/30 p-8 rounded-3xl relative shadow-[0_0_50px_rgba(0,255,148,0.1)] animate-cyber-enter z-10">
        
        <div className="text-center mb-8">
            <div className="w-20 h-20 bg-neon-green/10 rounded-full flex items-center justify-center text-4xl mx-auto mb-4 border border-neon-green animate-pulse">
                🚀
            </div>
            <h1 className="text-3xl font-black text-white tracking-tighter mb-2">
                NEXUS <span className="text-neon-green">LAB</span>
            </h1>
            <p className="text-gray-400 text-sm font-mono tracking-widest">SISTEMA DE RECLUTAMIENTO</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
            {step === 1 && (
                <div className="animate-slide-up">
                    <label className="block text-neon-blue text-xs font-bold uppercase tracking-widest mb-2">Identificación</label>
                    <input 
                        type="text" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        placeholder="Ingresa tu nombre o alias"
                        className="w-full bg-black border border-gray-700 rounded-xl px-4 py-4 text-white text-lg focus:border-neon-green focus:outline-none focus:shadow-[0_0_15px_rgba(0,255,148,0.3)] transition-all"
                        autoFocus
                        required
                    />
                    <p className="text-gray-500 text-xs mt-2">Este será tu nombre de Cadete en el sistema.</p>
                </div>
            )}

            {step === 2 && (
                <div className="animate-slide-up">
                    <label className="block text-neon-purple text-xs font-bold uppercase tracking-widest mb-2">Sincronización de Edad</label>
                    <input 
                        type="number" 
                        value={age} 
                        onChange={(e) => setAge(e.target.value)} 
                        placeholder="Tu edad"
                        min="5"
                        max="99"
                        className="w-full bg-black border border-gray-700 rounded-xl px-4 py-4 text-white text-lg focus:border-neon-purple focus:outline-none focus:shadow-[0_0_15px_rgba(188,19,254,0.3)] transition-all"
                        autoFocus
                        required
                    />
                    <p className="text-gray-500 text-xs mt-2">Usaremos esto para calibrar la dificultad.</p>
                </div>
            )}

            <Button type="submit" variant="primary" fullWidth className="shadow-neon-green text-lg py-4 mt-4">
                {step === 1 ? 'SIGUIENTE ➔' : 'INICIAR MISIÓN ⚡'}
            </Button>
        </form>
      </div>
    </div>
  );
};
