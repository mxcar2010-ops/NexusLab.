import React from 'react';

interface LoadingScreenProps {
  message: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center animate-fade-in w-full">
      <div className="relative w-32 h-32 mb-8">
        {/* Outer Ring */}
        <div className="absolute inset-0 border-t-4 border-accent rounded-full animate-spin"></div>
        {/* Inner Ring */}
        <div className="absolute inset-4 border-b-4 border-primary rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
        
        {/* Center Icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-4xl animate-pulse">⚛️</span>
        </div>
      </div>
      
      <h2 className="text-3xl font-heading font-bold text-white mb-3 tracking-wide">
        CALCULANDO
      </h2>
      <div className="h-1 w-48 bg-gray-800 rounded-full overflow-hidden mb-4">
        <div className="h-full bg-gradient-to-r from-primary to-accent animate-pulse-slow w-full"></div>
      </div>
      <p className="text-gray-400 font-mono text-sm uppercase tracking-widest">{message}</p>
    </div>
  );
};