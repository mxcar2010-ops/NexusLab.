
import React, { useState, useEffect } from 'react';
import { Subject, ModuleData, Lesson, UserProfile, Item, Achievement, Settings, LessonContent, QuizQuestion } from './types';
import { ModuleSelector } from './components/ModuleSelector';
import { LessonMap } from './components/LessonMap';
import { LessonSession } from './components/LessonSession';
import { WelcomeGuide } from './components/WelcomeGuide';
import { LoadingScreen } from './components/LoadingScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { IMAGES } from './services/imageAssets';
import { generateCustomLesson } from './services/geminiService';
import { audioService } from './services/audioService';
import { t } from './services/translations';
import { VIDEO_LIBRARY } from './services/videoLibrary';

// Helper to generate mixed lessons with video injection
const generateLessonsWithVideo = (
    titles: string[], 
    description: string, 
    videoData: { title: string, url: string }
): Lesson[] => {
    // Standard lessons from titles
    const standardLessons: Lesson[] = titles.map((t, i) => ({
        id: i + 1,
        title: t,
        description: description,
        isLocked: i !== 0,
        isCompleted: false,
        stars: 0,
        type: 'standard'
    }));

    // Insert video lesson at index 2 (Position 3)
    const videoLesson: Lesson = {
        id: 3,
        title: `📽️ ${videoData.title}`,
        description: "Archivo Multimedia",
        isLocked: true, // Initially locked
        isCompleted: false,
        stars: 0,
        type: 'video',
        videoUrl: videoData.url
    };

    const firstHalf = standardLessons.slice(0, 2);
    const secondHalf = standardLessons.slice(2).map(l => ({ ...l, id: l.id + 1 })); // Shift IDs

    return [...firstHalf, videoLesson, ...secondHalf];
};

// HARDCODED DATA STRUCTURE
const INITIAL_DATA: ModuleData[] = [
  {
    id: 'physics',
    title: 'Física',
    color: 'neon-orange', 
    icon: '🚀',
    lessons: generateLessonsWithVideo(
        ['Intro Movimiento', 'Aceleración', 'Tiro Parabólico', 'Vectores', 'Gravedad Cero'],
        'Cinemática',
        { title: 'La Gravedad Visualizada', url: VIDEO_LIBRARY.physics } 
    )
  },
  {
    id: 'math',
    title: 'Matemáticas',
    color: 'neon-blue',
    icon: '📐',
    lessons: generateLessonsWithVideo(
        ['Plano Cartesiano', 'Coordenadas', 'Pendientes', 'Interceptos', 'Ecuación Recta'],
        'Geometría Analítica',
        { title: 'El Mundo de las Funciones', url: VIDEO_LIBRARY.math } 
    )
  },
  {
    id: 'chemistry',
    title: 'Química',
    color: 'neon-green',
    icon: '🧪',
    lessons: generateLessonsWithVideo(
        ['Átomos', 'Enlaces', 'Reacciones', 'Balanceo', 'Estequiometría'],
        'Materia',
        { title: 'Reacciones Químicas Reales', url: VIDEO_LIBRARY.chemistry } 
    )
  },
  {
    id: 'technology',
    title: 'Tecnología',
    color: 'neon-purple',
    icon: '💻',
    lessons: Array.from({ length: 5 }).map((_, i) => ({
      id: i + 1,
      title: ['Algoritmos', 'Secuencias y Bugs', 'Bucles (Loops)', 'Condicionales', 'Funciones'][i],
      description: 'Lógica de Programación',
      isLocked: i !== 0,
      isCompleted: false,
      stars: 0,
      type: 'standard'
    }))
  },
  {
    id: 'global_perspective',
    title: 'Perspectiva Global',
    color: 'neon-pink',
    icon: '🌐',
    lessons: Array.from({ length: 3 }).map((_, i) => ({
      id: i + 1,
      title: ['Brecha Digital', 'Infraestructura', 'Impacto Social'][i],
      description: 'Conectando Futuros',
      isLocked: i !== 0,
      isCompleted: false,
      stars: 0,
      type: 'standard'
    }))
  },
  {
    id: 'history',
    title: 'Historia y Ciudadanía',
    color: 'yellow-500',
    icon: '🏛️',
    lessons: Array.from({ length: 4 }).map((_, i) => ({
      id: i + 1,
      title: ['El Contrato Social', 'Poder y Equilibrio', 'La Era de la Desinformación', 'Derechos Humanos'][i],
      description: 'Construyendo Democracia',
      isLocked: i !== 0,
      isCompleted: false,
      stars: 0,
      type: 'standard'
    }))
  }
];

// UPDATED ITEMS DB FOR NEW LOGIC
const ITEMS_DB: Item[] = [
    // Backgrounds
    { id: 'bg1', name: 'Espacio Profundo', type: 'background', emoji: '🌌', rarity: 'common', visualClass: 'bg-[url("https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=1000&auto=format&fit=crop")]' },
    { id: 'bg2', name: 'Cyber City', type: 'background', emoji: '🏙️', rarity: 'rare', visualClass: 'bg-[url("https://images.unsplash.com/photo-1515630278258-407f66498911?q=80&w=1000&auto=format&fit=crop")]' },
    { id: 'bg3', name: 'Matrix Code', type: 'background', emoji: '💻', rarity: 'legendary', visualClass: 'bg-[url("https://media.giphy.com/media/U3qYN8S0j3bpK/giphy.gif")]' },
    { id: 'bg4', name: 'Laboratorio', type: 'background', emoji: '🧪', rarity: 'common', visualClass: 'bg-[url("https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1000&auto=format&fit=crop")]' },
    
    // Helmets (Floating Above)
    { id: 'h1', name: 'Halo de Ángel', type: 'head', emoji: '😇', rarity: 'rare' },
    { id: 'h2', name: 'Corona Real', type: 'head', emoji: '👑', rarity: 'legendary' },
    { id: 'h3', name: 'Idea Brillante', type: 'head', emoji: '💡', rarity: 'common' },
    { id: 'h4', name: 'UFO Visitante', type: 'head', emoji: '🛸', rarity: 'rare' },
    { id: 'h5', name: 'Gorra Gamer', type: 'head', emoji: '🧢', rarity: 'common' },

    // Accessories (Next to Name)
    { id: 'a1', name: 'Verificado', type: 'accessory', emoji: '✅', rarity: 'common' },
    { id: 'a2', name: 'Diamante', type: 'accessory', emoji: '💎', rarity: 'rare' },
    { id: 'a3', name: 'Fuego', type: 'accessory', emoji: '🔥', rarity: 'common' },
    { id: 'a4', name: 'Medalla Honor', type: 'accessory', emoji: '🎖️', rarity: 'legendary' },
    { id: 'a5', name: 'Científico', type: 'accessory', emoji: '🧬', rarity: 'rare' },
];

const ACHIEVEMENTS_DB: Achievement[] = [
    { id: 'novice', title: 'Cadete Novato', description: 'Alcanza el Nivel 2.', icon: '🎓', isUnlocked: false, xpReward: 100 },
    { id: 'collector', title: 'Coleccionista', description: 'Obtén 3 objetos en la Armería.', icon: '🎒', isUnlocked: false, xpReward: 200 },
    { id: 'rich', title: 'Futuro Millonario', description: 'Acumula 5 Tokens Gacha.', icon: '💎', isUnlocked: false, xpReward: 150 },
    { id: 'scholar', title: 'Erudito', description: 'Completa 5 lecciones.', icon: '📚', isUnlocked: false, xpReward: 300 },
    { id: 'streak', title: 'Imparable', description: 'Racha de 3 días (Simulada).', icon: '🔥', isUnlocked: false, xpReward: 250 },
];

export default function App() {
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [activeModuleId, setActiveModuleId] = useState<Subject | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [modules, setModules] = useState<ModuleData[]>(INITIAL_DATA);
  const [showGuide, setShowGuide] = useState(true);
  const [isDebugMode, setIsDebugMode] = useState(false);
  
  // Custom Lesson State
  const [isGeneratingCustom, setIsGeneratingCustom] = useState(false);
  const [customLessonData, setCustomLessonData] = useState<{ theory: LessonContent, quiz: QuizQuestion[] } | null>(null);

  // User Profile State
  const [user, setUser] = useState<UserProfile>({
      name: "",
      rank: "Cadete",
      level: 1,
      xp: 0,
      streak: 1,
      avatar: IMAGES.avatars.default,
      gachaTokens: 2,
      inventory: ['bg1'], // Start with default BG
      equipped: { background: 'bg1' },
      achievements: []
  });

  const [settings, setSettings] = useState<Settings>({
      soundEnabled: true,
      musicEnabled: true,
      highQuality: true,
      notifications: false,
      textToSpeech: false,
      language: 'es' // Default Spanish
  });

  // Apply dark mode by default
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  // Sync Audio Settings
  useEffect(() => {
      audioService.updateSettings(settings.musicEnabled, settings.soundEnabled, settings.textToSpeech);
  }, [settings.musicEnabled, settings.soundEnabled, settings.textToSpeech]);

  // Check Achievements Logic
  useEffect(() => {
     const unlockedIds = [...user.achievements];
     let xpGain = 0;

     if (user.level >= 2 && !unlockedIds.includes('novice')) { unlockedIds.push('novice'); xpGain += 100; }
     if (user.inventory.length >= 3 && !unlockedIds.includes('collector')) { unlockedIds.push('collector'); xpGain += 200; }
     if (user.gachaTokens >= 5 && !unlockedIds.includes('rich')) { unlockedIds.push('rich'); xpGain += 150; }
     
     // Count completed lessons
     let completed = 0;
     modules.forEach(m => completed += m.lessons.filter(l => l.isCompleted).length);
     if (completed >= 5 && !unlockedIds.includes('scholar')) { unlockedIds.push('scholar'); xpGain += 300; }

     if (xpGain > 0) {
         setUser(u => ({ ...u, achievements: unlockedIds, xp: u.xp + xpGain }));
     }
  }, [user.level, user.inventory, user.gachaTokens, modules]);

  // Translation Helper wrapper
  const translate = (key: string) => t(key, settings.language);

  // --- ACTIONS ---

  const handleOnboardingComplete = (name: string, age: number) => {
      setUser(prev => ({ ...prev, name, age }));
      setHasOnboarded(true);
      audioService.playSFX('complete');
      audioService.startBGM(); // Start Global BGM
  };

  const handleModuleSelect = (id: Subject) => {
    setActiveModuleId(id);
    audioService.playSFX('click');
  };

  const handleLessonSelect = (lesson: Lesson) => {
    setActiveLesson(lesson);
    audioService.playSFX('click');
  };

  const handleBackToModules = () => {
    setActiveModuleId(null);
    audioService.playSFX('click');
  };

  const handleBackToMap = () => {
    setActiveLesson(null);
    if (activeModuleId === 'custom') {
        setActiveModuleId(null);
        setCustomLessonData(null);
    }
    audioService.playSFX('click');
    audioService.stopSpeaking(); // Stop any pending speech
    // Note: BGM continues playing
  };

  const handleCloseGuide = () => {
    setShowGuide(false);
    audioService.playSFX('click');
  };

  const handleToggleSetting = (key: keyof Settings) => {
      setSettings(prev => ({ ...prev, [key]: !prev[key] }));
      audioService.playSFX('click');
      if (key === 'textToSpeech') {
          if (!settings.textToSpeech) { // Turning ON
              audioService.speak("Lectura de voz activada.");
          }
      }
  };

  const handleLanguageToggle = () => {
      setSettings(prev => ({ ...prev, language: prev.language === 'es' ? 'gn' : 'es' }));
      audioService.playSFX('click');
  };

  const handleResetProgress = () => {
      if(confirm("¿Estás seguro? Se borrará todo tu progreso.")) {
          setModules(INITIAL_DATA);
          setUser({
              name: "Cadete Alpha",
              rank: "Explorador Novato",
              level: 1,
              xp: 0,
              streak: 1,
              avatar: IMAGES.avatars.default,
              gachaTokens: 2,
              inventory: ['bg1'],
              equipped: { background: 'bg1' },
              achievements: []
          });
          setHasOnboarded(false); // Go back to onboarding
          audioService.stopBGM();
      }
      audioService.playSFX('click');
  };
  
  const handleUpdateAvatar = (newAvatarUrl: string) => {
      setUser(prev => ({ ...prev, avatar: newAvatarUrl }));
      audioService.playSFX('click');
  };
  
  const handleGenerateCustomLesson = async (topic: string) => {
      audioService.playSFX('click');
      setIsGeneratingCustom(true);
      const data = await generateCustomLesson(topic, settings.language);
      setIsGeneratingCustom(false);
      
      if (data) {
          setCustomLessonData(data);
          setActiveModuleId('custom');
          // Create a dummy lesson object for the session
          setActiveLesson({
              id: 999,
              title: topic,
              description: "Lección Generada por IA",
              isLocked: false,
              isCompleted: false,
              stars: 0,
              type: 'standard'
          });
      } else {
          alert("Error al generar la lección. Intenta con otro tema.");
      }
  };

  // --- GAMIFICATION LOGIC ---

  const handleLessonComplete = () => {
    if (!activeModuleId || !activeLesson) return;

    if (activeModuleId !== 'custom') {
        setModules(prev => prev.map(mod => {
          if (mod.id !== activeModuleId) return mod;
          
          const lessonIndex = mod.lessons.findIndex(l => l.id === activeLesson.id);
          const newLessons = [...mod.lessons];
          
          newLessons[lessonIndex] = { ...newLessons[lessonIndex], isCompleted: true, stars: 3 }; 
          
          if (lessonIndex + 1 < newLessons.length) {
            newLessons[lessonIndex + 1] = { ...newLessons[lessonIndex + 1], isLocked: false };
          }

          return { ...mod, lessons: newLessons };
        }));
    }

    grantXp(500);
    audioService.playSFX('complete');

    // If custom, back to map (which clears custom state)
    if (activeModuleId === 'custom') {
        handleBackToMap();
    } else {
        setActiveLesson(null);
    }
  };

  const grantXp = (amount: number) => {
      setUser(prev => {
        const newXp = prev.xp + amount;
        const newLevel = Math.floor(newXp / 1000) + 1;
        const leveledUp = newLevel > prev.level;
        
        return {
            ...prev,
            xp: newXp,
            level: newLevel,
            gachaTokens: leveledUp ? prev.gachaTokens + 1 : prev.gachaTokens,
            rank: newLevel > 10 ? "Leyenda Galáctica" : newLevel > 5 ? "Comandante Supremo" : newLevel > 3 ? "Ingeniero Jefe" : "Oficial Científico"
        };
      });
  };

  // --- GACHA SYSTEM IMPROVED ---
  const handleGachaRoll = (): Item | null => {
      audioService.playSFX('click');
      if (user.gachaTokens <= 0) return null;
      
      const availableItems = ITEMS_DB.filter(i => !user.inventory.includes(i.id));
      
      if (availableItems.length === 0) {
          alert("¡Ya tienes todos los objetos disponibles por ahora!");
          return null;
      }

      const wonItem = availableItems[Math.floor(Math.random() * availableItems.length)];
      
      setUser(prev => ({
          ...prev,
          gachaTokens: prev.gachaTokens - 1,
          inventory: [...prev.inventory, wonItem.id]
      }));

      return wonItem;
  };

  const handleEquipItem = (itemId: string, type: 'head' | 'accessory' | 'background') => {
      audioService.playSFX('click');
      setUser(prev => ({
          ...prev,
          equipped: {
              ...prev.equipped,
              [type]: prev.equipped[type] === itemId ? undefined : itemId // Toggle
          }
      }));
  };

  // --- BETA TOOLS ---

  const cheatLevelUp = () => {
      grantXp(1000);
  };

  const cheatUnlockAll = () => {
      setModules(prev => prev.map(mod => ({
          ...mod,
          lessons: mod.lessons.map(l => ({ ...l, isLocked: false }))
      })));
  };

  // --- RENDER ---

  if (!hasOnboarded) {
      return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  const renderContent = () => {
    if (isGeneratingCustom) {
        return <LoadingScreen message="NEURO-LINK: Generando Matriz de Aprendizaje..." />;
    }

    if (activeLesson && activeModuleId) {
      return (
        <LessonSession 
          lesson={activeLesson}
          subject={activeModuleId}
          onComplete={handleLessonComplete}
          onExit={handleBackToMap}
          isDebugMode={isDebugMode}
          customContent={activeModuleId === 'custom' && customLessonData ? customLessonData : undefined}
          ttsEnabled={settings.textToSpeech}
          language={settings.language}
          t={translate}
        />
      );
    }

    if (activeModuleId && activeModuleId !== 'custom') {
      const activeModule = modules.find(m => m.id === activeModuleId)!;
      return (
        <LessonMap 
          moduleData={{
              ...activeModule,
              title: translate(`subject.${activeModule.id}`) // Translate Title
          }}
          onSelectLesson={handleLessonSelect}
          onBack={handleBackToModules}
        />
      );
    }

    return (
      <>
        {showGuide && <WelcomeGuide onClose={handleCloseGuide} />}
        <ModuleSelector 
          modules={modules} 
          onSelect={handleModuleSelect} 
          user={user}
          itemsDb={ITEMS_DB}
          achievementsDb={ACHIEVEMENTS_DB}
          settings={settings}
          onToggleSetting={handleToggleSetting}
          onLanguageToggle={handleLanguageToggle}
          onResetProgress={handleResetProgress}
          onGachaRoll={handleGachaRoll}
          onEquip={handleEquipItem}
          isDebugMode={isDebugMode} 
          onGenerateCustomLesson={handleGenerateCustomLesson}
          onUpdateAvatar={handleUpdateAvatar}
          t={translate}
        />
      </>
    );
  };

  return (
    <>
      {renderContent()}
      
      {/* BETA TESTER PANEL */}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 items-end">
          {isDebugMode && (
              <div className="bg-black/90 p-4 rounded-xl border border-neon-green shadow-lg flex flex-col gap-2 animate-slide-up">
                  <span className="text-neon-green font-mono text-xs font-bold mb-1">PANEL DE CONTROL</span>
                  <button onClick={cheatLevelUp} className="text-xs bg-gray-800 text-white px-3 py-1 rounded hover:bg-neon-green hover:text-black">
                      +1 NIVEL (GACHA)
                  </button>
                  <button onClick={cheatUnlockAll} className="text-xs bg-gray-800 text-white px-3 py-1 rounded hover:bg-neon-blue hover:text-black">
                      DESBLOQUEAR TODO
                  </button>
                  <button onClick={() => setUser(u => ({...u, gachaTokens: u.gachaTokens + 5}))} className="text-xs bg-gray-800 text-white px-3 py-1 rounded hover:bg-neon-pink hover:text-black">
                      +5 TOKENS
                  </button>
              </div>
          )}
          
          <button 
            onClick={() => setIsDebugMode(!isDebugMode)}
            className={`px-4 py-2 rounded-full font-mono text-xs font-bold border transition-all shadow-lg
              ${isDebugMode 
                ? 'bg-neon-green text-black border-neon-green shadow-[0_0_20px_rgba(0,255,148,0.5)]' 
                : 'bg-black text-gray-500 border-gray-800 opacity-50 hover:opacity-100'}
            `}
          >
            {isDebugMode ? '🛠️ BETA MODE: ON' : '🔓 ACTIVAR BETA'}
          </button>
      </div>
    </>
  );
}
