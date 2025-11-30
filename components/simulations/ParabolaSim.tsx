
import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../Button';
import { SimulationGuide } from '../../types';

interface ParabolaSimProps {
  guide: SimulationGuide;
  onSuccess: () => void;
}

export const ParabolaSim: React.FC<ParabolaSimProps> = ({ guide, onSuccess }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [angle, setAngle] = useState(45);
  const [velocity, setVelocity] = useState(50);
  const [isAnimating, setIsAnimating] = useState(false);
  const [targetHit, setTargetHit] = useState(false);
  const [showGuide, setShowGuide] = useState(true);

  // Dynamic Factors based on guide
  const gravity = guide.config.gravity !== undefined ? guide.config.gravity : 9.8; 
  const isZeroG = gravity === 0;

  // Adjust target location
  const targetX = isZeroG ? 700 : gravity < 4 ? 750 : gravity > 20 ? 300 : 600; 
  const targetRadius = 30;

  // For Zero G, target floats. For gravity, it's on ground.
  const getTargetY = (canvasHeight: number, scaleY: number) => {
      if (isZeroG) return canvasHeight / 2; // Middle of screen
      return canvasHeight - (50 * scaleY); // Ground
  };

  const fireProjectile = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setTargetHit(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    
    const resizeCanvas = () => {
      if (container.clientWidth > 0) {
        const newWidth = container.clientWidth;
        const newHeight = Math.min(400, container.clientWidth * 0.6);
        if (canvas.width !== newWidth || canvas.height !== newHeight) {
            canvas.width = newWidth;
            canvas.height = newHeight;
        }
      }
    };
    resizeCanvas();
    const resizeObserver = new ResizeObserver(() => window.requestAnimationFrame(resizeCanvas));
    resizeObserver.observe(container);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let t = 0;
    
    const draw = () => {
      if (canvas.width === 0 || canvas.height === 0) return;

      const scaleX = canvas.width / 800;
      const scaleY = canvas.height / 400;

      const g = gravity; 
      const startX = 50 * scaleX;
      const startY = canvas.height - (50 * scaleY);

      const v0 = velocity * 1.8 * Math.min(scaleX, scaleY);
      const theta = (angle * Math.PI) / 180;
      const v0x = v0 * Math.cos(theta);
      const v0y = v0 * Math.sin(theta);
      
      const scaledTargetX = targetX * scaleX;
      const scaledTargetY = getTargetY(canvas.height, scaleY);
      const scaledTargetRadius = targetRadius * Math.min(scaleX, scaleY);

      // Clear Canvas
      ctx.clearRect(0,0, canvas.width, canvas.height);

      // Draw Floor (Only if gravity exists)
      if (!isZeroG) {
          const groundY = canvas.height - (50 * scaleY);
          const groundGradient = ctx.createLinearGradient(0, groundY, 0, canvas.height);
          const theme = guide.config.theme;
          if (theme === 'mars') {
              groundGradient.addColorStop(0, '#7c2d12'); groundGradient.addColorStop(1, '#451a03');
          } else if (theme === 'moon') {
              groundGradient.addColorStop(0, '#334155'); groundGradient.addColorStop(1, '#0f172a');
          } else if (theme === 'storm') {
              groundGradient.addColorStop(0, '#3f3f46'); groundGradient.addColorStop(1, '#18181b');
          } else { // Earth
              groundGradient.addColorStop(0, '#15803d'); groundGradient.addColorStop(1, '#064e3b');
          }
          ctx.fillStyle = groundGradient;
          ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);
      }
      
      // Info
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = '12px "JetBrains Mono"';
      ctx.fillText(`g: ${g} m/s²`, 10, 20);

      // Cannon
      ctx.save();
      ctx.translate(startX, startY);
      ctx.rotate(-theta);
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.roundRect(0, -12 * scaleY, 50 * scaleX, 24 * scaleY, 5);
      ctx.fill();
      ctx.restore();
      
      // Target
      ctx.beginPath();
      ctx.arc(scaledTargetX, scaledTargetY, scaledTargetRadius, 0, Math.PI, true);
      ctx.fillStyle = targetHit ? '#10b981' : 'rgba(239, 68, 68, 0.5)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Projectile
      if (isAnimating) {
        const x = startX + v0x * t;
        // If zero gravity, no deceleration on Y (straight line). 
        // Note: Y coords in canvas are inverted (0 is top). 
        // Formula: y(t) = y0 - (vy*t - 0.5*g*t^2)
        const y = startY - (v0y * t - 0.5 * g * t * t);

        ctx.beginPath();
        ctx.arc(x, y, 6 * scaleX, 0, Math.PI * 2);
        ctx.fillStyle = '#facc15';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#facc15';
        ctx.fill();
        ctx.shadowBlur = 0;

        // Hit Detection
        const dx = x - scaledTargetX;
        const dy = y - scaledTargetY;
        const dist = Math.sqrt(dx*dx + dy*dy);

        if (dist < scaledTargetRadius + 10) {
            setIsAnimating(false);
            setTargetHit(true);
            setTimeout(onSuccess, 1500);
        } else if (x > canvas.width || y < -100 || y > canvas.height + 100) {
            setIsAnimating(false);
        } else {
          t += 0.15;
          animationId = requestAnimationFrame(draw);
        }
      }
    };

    draw();
    const forceRedraw = setTimeout(draw, 100);

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      clearTimeout(forceRedraw);
    };
  }, [angle, velocity, isAnimating, targetX, targetRadius, targetHit, onSuccess, gravity, isZeroG, guide.config.theme]);

  // CSS Background Logic
  const bgStyle = guide.config.bgImage ? {
      backgroundImage: `url(${guide.config.bgImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center'
  } : { background: '#020617' };

  return (
    <div className="flex flex-col items-center w-full relative h-full justify-center">
      {showGuide && (
        <div className="absolute inset-0 z-30 bg-black/95 backdrop-blur-md rounded-xl flex items-center justify-center p-4">
            <div className="text-center max-w-md w-full">
                <h3 className="text-neon-blue font-black text-xl mb-4 tracking-widest">{guide.title}</h3>
                <div className="text-left bg-gray-900 border border-gray-700 p-4 rounded-xl mb-6 shadow-xl">
                    <p className="text-white text-sm mb-2">{guide.objective}</p>
                    <p className="text-gray-400 text-xs">Gravedad: {gravity} m/s² {isZeroG && "(VACÍO)"}</p>
                </div>
                <Button onClick={() => setShowGuide(false)} variant="primary" fullWidth>INICIAR</Button>
            </div>
        </div>
      )}

      <div ref={containerRef} className="border border-gray-800 rounded-xl w-full mb-4 relative overflow-hidden shadow-2xl flex-grow min-h-[250px] max-h-[400px]" style={bgStyle}>
        <div className="absolute inset-0 bg-black/30 pointer-events-none"></div>
        <canvas ref={canvasRef} className="w-full h-full relative z-10" />
        {targetHit && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-neon-green/90 px-6 py-4 rounded-2xl animate-bounce z-20">
                <span className="text-2xl font-black text-black">¡IMPACTO CONFIRMADO!</span>
            </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 w-full max-w-2xl bg-gray-900/80 backdrop-blur-sm rounded-xl border border-gray-700 p-3">
        <div>
            <label className="font-bold text-neon-blue text-xs uppercase block mb-1">Ángulo: {angle}°</label>
            <input type="range" min="0" max="90" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full h-2 bg-gray-700 rounded-lg accent-neon-blue" disabled={isAnimating} />
        </div>
        <div>
             <label className="font-bold text-neon-purple text-xs uppercase block mb-1">Potencia: {velocity}%</label>
            <input type="range" min="10" max="100" value={velocity} onChange={(e) => setVelocity(Number(e.target.value))} className="w-full h-2 bg-gray-700 rounded-lg accent-neon-purple" disabled={isAnimating} />
        </div>
      </div>
      <div className="mt-3 w-full flex justify-center pb-2">
        <Button onClick={fireProjectile} disabled={isAnimating} fullWidth className="max-w-xs shadow-lg" variant="secondary">FUEGO</Button>
      </div>
    </div>
  );
};
