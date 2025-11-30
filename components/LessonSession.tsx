
import React, { useState, useEffect, useRef } from 'react';
import { Lesson, LessonContent, LessonStep, QuizQuestion, Subject, SimulationGuide } from '../types';
import { getLessonData } from '../services/lessonContent';
import { chatWithTutor, getInitialChatQuestion } from '../services/geminiService';
import { Button } from './Button';
import { ParabolaSim } from './simulations/ParabolaSim';
import { SlopeSim } from './simulations/SlopeSim';
import { ChemistrySim } from './simulations/ChemistrySim';
import { NetworkSim } from './simulations/NetworkSim';
import { GovernanceSim } from './simulations/GovernanceSim';
import { CodingSim } from './simulations/CodingSim';
import { LoadingScreen } from './LoadingScreen';
import { IMAGES } from '../services/imageAssets';
import { audioService } from '../services/audioService';

// GENERIC SIMULATION FOR CUSTOM LESSONS (MIND MAP)
interface KnowledgeNodeSimProps {
    onSuccess: () => void;
    topic: string;
    concepts: string[];
}

const KnowledgeNodeSim: React.FC<KnowledgeNodeSimProps> = ({ onSuccess, topic, concepts }) => {
    const [nodes, setNodes] = useState<{id: number, text: string, active: boolean, x: number, y: number}[]>([]);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const newNodes = [];
        newNodes.push({ id: 0, text: topic, active: true, x: 50, y: 50 });

        const radius = 35;
        concepts.forEach((concept, i) => {
            const angle = (i * 2 * Math.PI) / concepts.length - (Math.PI / 2);
            newNodes.push({
                id: i + 1,
                text: concept,
                active: false,
                x: 50 + radius * Math.cos(angle),
                y: 50 + radius * Math.sin(angle)
            });
        });
        setNodes(newNodes);
    }, [topic, concepts]);

    const handleClick = (id: number) => {
        if (id === 0 || nodes[id].active) return;
        
        audioService.playSFX('correct');
        setNodes(prev => prev.map(n => n.id === id ? { ...n, active: true } : n));
        
        const totalSatellites = nodes.length - 1;
        const currentActive = nodes.filter(n => n.active && n.id !== 0).length + 1;
        const newProgress = (currentActive / totalSatellites) * 100;
        
        setProgress(newProgress);
        if (newProgress >= 100) setTimeout(onSuccess, 1500);
    };

    return (
        <div className="flex flex-col items-center justify-center w-full h-full bg-[#050505] relative overflow-hidden p-4">
            <div className="text-center mb-4 z-10 pointer-events-none">
                <h3 className="text-neon-purple font-black text-xl md:text-2xl mb-1 animate-pulse tracking-widest uppercase">Mapa Mental Neuronal</h3>
                <p className="text-gray-400 text-xs md:text-sm">Conecta los conceptos clave para consolidar el aprendizaje.</p>
            </div>
            
            <div className="relative w-full max-w-lg aspect-square">
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                    {nodes.slice(1).map((n) => (
                        <line key={`line-${n.id}`} x1="50%" y1="50%" x2={`${n.x}%`} y2={`${n.y}%`}
                            stroke={n.active ? "#BC13FE" : "#333"} strokeWidth={n.active ? "3" : "1"} strokeDasharray={n.active ? "none" : "5,5"}
                            className="transition-all duration-500" />
                    ))}
                </svg>

                {nodes.length > 0 && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center justify-center w-24 h-24 md:w-32 md:h-32 bg-gray-900 rounded-full border-4 border-neon-purple shadow-[0_0_30px_rgba(188,19,254,0.3)] animate-pulse-slow text-center p-2">
                        <span className="text-2xl mb-1">🧠</span>
                        <span className="text-[10px] md:text-xs font-bold text-white uppercase leading-tight line-clamp-2">{nodes[0].text}</span>
                    </div>
                )}

                {nodes.slice(1).map((n) => (
                    <button key={n.id} onClick={() => handleClick(n.id)} className={`absolute transform -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center justify-center transition-all duration-300 group ${n.active ? 'scale-110' : 'hover:scale-105'}`} style={{ top: `${n.y}%`, left: `${n.x}%` }}>
                        <div className={`w-12 h-12 md:w-16 md:h-16 rounded-full border-2 flex items-center justify-center shadow-lg mb-2 transition-all duration-500 ${n.active ? 'bg-neon-blue border-white shadow-[0_0_20px_#00EAFF]' : 'bg-gray-800 border-gray-600 hover:border-neon-blue'}`}>
                            <span className="text-lg md:text-xl">{n.active ? '✨' : '💡'}</span>
                        </div>
                        <div className={`px-2 py-1 rounded text-[10px] md:text-xs font-bold uppercase tracking-wide max-w-[120px] text-center transition-all duration-500 ${n.active ? 'bg-neon-blue text-black' : 'bg-black/50 text-gray-400 border border-gray-700'}`}>
                            {n.text}
                        </div>
                    </button>
                ))}
            </div>
            <div className="absolute bottom-8 w-64 h-2 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
                <div className="h-full bg-gradient-to-r from-neon-purple to-neon-blue transition-all duration-500" style={{ width: `${progress}%` }}></div>
            </div>
        </div>
    );
};

interface LessonSessionProps {
  lesson: Lesson;
  subject: Subject;
  onComplete: () => void;
  onExit: () => void;
  isDebugMode?: boolean;
  customContent?: { theory: LessonContent, quiz: QuizQuestion[] };
  ttsEnabled?: boolean;
  language?: 'es' | 'gn';
  t?: (key: string) => string;
}

export const LessonSession: React.FC<LessonSessionProps> = ({ 
    lesson, subject, onComplete, onExit, isDebugMode, customContent, ttsEnabled = false, language = 'es', t = (k) => k 
}) => {
  const [currentStep, setCurrentStep] = useState<LessonStep>('THEORY');
  
  const [theoryContent, setTheoryContent] = useState<LessonContent | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [simGuide, setSimGuide] = useState<SimulationGuide | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [xp, setXp] = useState(0);
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatInitialized, setChatInitialized] = useState(false);
  const [isListeningChat, setIsListeningChat] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  
  // Video State
  const [videoNotes, setVideoNotes] = useState('');
  const [videoRating, setVideoRating] = useState(0);

  useEffect(() => {
    if (subject === 'custom' && customContent) {
        setTheoryContent(customContent.theory);
        setQuizQuestions(customContent.quiz);
        setSimGuide({
            title: "Sincronización Neural",
            objective: "Conecta los nodos de conocimiento.",
            conceptExplanation: "Síntesis de datos.",
            controlsExplanation: "Haz clic en los nodos.",
            config: {}
        });
    } else {
        const data = getLessonData(subject, lesson.id, language);
        setTheoryContent(data.theory);
        setQuizQuestions(data.quiz);
        setSimGuide(data.simulation);
    }
  }, [lesson, subject, customContent, language]);

  // Handle Video Lesson Audio Logic
  useEffect(() => {
      if (lesson.type === 'video') {
          audioService.stopBGM(); // Stop music for video focus
      } else {
          audioService.startBGM(); // Resume for other lessons
      }
      return () => audioService.startBGM(); // Resume on exit
  }, [lesson.type]);

  // TTS Effects
  useEffect(() => {
      if (ttsEnabled && theoryContent && currentStep === 'THEORY' && lesson.type !== 'video') {
          const slide = theoryContent.slides[currentSlide];
          if (slide) audioService.speak(`${slide.title}. ${slide.content}. Consejo: ${slide.fabiTip || ''}`);
      }
  }, [currentSlide, currentStep, theoryContent, ttsEnabled, lesson.type]);

  useEffect(() => {
      if (ttsEnabled && quizQuestions && currentStep === 'QUIZ') {
          const q = quizQuestions[currentQuizIdx];
          if (q) audioService.speak(`Pregunta: ${q.question}. Opciones: ${q.options.join(', ')}`);
      }
  }, [currentQuizIdx, currentStep, quizQuestions, ttsEnabled]);

  // Chat Init
  useEffect(() => {
    if (currentStep === 'CHAT' && !chatInitialized) {
        setChatInitialized(true);
        const initChat = async () => {
             const initMsg = language === 'gn' ? "Oñepyrũ hína enlace..." : "Iniciando enlace con Profesor Fabi10...";
             setChatHistory([{ role: 'model', text: initMsg }]);
             const initialQ = await getInitialChatQuestion(subject, lesson.title, language);
             setChatHistory([{ role: 'model', text: `👨‍🏫 ${initialQ}` }]);
             if (ttsEnabled) audioService.speak(`${initMsg} ${initialQ}`);
        };
        initChat();
    }
  }, [currentStep, chatInitialized, subject, lesson.title, ttsEnabled, language]);

  useEffect(() => {
    if (chatScrollRef.current) chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
  }, [chatHistory]);

  const renderRichText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <span key={i} className="text-neon-green font-bold drop-shadow-[0_0_5px_rgba(0,255,148,0.5)] animate-pulse">{part.slice(2, -2)}</span>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  const getVideoId = (url: string) => {
      const parts = url.split('/');
      const last = parts[parts.length - 1];
      return last.split('?')[0];
  };

  const handleNextSlide = () => {
    if (theoryContent && currentSlide < theoryContent.slides.length - 1) {
      audioService.playSFX('slide');
      setCurrentSlide(s => s + 1);
      setXp(x => x + 10);
    } else {
      audioService.playSFX('click');
      setCurrentStep('QUIZ');
    }
  };

  const handleQuizAnswer = (idx: number) => {
    if (!quizQuestions || feedback) return;
    const isCorrect = idx === quizQuestions[currentQuizIdx].correctAnswer;
    if (isCorrect) {
       audioService.playSFX('correct');
       setFeedback('correct');
       setXp(x => x + 50);
       setTimeout(() => {
         setFeedback(null);
         if (currentQuizIdx < quizQuestions.length - 1) setCurrentQuizIdx(p => p + 1);
         else setCurrentStep('CHAT');
       }, 1500);
    } else {
       audioService.playSFX('wrong');
       setFeedback('wrong');
       if (!isDebugMode) setHearts(h => h - 1);
       setTimeout(() => { setFeedback(null); }, 1500);
    }
  };

  const toggleMicChat = () => {
      if (isListeningChat) {
          audioService.stopListening();
          setIsListeningChat(false);
      } else {
          setIsListeningChat(true);
          audioService.startListening((text) => setChatInput(text), () => setIsListeningChat(false));
      }
  };

  const handleChatSend = async () => {
    if (!chatInput.trim()) return;
    audioService.playSFX('click');
    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    await new Promise(r => setTimeout(r, 600));

    try {
        const historyForAi = chatHistory.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
        const response = await chatWithTutor(historyForAi, userMsg, subject, language);
        setChatHistory(prev => [...prev, { role: 'model', text: response || "..." }]);
        setXp(x => x + 15);
        if (ttsEnabled && response) audioService.speak(response);
    } catch (e) {
        const errMsg = "Error de conexión. Intenta de nuevo.";
        setChatHistory(prev => [...prev, { role: 'model', text: errMsg }]);
    }
  };

  const skipStage = () => {
      audioService.playSFX('click');
      audioService.stopSpeaking();
      if (currentStep === 'THEORY') setCurrentStep('QUIZ');
      else if (currentStep === 'QUIZ') setCurrentStep('CHAT');
      else if (currentStep === 'CHAT') setCurrentStep('SIMULATION');
      else if (currentStep === 'SIMULATION') onComplete();
  };

  if (lesson.type === 'video' && lesson.videoUrl) {
      const videoId = getVideoId(lesson.videoUrl);
      const thumbUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
      const directLink = `https://www.youtube.com/watch?v=${videoId}`;

      return (
          <div className="min-h-screen bg-cyber-bg text-white flex flex-col z-50 animate-fade-in bg-black">
              <div className="p-6 flex justify-between items-center bg-cyber-card/80 backdrop-blur-md border-b border-gray-800 sticky top-0 z-50">
                 <Button variant="ghost" onClick={onExit} className="border border-gray-700 hover:border-white">← {t('lesson.exit')}</Button>
                 <div className="text-right">
                     <h2 className="text-xl font-black tracking-widest uppercase text-neon-blue">{t('lesson.video_terminal')}</h2>
                     <p className="text-xs text-gray-500 font-mono">ENLACE SEGURO - NIVEL ALPHA</p>
                 </div>
              </div>
              
              <div className="flex-1 flex flex-col lg:flex-row max-w-7xl mx-auto w-full p-4 lg:p-8 gap-8 items-start">
                  <div className="w-full lg:w-2/3 space-y-6">
                      <div className="relative aspect-video rounded-3xl overflow-hidden border-2 border-neon-blue shadow-[0_0_40px_rgba(0,234,255,0.15)] group bg-black">
                          <div className="absolute inset-0 bg-cover bg-center opacity-60 group-hover:opacity-40 transition-opacity duration-500 scale-105 group-hover:scale-100" style={{ backgroundImage: `url(${thumbUrl})` }}></div>
                          <div className="absolute inset-0 flex flex-col items-center justify-center z-20 p-6">
                              <h3 className="text-2xl md:text-3xl font-black text-white text-center mb-6 drop-shadow-lg tracking-tight px-4 bg-black/50 rounded-lg">{lesson.title.replace('📽️ ', '')}</h3>
                              <a href={directLink} target="_blank" rel="noopener noreferrer" className="group/btn relative inline-flex items-center justify-center px-8 py-4 bg-neon-red text-white font-black uppercase tracking-widest rounded-full overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_30px_#FF2A2A]" onClick={() => audioService.playSFX('click')}>
                                  <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700"></span>
                                  <span className="relative flex items-center gap-3"><span className="text-2xl">▶</span> ESTABLECER ENLACE</span>
                              </a>
                          </div>
                      </div>
                      <div className="bg-cyber-card border border-gray-800 rounded-2xl p-6 shadow-xl">
                          <h4 className="text-neon-green font-bold uppercase tracking-widest text-sm mb-2 flex items-center gap-2">
                              <span className="w-2 h-2 bg-neon-green rounded-full animate-pulse"></span> ESTADO DE MISIÓN
                          </h4>
                          <p className="text-gray-400 text-sm">Visualiza el contenido en la terminal externa segura. Al regresar, completa tu bitácora.</p>
                      </div>
                  </div>

                  <div className="w-full lg:w-1/3 bg-[#0f111a] border border-gray-800 rounded-3xl p-6 shadow-2xl flex flex-col h-full min-h-[500px]">
                      <h3 className="text-xl font-black text-white mb-6 border-b border-gray-800 pb-4">BITÁCORA DE MISIÓN</h3>
                      <div className="mb-6 flex-1">
                          <label className="text-xs font-bold text-neon-purple uppercase tracking-widest mb-2 block">ANOTACIONES TÁCTICAS</label>
                          <textarea value={videoNotes} onChange={(e) => setVideoNotes(e.target.value)} placeholder="Registra observaciones clave..." className="w-full h-48 bg-black/50 border border-gray-700 rounded-xl p-4 text-gray-300 text-sm focus:border-neon-purple focus:outline-none transition-all resize-none font-mono"></textarea>
                      </div>
                      <div className="mb-8">
                          <label className="text-xs font-bold text-neon-orange uppercase tracking-widest mb-2 block">VALORACIÓN</label>
                          <div className="flex gap-2 justify-center bg-black/30 p-3 rounded-xl border border-gray-800">
                              {[1, 2, 3, 4, 5].map((star) => (
                                  <button key={star} onClick={() => { setVideoRating(star); audioService.playSFX('click'); }} className={`text-3xl transition-transform hover:scale-125 ${star <= videoRating ? 'text-neon-orange drop-shadow-[0_0_10px_orange]' : 'text-gray-700'}`}>★</button>
                              ))}
                          </div>
                      </div>
                      <Button onClick={onComplete} variant="primary" size="lg" fullWidth disabled={videoRating === 0} className={`shadow-neon-blue tracking-widest font-black transition-all ${videoRating > 0 ? 'opacity-100' : 'opacity-50 grayscale'}`}>
                          {videoRating === 0 ? 'CALIFICA PARA TERMINAR' : `COMPLETAR (+500 XP)`}
                      </Button>
                  </div>
              </div>
          </div>
      );
  }

  if (!theoryContent || (!simGuide && subject !== 'custom')) return <LoadingScreen message="Cargando Módulos..." />;

  if (hearts <= 0) {
    if (ttsEnabled) audioService.speak("Misión fallida. Tus escudos se han agotado.");
    return (
      <div className="fixed inset-0 bg-cyber-bg flex flex-col items-center justify-center p-8 text-center animate-cyber-enter z-50">
         <div className="absolute inset-0 bg-red-900/20 z-0 animate-pulse"></div>
         <h1 className="text-8xl mb-4 relative z-10 animate-bounce-small">☠️</h1>
         <h2 className="text-5xl font-black text-neon-red mb-4 relative z-10 tracking-widest">{t('lesson.mission_failed')}</h2>
         <Button onClick={onExit} variant="danger" size="lg" className="w-full max-w-sm relative z-10 shadow-neon-red hover:scale-105">{t('lesson.retry')}</Button>
      </div>
    );
  }

  const mindMapConcepts = theoryContent?.slides.map(s => s.title.replace(/^\d+\.\s*/, '').trim()) || [];

  return (
    <div className="min-h-screen bg-cyber-bg text-white flex flex-col z-50 overflow-x-hidden page-transition-enter">
       <div className="fixed top-0 left-0 w-full h-full pointer-events-none opacity-20 z-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(188,19,254,0.1),transparent_70%)]"></div>

       <div className="sticky top-0 h-16 md:h-20 flex items-center justify-between px-4 md:px-8 bg-cyber-card/90 border-b border-white/5 backdrop-blur-xl z-50 shadow-lg flex-none animate-slide-up">
          <Button variant="ghost" onClick={onExit} className="!p-2 text-xs font-mono border border-gray-700 hover:border-white transition-all hover:translate-x-[-2px]">← {t('lesson.exit')}</Button>
          <div className="flex items-center gap-4 md:gap-8">
             {isDebugMode && <div className="flex gap-2"><button onClick={skipStage} className="bg-yellow-500 text-black px-2 py-1 rounded text-xs font-bold hover:scale-110">SKIP ⏭</button><button onClick={onComplete} className="bg-green-500 text-black px-2 py-1 rounded text-xs font-bold animate-pulse hover:scale-110">WIN 🏆</button></div>}
             <div className="flex items-center gap-2 bg-black/40 px-3 py-1 md:py-2 rounded-lg border border-red-900/50"><span className="text-neon-red animate-pulse text-lg md:text-xl">❤️</span><span className="font-mono font-bold text-lg md:text-xl animate-cyber-enter">{isDebugMode ? '∞' : hearts}</span></div>
             <div className="flex items-center gap-2 bg-black/40 px-3 py-1 md:py-2 rounded-lg border border-purple-900/50"><span className="text-neon-purple text-lg md:text-xl">✨</span><span className="font-mono font-bold text-lg md:text-xl text-neon-purple animate-cyber-enter">{xp}</span></div>
          </div>
       </div>

       <div key={currentStep} className="flex-grow flex flex-col w-full max-w-7xl mx-auto z-10 relative animate-cyber-enter">
          {currentStep === 'THEORY' && theoryContent && (
             <div className="flex flex-col md:flex-row flex-1">
                <div className="w-full md:w-1/2 min-h-[300px] md:h-auto relative overflow-hidden bg-black border-b md:border-b-0 md:border-r border-gray-800 group flex-shrink-0 md:sticky md:top-20 md:h-[calc(100vh-80px)]">
                    <img key={currentSlide} src={theoryContent.slides[currentSlide].imageUrl} alt="Visual" className="w-full h-full object-cover opacity-80 animate-cyber-fade transition-transform duration-1000 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-cyber-bg via-transparent to-transparent opacity-80"></div>
                </div>
                <div className="w-full md:w-1/2 flex flex-col p-6 md:p-12 bg-cyber-bg/95 min-h-[500px]">
                    <div className="flex gap-2 mb-6">{theoryContent.slides.map((_, i) => (<div key={i} className={`h-1 rounded-full transition-all duration-500 flex-1 ${i === currentSlide ? 'bg-neon-blue shadow-[0_0_8px_#00EAFF]' : 'bg-gray-800'}`}></div>))}</div>
                    <div key={`text-${currentSlide}`} className="animate-slide-up">
                        <h1 className="text-3xl md:text-4xl font-black mb-6 text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">{theoryContent.slides[currentSlide].title}</h1>
                        <p className="text-lg md:text-xl text-gray-300 leading-relaxed font-light mb-8">{renderRichText(theoryContent.slides[currentSlide].content)}</p>
                        <div className="mt-4 mb-8 bg-blue-900/10 border border-neon-blue/20 p-4 rounded-2xl flex gap-4 items-center shadow-lg animate-cyber-enter" style={{ animationDelay: '300ms' }}>
                           <div className="relative flex-shrink-0"><img src={IMAGES.avatars.professor} alt="Prof. Fabi10" className="w-14 h-14 rounded-full border-2 border-neon-blue object-cover" /><div className="absolute -bottom-1 -right-1 bg-neon-blue text-black text-[10px] font-bold px-1.5 rounded">PRO</div></div>
                           <div><h4 className="text-neon-blue font-bold text-xs uppercase tracking-wider mb-1">{t('lesson.prof_says')}</h4><p className="text-sm text-gray-300 italic">"{theoryContent.slides[currentSlide].fabiTip}"</p></div>
                        </div>
                    </div>
                    <div className="mt-auto pt-8 flex gap-3">
                        {ttsEnabled && <Button onClick={() => audioService.speak(`${theoryContent.slides[currentSlide].title}. ${theoryContent.slides[currentSlide].content}`)} variant="ghost" className="px-3 border border-gray-700">🔊</Button>}
                        <Button onClick={handleNextSlide} fullWidth variant="primary" size="lg" className="shadow-neon-blue tracking-widest text-sm md:text-base hover:scale-[1.02]">{currentSlide < theoryContent.slides.length - 1 ? t('lesson.next') : t('lesson.start_eval')}</Button>
                    </div>
                </div>
             </div>
          )}

          {currentStep === 'QUIZ' && quizQuestions && (
             <div className="flex items-center justify-center p-4 md:py-12 flex-1">
                <div className="max-w-2xl w-full flex flex-col gap-6 my-auto">
                    <div className="text-center animate-slide-up"><span className="inline-block px-3 py-1 rounded border border-neon-blue text-neon-blue text-xs font-mono mb-2">{t('lesson.phase_verify')}</span><h2 className="text-xl md:text-2xl font-bold text-gray-400">{t('lesson.question')} {currentQuizIdx + 1} / {quizQuestions.length}</h2></div>
                    <div key={currentQuizIdx} className="bg-cyber-card p-6 md:p-10 rounded-3xl border border-gray-700 shadow-2xl relative animate-cyber-enter"><p className="text-lg md:text-2xl font-medium leading-relaxed">{quizQuestions[currentQuizIdx].question}</p></div>
                    <div className="grid gap-3 pb-8">
                        {quizQuestions[currentQuizIdx].options.map((opt, i) => (
                            <button key={i} onClick={() => handleQuizAnswer(i)} disabled={feedback !== null} className={`w-full text-left p-4 md:p-5 rounded-2xl border-2 transition-all font-bold text-sm md:text-lg animate-slide-up ${feedback === null ? 'border-gray-800 bg-slate-900/40 hover:border-neon-blue hover:bg-slate-800 hover:translate-x-2' : i === quizQuestions[currentQuizIdx].correctAnswer ? 'border-neon-green bg-neon-green/10 text-neon-green scale-105' : feedback === 'wrong' && 'border-gray-800 opacity-20 grayscale'}`} style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'forwards' }}>
                                <div className="flex items-center justify-between"><span>{opt}</span>{feedback === 'correct' && i === quizQuestions[currentQuizIdx].correctAnswer && <span className="animate-bounce-small">✨</span>}</div>
                            </button>
                        ))}
                    </div>
                </div>
             </div>
          )}

          {currentStep === 'CHAT' && (
             <div className="flex flex-col h-[calc(100vh-80px)] md:h-auto md:min-h-[600px] max-w-4xl mx-auto w-full p-4">
                <div className="flex-none mb-4 text-center border-b border-gray-800 pb-4 animate-slide-up"><div className="flex items-center justify-center gap-3"><div className="w-12 h-12 rounded-full border-2 border-neon-purple overflow-hidden"><img src={IMAGES.avatars.professor} alt="Fabi10" className="w-full h-full object-cover" /></div><h2 className="text-xl font-black text-white tracking-widest">PROFESOR FABI10</h2></div></div>
                <div className="flex-1 overflow-y-auto mb-4 pr-2 space-y-4 min-h-0 bg-slate-900/20 rounded-xl p-2 border border-white/5" ref={chatScrollRef}>
                    {chatHistory.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-cyber-enter`}><div className={`p-4 rounded-2xl max-w-[85%] text-sm md:text-base shadow-lg ${msg.role === 'user' ? 'bg-neon-blue/10 border border-neon-blue/50 text-white rounded-tr-sm' : 'bg-gray-800 border border-gray-600 rounded-tl-sm'}`}><p className="leading-relaxed">{msg.text}</p></div></div>
                    ))}
                </div>
                <div className="flex-none pb-4 md:pb-8 animate-slide-up">
                    <div className="flex gap-2 items-center">
                        <div className="relative flex-grow">
                            <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder={t('lesson.write_answer')} className="w-full bg-black border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-purple focus:shadow-[0_0_15px_rgba(188,19,254,0.3)] transition-all text-white pr-12" onKeyDown={(e) => e.key === 'Enter' && handleChatSend()} autoFocus />
                            <button onClick={toggleMicChat} className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-2 rounded-full transition-all ${isListeningChat ? 'bg-neon-pink animate-pulse text-white' : 'text-gray-500 hover:text-white'}`}>🎤</button>
                        </div>
                        <Button onClick={handleChatSend} variant="secondary" className="px-6 hover:scale-105">➔</Button>
                    </div>
                    {isListeningChat && <p className="text-neon-pink text-xs text-center mt-2 animate-pulse">{t('custom.listening')}</p>}
                    {chatHistory.length > 2 && <div className="mt-4 animate-bounce"><Button fullWidth variant="primary" onClick={() => setCurrentStep('SIMULATION')} className="shadow-neon-green py-3 text-lg hover:scale-[1.02]">{t('lesson.go_lab')}</Button></div>}
                </div>
             </div>
          )}

          {currentStep === 'SIMULATION' && (
              <div className="flex flex-col items-center p-2 md:p-6 flex-1 justify-center animate-cyber-enter">
                  <div className="w-full max-w-5xl bg-black/40 rounded-[1rem] md:rounded-[2rem] border border-gray-800 backdrop-blur-md shadow-2xl relative flex flex-col overflow-hidden min-h-[600px]">
                    <div className="p-4 md:p-8 flex-1 flex flex-col">
                        <div className="mb-4 text-center"><span className="text-neon-purple text-xs font-bold tracking-[0.2em] uppercase animate-pulse">Simulación Activa</span></div>
                        {subject === 'physics' && <ParabolaSim guide={simGuide!} onSuccess={onComplete} />}
                        {subject === 'math' && <SlopeSim guide={simGuide!} onSuccess={onComplete} />}
                        {subject === 'chemistry' && <ChemistrySim guide={simGuide!} onSuccess={onComplete} />}
                        {subject === 'global_perspective' && <NetworkSim guide={simGuide!} onSuccess={onComplete} />}
                        {subject === 'history' && <GovernanceSim guide={simGuide!} onSuccess={onComplete} />}
                        {subject === 'technology' && <CodingSim guide={simGuide!} onSuccess={onComplete} />}
                        {subject === 'custom' && <KnowledgeNodeSim onSuccess={onComplete} topic={lesson.title} concepts={mindMapConcepts} />}
                    </div>
                  </div>
              </div>
          )}
       </div>
    </div>
  );
};
