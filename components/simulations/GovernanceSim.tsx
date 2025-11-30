
import React, { useState, useEffect } from 'react';
import { Button } from '../Button';
import { SimulationGuide } from '../../types';
import { IMAGES } from '../../services/imageAssets';

interface GovernanceSimProps {
  guide: SimulationGuide;
  onSuccess: () => void;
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

// SCENARIO SETS
const SCENARIOS_MODERN: Scenario[] = [
    {
        id: 1,
        title: "Protestas en la Capital",
        desc: "Bloquean la avenida principal. ¿Qué haces?",
        image: IMAGES.history.protest,
        choices: [
            { text: "Dialogar", impact: { liberty: 10, order: -10, money: -5 }, feedback: "Diálogo exitoso." },
            { text: "Reprimir", impact: { liberty: -20, order: 15, money: -5 }, feedback: "Orden restaurado a la fuerza." }
        ]
    },
    {
        id: 2,
        title: "Corrupción",
        desc: "Tu ministro robó dinero.",
        image: IMAGES.history.justice,
        choices: [
            { text: "Despedirlo", impact: { liberty: 5, order: 10, money: 5 }, feedback: "Justicia servida." },
            { text: "Encubrir", impact: { liberty: -10, order: -5, money: 20 }, feedback: "Dinero salvado, honor perdido." }
        ]
    }
];

const SCENARIOS_ANCIENT: Scenario[] = [
    {
        id: 1,
        title: "Invasión Bárbara",
        desc: "Una tribu rival amenaza la frontera.",
        image: IMAGES.history.war,
        choices: [
            { text: "Pagar tributo", impact: { liberty: 0, order: -10, money: -30 }, feedback: "Paz comprada, pero somos pobres." },
            { text: "Guerra total", impact: { liberty: -10, order: 20, money: -10 }, feedback: "Victoria costosa." }
        ]
    },
    {
        id: 2,
        title: "Hambruna",
        desc: "La cosecha falló.",
        image: IMAGES.history.city,
        choices: [
            { text: "Abrir graneros reales", impact: { liberty: 20, order: 10, money: -40 }, feedback: "El pueblo te ama." },
            { text: "Dejarlos sufrir", impact: { liberty: -20, order: -20, money: 10 }, feedback: "Rebelión inminente." }
        ]
    }
];

const SCENARIOS_DIGITAL: Scenario[] = [
    {
        id: 1,
        title: "Hackeo Masivo",
        desc: "Datos de ciudadanos filtrados.",
        image: IMAGES.global.server,
        choices: [
            { text: "Culpar a extranjeros", impact: { liberty: -10, order: 5, money: 0 }, feedback: "Nacionalismo tóxico." },
            { text: "Mejorar Ciberseguridad", impact: { liberty: 5, order: 10, money: -20 }, feedback: "Sistema seguro." }
        ]
    },
    {
        id: 2,
        title: "Fake News Viral",
        desc: "Dicen que eres un alien.",
        image: IMAGES.history.news,
        choices: [
            { text: "Censurar Internet", impact: { liberty: -30, order: 20, money: 0 }, feedback: "Tiranía digital." },
            { text: "Educar al público", impact: { liberty: 20, order: -5, money: -10 }, feedback: "Verdad lenta pero segura." }
        ]
    }
];

export const GovernanceSim: React.FC<GovernanceSimProps> = ({ guide, onSuccess }) => {
  const [showGuide, setShowGuide] = useState(true);
  const [turn, setTurn] = useState(0);
  const [gameOver, setGameOver] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [stats, setStats] = useState({ liberty: 50, order: 50, money: 50 });
  const [activeScenarios, setActiveScenarios] = useState<Scenario[]>(SCENARIOS_MODERN);

  useEffect(() => {
      if (guide.config.scenarioSet === 'ancient') setActiveScenarios(SCENARIOS_ANCIENT);
      else if (guide.config.scenarioSet === 'digital') setActiveScenarios(SCENARIOS_DIGITAL);
      else setActiveScenarios(SCENARIOS_MODERN);
  }, [guide]);

  const handleChoice = (choice: Choice) => {
      const newStats = {
          liberty: Math.min(100, Math.max(0, stats.liberty + choice.impact.liberty)),
          order: Math.min(100, Math.max(0, stats.order + choice.impact.order)),
          money: Math.min(100, Math.max(0, stats.money + choice.impact.money))
      };
      setStats(newStats);
      setFeedbackMsg(choice.feedback);

      if (newStats.liberty <= 0 || newStats.order <= 0 || newStats.money <= 0) {
          setGameOver("GAME OVER: El gobierno ha colapsado.");
      }
  };

  const nextTurn = () => {
      setFeedbackMsg(null);
      if (turn < activeScenarios.length - 1) {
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

  const currentScenario = activeScenarios[turn];

  return (
    <div className="flex flex-col items-center w-full relative h-full bg-[#050505] text-white overflow-y-auto">
        {showGuide && (
        <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-xl rounded-[1rem] flex items-center justify-center p-4">
            <div className="text-center max-w-md w-full border border-yellow-500/30 p-8 rounded-2xl shadow-[0_0_50px_rgba(234,179,8,0.2)]">
                <h3 className="text-yellow-500 font-black text-2xl mb-2">{guide.title}</h3>
                <p className="text-white text-sm mb-6">{guide.objective}</p>
                <Button onClick={() => setShowGuide(false)} variant="primary" fullWidth className="shadow-yellow-500 bg-yellow-600 text-black border-yellow-500 hover:bg-white font-black">
                    GOBERNAR
                </Button>
            </div>
        </div>
        )}

        <div className="w-full flex justify-around p-3 bg-gray-900 border-b border-gray-800 sticky top-0 z-20">
            {[{l:'Libertad',v:stats.liberty,c:'text-blue-400'}, {l:'Orden',v:stats.order,c:'text-purple-400'}, {l:'Dinero',v:stats.money,c:'text-green-400'}].map((s,i) => (
                <div key={i} className="flex flex-col items-center">
                    <span className={`text-xl font-bold ${s.c}`}>{s.v}%</span>
                    <span className="text-[10px] uppercase text-gray-500">{s.l}</span>
                </div>
            ))}
        </div>

        <div className="flex-1 w-full max-w-xl p-4 flex flex-col items-center justify-center">
            {gameOver ? (
                <div className="text-center p-6 bg-red-900/30 rounded-2xl border border-red-500">
                    <h2 className="text-2xl font-black text-red-500 mb-2">DERROCADO</h2>
                    <p className="mb-4">{gameOver}</p>
                    <Button onClick={restart} variant="danger">REINICIAR</Button>
                </div>
            ) : feedbackMsg ? (
                <div className="text-center w-full">
                     <div className="bg-gray-800 p-6 rounded-2xl mb-4 border border-white/10">
                        <p className="text-lg text-yellow-400">{feedbackMsg}</p>
                     </div>
                     <Button onClick={nextTurn} variant="primary" fullWidth>SIGUIENTE</Button>
                </div>
            ) : (
                <div className="w-full bg-gray-900 border border-gray-700 rounded-3xl overflow-hidden shadow-2xl">
                    <div className="h-48 overflow-hidden relative">
                        <img src={currentScenario.image} className="w-full h-full object-cover opacity-80" />
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent"></div>
                        <div className="absolute bottom-4 left-4 font-bold text-yellow-500 uppercase tracking-widest text-xs">Decisión {turn + 1}/{activeScenarios.length}</div>
                    </div>
                    <div className="p-6">
                        <h2 className="text-2xl font-black mb-2">{currentScenario.title}</h2>
                        <p className="text-gray-400 mb-6 text-sm">{currentScenario.desc}</p>
                        <div className="space-y-3">
                            {currentScenario.choices.map((c, i) => (
                                <button key={i} onClick={() => handleChoice(c)} className="w-full text-left p-4 rounded-xl bg-black border border-gray-700 hover:border-yellow-500 hover:bg-yellow-500/10 transition-all font-bold text-sm">
                                    {c.text}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};
