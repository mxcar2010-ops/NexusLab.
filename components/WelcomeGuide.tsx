import React from 'react';
import { Button } from './Button';

interface WelcomeGuideProps {
  onClose: () => void;
}

export const WelcomeGuide: React.FC<WelcomeGuideProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
      <div className="bg-cyber-card border-2 border-neon-blue rounded-3xl max-w-lg w-full p-8 relative shadow-[0_0_50px_rgba(6,182,212,0.3)]">
        
        {/* Hologram Effect */}
        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 w-24 h-24 bg-neon-blue/20 rounded-full blur-xl"></div>
        <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 text-6xl animate-float">
          👨‍🏫
        </div>

        <div className="mt-8 text-center">
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-white mb-2">
            HOLA, SOY FABI10
          </h2>
          <p className="text-neon-blue font-mono text-xs tracking-[0.2em] mb-6">TU GUÍA EN NEXUS LAB</p>
          
          <div className="text-gray-300 space-y-4 text-left bg-slate-900/50 p-6 rounded-xl border border-gray-700 mb-8">
            <p>👋 ¡Bienvenido cadete! Aquí convertimos el conocimiento en poder.</p>
            <p>🚀 <strong>Tu misión:</strong> Completar 3 módulos de ciencias.</p>
            <p>⚙️ <strong>El Proceso:</strong>
              <ul className="list-disc list-inside mt-2 ml-2 text-sm text-gray-400">
                <li>Analiza la <strong>Teoría</strong> (Diapositivas).</li>
                <li>Supera el <strong>Quiz</strong> (Cuidado con tus ❤️).</li>
                <li>Debate con la <strong>IA</strong> en el Chat.</li>
                <li>Domina la <strong>Simulación</strong> final.</li>
              </ul>
            </p>
          </div>

          <Button onClick={onClose} variant="primary" fullWidth className="shadow-neon-blue animate-pulse-fast">
            ENTENDIDO, PROFESOR
          </Button>
        </div>
      </div>
    </div>
  );
};