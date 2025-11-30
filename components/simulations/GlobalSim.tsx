import React, { useState, useEffect } from 'react';
import { Button } from '../Button';
import { SimulationGuide } from '../../types';
import { IMAGES } from '../../services/imageAssets';

interface GlobalSimProps {
  guide: SimulationGuide;
  onSuccess: () => void;
}

// Game Data
interface Stat {
    name: string;
    value: number;
    icon: string;
    color: string;
}

interface Choice {
    text: string;
    impact: { liberty: number; order: number; money: number };
    feedback: string;
}

interface Scenario {
    id: number;
    title: string;
    desc: string;
    image: string;
    choices: Choice[];
}

const SCENARIOS: Scenario[] = [
    {
        id: 1,
        title: "Protestas en la Capital",
        desc: "Un grupo de ciudadanos bloquea la avenida principal exigiendo mejores salarios. El tráfico está paralizado y la policía pide órdenes.",
        image: IMAGES.history.protest,
        choices: [
            {
                text: "Dialogar con los líderes",
                impact: { liberty: 10, order: -10, money: -5 },
                feedback: "El diálogo funcionó, pero mostraste debilidad ante el desorden."
            },
            {
                text: "Enviar a la Policía (Represión)",
                impact: { liberty: -20, order: 15, money: -5 },
                feedback: "Despejaste las calles, pero la gente te odia por usar la fuerza."
            }
        ]
    },
    {
        id: 2,
        title: "Escándalo de Corrupción",
        desc: "Se descubre que tu Ministro de Finanzas desvió fondos. Es tu amigo personal y promete devolver el dinero si lo encubres.",
        image: IMAGES.history.justice,
        choices: [
            {
                text: "Despedirlo y procesarlo",
                impact: { liberty: 5, order: 10, money: 5 },
                feedback: "La justicia prevalece. Recuperaste la confianza del pueblo."
            },
            {
                text: "Encubrir el escándalo",
                impact: { liberty: -10, order: -5, money: 20 },
                feedback: "Salvaste el dinero a corto plazo, pero la corrupción corroe tu gobierno."
            }
        ]
    },
    {
        id: 3,
        title: "Pandemia Global",
        desc: "Un virus amenaza la región. Los expertos recomiendan cerrar negocios, pero eso arruinará la economía.",
        image: IMAGES.history.city,
        choices: [
            {
                text: "Cuarentena estricta",
                impact: { liberty: -15, order: 10, money: -20 },
                feedback: "Salvaste vidas, pero la economía está en ruinas y la gente se siente encerrada."
            },
            {
                text: "Mantener todo abierto",
                impact: { liberty: 10, order: -15, money: 10 },
                feedback: "El dinero fluye, pero los hospitales colapsan y hay caos social."
            }
        ]
    },
    {
        id: 4,
        title: "Censura a la Prensa",
        desc: "Un periódico opositor publica noticias falsas sobre ti. Tus asesores sugieren cerrarlo.",
        image: IMAGES.history.constitution,
        choices: [
            {
                text: "Cerrar el periódico",
                impact: { liberty: -25, order: 10, money: 0 },
                feedback: "Silenciaste a los críticos, pero ahora eres visto como un dictador."
            },
            {
                text: "Permitir la publicación",
                impact: { liberty: 15, order: -5, money: 0 },
                feedback: "Te critican, pero la libertad de expresión fortalece la democracia."
            }
        ]
    },
    {
        id: 5,
        title: "Superávit Presupuestario",
        desc: "Tienes dinero extra al final del año. ¿En qué lo inviertes?",
        image: IMAGES.history.government,
        choices: [
            {
                text: "Más Policía y Cárceles",
                impact: { liberty: -5, order: 20, money: -15 },
                feedback: "Las calles son seguras, pero el ambiente es opresivo."
            },
            {
                text: "Educación y Salud",
                impact: { liberty: 15, order: 5, money: -15 },
                feedback: "La inversión social a largo plazo hace feliz a la gente."
            }
        ]
    }
];

export const GlobalSim: React.FC<GlobalSimProps> = ({ guide, onSuccess }) => {
  const [showGuide, setShowGuide] = useState(true);
  const [turn, setTurn] = useState(0);
  const [gameOver, setGameOver] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  
  // Stats: 0-100
  const [stats, setStats] = useState({
      liberty: 50,
      order: 50,
      money: 50
  });

  const handleChoice = (choice: Choice) => {
      // Apply impact
      const newStats = {
          liberty: Math.min(100, Math.max(0, stats.liberty + choice.impact.liberty)),
          order: Math.min(100, Math.max(0, stats.order + choice.impact.order)),
          money: Math.min(100, Math.max(0, stats.money + choice.impact.money))
      };
      
      setStats(newStats);
      setFeedbackMsg(choice.feedback);

      // Check Game Over conditions
      if (newStats.liberty <= 0) {
          setGameOver("GAME OVER: Tu gobierno se convirtió en una Dictadura Tiranica.");
          return;
      }
      if (newStats.order <= 0) {
          setGameOver("GAME OVER: El país cayó en la Anarquía total.");
          return;
      }
      if (newStats.money <= 0) {
          setGameOver("GAME OVER: El Estado ha quebrado.");
          return;
      }
  };

  const nextTurn = () => {
      setFeedbackMsg(null);
      if (turn < SCENARIOS.length - 1) {
          setTurn(t => t + 1);
      } else {
          onSuccess();
      }
  };

  const restart = () => {
      setTurn(0);
      setStats({ liberty: 50, order: 50, money: 50 });
      setGameOver(null);
      setFeedbackMsg(null);
  };

  const currentScenario = SCENARIOS[turn];

  return (
    <div className="flex flex-col items-center w-full relative h-full bg-[#050505] text-white overflow-y-auto">
        
        {/* Mission Briefing Overlay */}
        {showGuide && (
        <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-xl rounded-[1rem] flex items-center justify-center p-4">
            <div className="text-center max-w-md w-full border border-neon-pink/30 p-8 rounded-2xl shadow-[0_0_50px_rgba(255,0,85,0.2)]">
                <h3 className="text-neon-pink font-black text-3xl mb-2 tracking-widest uppercase">El Gobernador</h3>
                <p className="text-gray-400 text-xs font-mono mb-6 uppercase tracking-widest">Simulación de Decisiones</p>
                
                <div className="text-left bg-gray-900/80 border border-gray-700 p-6 rounded-xl mb-8 space-y-4">
                    <p className="text-white text-sm">
                        Acabas de ser electo. Tienes 3 medidores: <strong>Libertad</strong>, <strong>Orden</strong> y <strong>Prosperidad</strong>.
                    </p>
                    <p className="text-xs text-gray-300">
                        Cada decisión tiene un costo. Si algún medidor llega a CERO, tu gobierno cae.
                        Sobrevive a los 5 eventos para ganar.
                    </p>
                </div>
                <Button onClick={() => setShowGuide(false)} variant="primary" fullWidth className="shadow-neon-pink bg-neon-pink text-black border-neon-pink hover:bg-white animate-pulse font-black tracking-widest">
                    ASUMIR EL MANDO
                </Button>
            </div>
        </div>
        )}

        {/* HUD STATS */}
        <div className="w-full flex justify-around items-center bg-gray-900/90 p-3 rounded-xl border border-gray-800 mb-4 backdrop-blur-md sticky top-0 z-20">
            {[
                { label: 'Libertad', val: stats.liberty, icon: '🗽', color: 'text-neon-blue', bar: 'bg-neon-blue' },
                { label: 'Orden', val: stats.order, icon: '⚖️', color: 'text-neon-purple', bar: 'bg-neon-purple' },
                { label: 'Dinero', val: stats.money, icon: '💰', color: 'text-neon-green', bar: 'bg-neon-green' }
            ].map((stat, i) => (
                <div key={i} className="flex flex-col items-center w-1/3 px-2">
                    <span className="text-2xl mb-1">{stat.icon}</span>
                    <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden mb-1">
                        <div className={`h-full ${stat.bar} transition-all duration-500`} style={{ width: `${stat.val}%` }}></div>
                    </div>
                    <span className={`text-xs font-bold ${stat.color}`}>{stat.val}%</span>
                </div>
            ))}
        </div>

        {/* GAME AREA */}
        <div className="flex-1 flex flex-col items-center justify-center w-full max-w-2xl px-4 pb-8">
            
            {gameOver ? (
                <div className="text-center animate-fade-in bg-red-900/20 p-8 rounded-3xl border border-red-500/50">
                    <h2 className="text-4xl font-black text-neon-red mb-4">GOLPE DE ESTADO</h2>
                    <p className="text-xl text-white mb-8">{gameOver}</p>
                    <Button onClick={restart} variant="danger" size="lg">INTENTAR DE NUEVO</Button>
                </div>
            ) : feedbackMsg ? (
                <div className="text-center animate-slide-up w-full">
                     <div className="bg-cyber-card border border-white/10 p-8 rounded-3xl mb-8 shadow-2xl">
                        <h3 className="text-2xl font-bold text-white mb-4">Consecuencias</h3>
                        <p className="text-lg text-neon-blue mb-8">{feedbackMsg}</p>
                        
                        <div className="flex justify-center gap-4 text-sm font-mono text-gray-400">
                            <div>🗽 {stats.liberty}</div>
                            <div>⚖️ {stats.order}</div>
                            <div>💰 {stats.money}</div>
                        </div>
                     </div>
                     <Button onClick={nextTurn} variant="primary" fullWidth className="shadow-neon-blue">
                        SIGUIENTE SEMANA ➔
                     </Button>
                </div>
            ) : (
                <div className="w-full animate-fade-in relative">
                    {/* SCENARIO CARD */}
                    <div className="bg-cyber-card border border-gray-700 rounded-3xl overflow-hidden shadow-2xl relative group">
                        <div className="h-48 md:h-64 overflow-hidden relative">
                            <img src={currentScenario.image} alt="Scenario" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80" />
                            <div className="absolute inset-0 bg-gradient-to-t from-cyber-card to-transparent"></div>
                            <div className="absolute bottom-4 left-6">
                                <span className="bg-neon-pink text-black text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest">Evento {turn + 1}/5</span>
                            </div>
                        </div>
                        
                        <div className="p-6 md:p-8">
                            <h2 className="text-2xl md:text-3xl font-black text-white mb-4 leading-tight">{currentScenario.title}</h2>
                            <p className="text-gray-300 text-sm md:text-lg mb-8 leading-relaxed font-light">
                                {currentScenario.desc}
                            </p>

                            <div className="grid gap-4">
                                {currentScenario.choices.map((choice, i) => (
                                    <button 
                                        key={i}
                                        onClick={() => handleChoice(choice)}
                                        className="text-left p-4 rounded-xl border border-gray-600 bg-black/40 hover:bg-white/10 hover:border-neon-pink transition-all group flex items-center justify-between"
                                    >
                                        <span className="font-bold text-sm md:text-base">{choice.text}</span>
                                        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-neon-pink">⚡</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};