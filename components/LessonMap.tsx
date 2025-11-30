
import React, { useEffect, useState } from 'react';
import { ModuleData, Lesson } from '../types';
import { Button } from './Button';

interface LessonMapProps {
  moduleData: ModuleData;
  onSelectLesson: (lesson: Lesson) => void;
  onBack: () => void;
}

export const LessonMap: React.FC<LessonMapProps> = ({ moduleData, onSelectLesson, onBack }) => {
  const [animateLine, setAnimateLine] = useState(false);

  useEffect(() => {
    // Trigger line animation after mount
    setAnimateLine(true);
  }, []);

  return (
    <div className="min-h-screen bg-cyber-bg bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800 via-cyber-bg to-black flex flex-col relative overflow-hidden page-transition-enter">
      
      {/* Background Grid */}
      <div className="absolute inset-0 z-0 opacity-10" style={{ 
          backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', 
          backgroundSize: '40px 40px' 
      }}></div>

      <div className="sticky top-0 z-50 p-6 flex items-center justify-between backdrop-blur-md border-b border-white/5 animate-cyber-fade">
        <Button variant="ghost" onClick={onBack} className="hover:translate-x-[-5px]">← SISTEMA</Button>
        <h2 className={`text-2xl font-black uppercase text-${moduleData.color} tracking-widest`}>{moduleData.title}</h2>
        <div className="w-20"></div>
      </div>

      <div className="flex-grow flex flex-col items-center justify-center relative z-10 py-20">
        
        {/* Connection Line */}
        <div className={`absolute top-20 bottom-20 w-1 bg-gradient-to-b from-transparent via-gray-700 to-transparent z-0 transition-all duration-1000 ease-out ${animateLine ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-0'}`}></div>

        {moduleData.lessons.map((lesson, index) => {
            const isActive = !lesson.isLocked && !lesson.isCompleted;
            
            return (
                <div 
                    key={lesson.id} 
                    className={`relative z-10 my-8 flex items-center w-full max-w-md ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'} animate-cyber-enter opacity-0`}
                    style={{ animationDelay: `${index * 150}ms`, animationFillMode: 'forwards' }}
                >
                    {/* Node */}
                    <div className="flex-shrink-0 mx-auto relative group">
                        {isActive && (
                          <div className={`absolute -inset-4 bg-${moduleData.color} rounded-full opacity-20 animate-pulse`}></div>
                        )}
                        
                        <button
                            onClick={() => !lesson.isLocked && onSelectLesson(lesson)}
                            disabled={lesson.isLocked}
                            className={`w-24 h-24 rounded-full flex flex-col items-center justify-center border-4 transition-all duration-300 transform hover:scale-110 active:scale-95
                                ${lesson.isCompleted 
                                    ? `bg-cyber-card border-${moduleData.color} text-${moduleData.color} shadow-[0_0_20px_rgba(0,0,0,0.5)]` 
                                    : lesson.isLocked 
                                        ? 'bg-slate-900 border-gray-800 text-gray-700' 
                                        : `bg-white border-${moduleData.color} text-black shadow-neon-${moduleData.color.split('-')[1]}`
                                }
                            `}
                        >
                            {lesson.isLocked ? (
                                <span className="text-2xl opacity-50">🔒</span>
                            ) : (
                                <>
                                  <span className="text-3xl font-black">{index + 1}</span>
                                  {lesson.isCompleted && <span className="text-[10px] font-bold mt-1 animate-cyber-fade">DONE</span>}
                                </>
                            )}
                        </button>
                        
                        {/* Label */}
                        <div className={`absolute top-1/2 ${index % 2 === 0 ? 'left-32 text-left' : 'right-32 text-right'} transform -translate-y-1/2 w-48 transition-all duration-300 group-hover:translate-x-1`}>
                           <h3 className={`font-bold text-lg leading-tight mb-1 ${lesson.isLocked ? 'text-gray-600' : 'text-white'}`}>
                             {lesson.title}
                           </h3>
                           {!lesson.isLocked && (
                             <span className={`text-[10px] px-2 py-0.5 rounded border border-${moduleData.color} text-${moduleData.color}`}>
                                MISION {index + 1}
                             </span>
                           )}
                        </div>
                    </div>
                </div>
            );
        })}
      </div>
    </div>
  );
};