

import React, { useState, useRef, useEffect } from 'react';
import { Subject, ModuleData, UserProfile, Item, Achievement, Settings } from '../types';
import { Button } from './Button';
import { IMAGES } from '../services/imageAssets';
import { audioService } from '../services/audioService';

interface ModuleSelectorProps {
  modules: ModuleData[];
  onSelect: (subject: Subject) => void;
  user: UserProfile;
  itemsDb: Item[];
  achievementsDb: Achievement[];
  settings: Settings;
  onToggleSetting: (key: keyof Settings) => void;
  onResetProgress: () => void;
  onGachaRoll: () => Item | null;
  onEquip: (id: string, type: 'head' | 'accessory' | 'background') => void;
  isDebugMode?: boolean;
  onGenerateCustomLesson?: (topic: string) => void;
  onUpdateAvatar?: (url: string) => void;
  onLanguageToggle?: () => void; // New Prop
  t: (key: string) => string; // Translation function
}

export const ModuleSelector: React.FC<ModuleSelectorProps> = ({ 
    modules, onSelect, user, itemsDb, achievementsDb, settings, onToggleSetting, onResetProgress, onGachaRoll, onEquip, isDebugMode, onGenerateCustomLesson, onUpdateAvatar, onLanguageToggle, t
}) => {
  
  const [activeTab, setActiveTab] = useState<'modules' | 'profile' | 'achievements' | 'settings'>('modules');
  const [inventoryTab, setInventoryTab] = useState<'background' | 'head' | 'accessory'>('background');
  
  // Custom Lesson Modal State
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customTopic, setCustomTopic] = useState('');
  const [isListeningTopic, setIsListeningTopic] = useState(false);

  // File Upload Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Gacha State
  const [gachaState, setGachaState] = useState<'idle' | 'shaking' | 'revealing' | 'reward'>('idle');
  const [wonItem, setWonItem] = useState<Item | null>(null);

  // 3D Card State
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const getGradient = (color: string) => {
      if (color.includes('orange')) return 'from-orange-500 to-red-500';
      if (color.includes('blue')) return 'from-cyan-400 to-blue-600';
      if (color.includes('green')) return 'from-emerald-400 to-green-600';
      if (color.includes('pink')) return 'from-pink-500 to-rose-600';
      if (color.includes('yellow')) return 'from-yellow-400 to-amber-600';
      return 'from-gray-500 to-gray-700';
  };

  // 3D Tilt Logic
  const handleMouseMove = (e: React.MouseEvent) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = ((y - centerY) / centerY) * -15; // Max 15deg rotation
      const rotateY = ((x - centerX) / centerX) * 15;

      setRotation({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
      setRotation({ x: 0, y: 0 });
  };

  // Gacha Logic
  const handleRoll = () => {
      if (user.gachaTokens <= 0) return;
      setGachaState('shaking');
      setTimeout(() => {
          setGachaState('revealing'); // Flash
          const item = onGachaRoll();
          if (item) {
              setWonItem(item);
              setTimeout(() => {
                  setGachaState('reward');
              }, 500);
          } else {
              setGachaState('idle'); // Roll failed or all items collected
          }
      }, 1000);
  };

  const closeReward = () => {
      setGachaState('idle');
      setWonItem(null);
  };

  const getEquippedItem = (type: 'head' | 'accessory' | 'background') => {
      const id = user.equipped[type];
      return itemsDb.find(i => i.id === id);
  };
  
  const handleCustomSubmit = () => {
      if (customTopic.trim() && onGenerateCustomLesson) {
          setShowCustomModal(false);
          onGenerateCustomLesson(customTopic);
          setCustomTopic('');
      }
  };

  // Mic Logic for Custom Topic
  const toggleMicTopic = () => {
      if (isListeningTopic) {
          audioService.stopListening();
          setIsListeningTopic(false);
      } else {
          setIsListeningTopic(true);
          audioService.startListening(
              (text) => setCustomTopic(text),
              () => setIsListeningTopic(false)
          );
      }
  };

  // Avatar Upload Logic
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && onUpdateAvatar) {
          const reader = new FileReader();
          reader.onloadend = () => {
              if (reader.result) {
                  onUpdateAvatar(reader.result as string);
              }
          };
          reader.readAsDataURL(file);
      }
  };

  // Filter inventory logic
  const filteredInventory = itemsDb.filter(i => i.type === inventoryTab);

  const calculateTotalProgress = () => {
      let total = 0;
      let completed = 0;
      modules.forEach(m => {
          total += m.lessons.length;
          completed += m.lessons.filter(l => l.isCompleted).length;
      });
      return Math.round((completed / total) * 100) || 0;
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col md:flex-row font-sans overflow-hidden page-transition-enter">
      
      {/* SIDEBAR */}
      <div className="w-full md:w-72 flex-shrink-0 bg-[#0B0C15] border-b md:border-b-0 md:border-r border-gray-800 flex flex-row md:flex-col items-center md:items-start p-4 z-20 relative animate-cyber-enter">
          
          <div className="hidden md:block mb-8 animate-cyber-enter stagger-1 opacity-0" style={{ animationFillMode: 'forwards' }}>
              <h1 className="text-2xl font-black tracking-tighter italic bg-clip-text text-transparent bg-gradient-to-r from-neon-blue to-neon-purple">
                  NEXUS<br/>LAB.
              </h1>
          </div>

          {/* User Mini Profile - Sidebar */}
          <div className="flex items-center gap-3 w-full bg-white/5 p-3 rounded-xl border border-white/10 shadow-lg backdrop-blur-md animate-cyber-enter stagger-2 opacity-0" style={{ animationFillMode: 'forwards' }}>
               <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-neon-purple to-neon-blue p-[2px] relative">
                   <img src={user.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                   {/* Helmet Mini Preview */}
                   {getEquippedItem('head') && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-lg drop-shadow-md">
                            {getEquippedItem('head')?.emoji}
                        </div>
                   )}
               </div>
               <div className="flex-1 min-w-0">
                   <h2 className="text-sm font-bold text-white truncate flex items-center gap-1">
                       {user.name}
                       {getEquippedItem('accessory') && <span>{getEquippedItem('accessory')?.emoji}</span>}
                   </h2>
                   <div className="w-full h-1.5 bg-black rounded-full overflow-hidden border border-gray-700 mt-1">
                       <div className="h-full bg-neon-purple" style={{ width: `${(user.xp % 1000) / 10}%` }}></div>
                   </div>
               </div>
               <div className="text-xs font-mono text-neon-green">{t('dash.level')} {user.level}</div>
          </div>

          {/* Navigation */}
          <div className="hidden md:flex flex-col gap-2 mt-8 w-full animate-cyber-enter stagger-3 opacity-0" style={{ animationFillMode: 'forwards' }}>
              {[
                  { id: 'modules', label: t('menu.modules'), icon: '🚀' },
                  { id: 'profile', label: t('menu.profile'), icon: '👤' },
                  { id: 'achievements', label: t('menu.achievements'), icon: '🏆', count: user.achievements.length },
                  { id: 'settings', label: t('menu.settings'), icon: '⚙️' }
              ].map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={`flex items-center gap-3 p-3 rounded-xl font-bold transition-all text-sm group
                        ${activeTab === item.id 
                            ? 'bg-white/10 text-white border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)]' 
                            : 'text-gray-400 hover:bg-white/5 hover:text-white'
                        }`}
                  >
                      <span className="group-hover:scale-110 transition-transform">{item.icon}</span> {item.label}
                      {item.count !== undefined && (
                          <span className="ml-auto text-[10px] bg-gray-800 text-gray-300 px-1.5 rounded-full">{item.count}</span>
                      )}
                  </button>
              ))}

              {/* Language Toggle */}
              <button 
                onClick={onLanguageToggle}
                className="flex items-center gap-3 p-3 rounded-xl font-bold transition-all text-sm group text-gray-400 hover:bg-white/5 hover:text-white mt-4 border border-gray-800"
              >
                  <span className="group-hover:scale-110 transition-transform">🗣️</span> {t('menu.language')}
                  <span className="ml-auto text-[10px] bg-neon-purple text-black font-bold px-1.5 rounded uppercase">{settings.language}</span>
              </button>
          </div>

          {/* Mobile Nav Bar */}
          <div className="md:hidden flex overflow-x-auto gap-4 ml-4 no-scrollbar">
               {['modules', 'profile', 'achievements', 'settings'].map(tab => (
                   <button 
                    key={tab} 
                    onClick={() => setActiveTab(tab as any)}
                    className={`text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap transition-colors ${activeTab === tab ? 'bg-neon-blue text-black' : 'text-gray-400 bg-white/5'}`}
                   >
                       {t(`menu.${tab}`)}
                   </button>
               ))}
          </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#333 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

          <div className="relative z-10 max-w-7xl mx-auto">
              
              {/* === MODULES TAB (DASHBOARD) === */}
              {activeTab === 'modules' && (
                  <div className="animate-slide-up">
                    
                    {/* DASHBOARD HERO HEADER */}
                    <header className="mb-8 bg-gradient-to-r from-[#0f111a] to-transparent border border-gray-800 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
                        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-neon-blue/10 to-transparent"></div>
                        
                        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
                            <div className="relative">
                                <div className="w-20 h-20 md:w-24 md:h-24 rounded-full border-4 border-white/10 shadow-xl overflow-hidden bg-black">
                                    <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                                </div>
                                <div className="absolute -bottom-2 -right-2 bg-neon-purple text-white text-xs font-bold px-2 py-1 rounded-lg border border-black shadow-lg">
                                    LVL {user.level}
                                </div>
                            </div>
                            
                            <div className="flex-1 w-full">
                                <h2 className="text-sm font-mono text-neon-blue mb-1 tracking-widest uppercase">{t('dash.welcome')}</h2>
                                <h1 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight flex items-center gap-2">
                                    {user.name}
                                    {getEquippedItem('accessory') && <span className="text-2xl animate-bounce-small">{getEquippedItem('accessory')?.emoji}</span>}
                                </h1>
                                <p className="text-gray-400 text-sm mb-4 font-bold">{user.rank}</p>
                                
                                {/* XP Bar */}
                                <div className="flex items-center gap-3">
                                    <div className="flex-1 h-3 bg-gray-900 rounded-full overflow-hidden border border-gray-700">
                                        <div 
                                            className="h-full bg-gradient-to-r from-neon-blue to-neon-purple relative overflow-hidden" 
                                            style={{ width: `${(user.xp % 1000) / 10}%` }}
                                        >
                                            <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                                        </div>
                                    </div>
                                    <span className="text-xs font-mono text-gray-400 whitespace-nowrap">{user.xp % 1000} / 1000 XP</span>
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <div className="hidden lg:flex gap-4">
                                <div className="bg-black/40 p-3 rounded-xl border border-white/5 text-center min-w-[100px]">
                                    <div className="text-2xl mb-1">🔥</div>
                                    <div className="font-bold text-white text-lg">{user.streak}</div>
                                    <div className="text-[10px] text-gray-500 uppercase">{t('dash.streak')}</div>
                                </div>
                                <div className="bg-black/40 p-3 rounded-xl border border-white/5 text-center min-w-[100px]">
                                    <div className="text-2xl mb-1">💠</div>
                                    <div className="font-bold text-white text-lg">{calculateTotalProgress()}%</div>
                                    <div className="text-[10px] text-gray-500 uppercase">{t('dash.total')}</div>
                                </div>
                            </div>
                        </div>
                    </header>

                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <span className="w-2 h-8 bg-neon-green rounded-full"></span>
                        {t('dash.missions_title')}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {/* NEURO-LINK CARD (CUSTOM) */}
                        <button 
                            onClick={() => setShowCustomModal(true)}
                            className="group relative bg-[#0f111a] border border-neon-purple/50 rounded-3xl overflow-hidden hover:border-neon-purple transition-all duration-300 hover:shadow-[0_0_20px_rgba(188,19,254,0.3)] hover:-translate-y-2 text-left h-[260px] flex flex-col animate-cyber-enter"
                        >
                            <div className="h-32 w-full bg-gradient-to-br from-indigo-900 to-purple-900 opacity-40 group-hover:opacity-60 transition-opacity relative overflow-hidden">
                                <div className="absolute -right-4 -bottom-4 text-9xl opacity-20 transform rotate-12 group-hover:scale-110 transition-transform duration-500 grayscale group-hover:grayscale-0">
                                    🧠
                                </div>
                                <div className="absolute top-4 left-4">
                                    <div className="w-10 h-10 rounded-xl bg-black/50 backdrop-blur-md flex items-center justify-center text-2xl border border-neon-purple/50 shadow-lg group-hover:scale-110 transition-transform">
                                        ✨
                                    </div>
                                </div>
                                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-30 mix-blend-overlay"></div>
                            </div>
                            <div className="p-6 flex-1 flex flex-col">
                                <h3 className="text-xl font-bold text-white group-hover:text-neon-purple transition-all">
                                    {t('subject.custom')}
                                </h3>
                                <p className="text-gray-400 text-xs mt-2 line-clamp-3">
                                    {t('module.custom_desc')}
                                </p>
                                <div className="mt-auto pt-2">
                                    <span className="inline-block bg-neon-purple/20 text-neon-purple text-[10px] font-bold px-2 py-1 rounded border border-neon-purple/30 animate-pulse">
                                        {t('module.experimental')}
                                    </span>
                                </div>
                            </div>
                        </button>

                        {modules.map((mod, i) => {
                            const completedCount = mod.lessons.filter(l => l.isCompleted).length;
                            const progress = (completedCount / mod.lessons.length) * 100;
                            const gradient = getGradient(mod.color);

                            return (
                                <button 
                                    key={mod.id}
                                    onClick={() => onSelect(mod.id)}
                                    className={`group relative bg-[#0f111a] border border-gray-800 rounded-3xl overflow-hidden hover:border-gray-600 transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 text-left h-[260px] flex flex-col opacity-0 animate-cyber-enter`}
                                    style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'forwards' }}
                                >
                                    <div className={`h-32 w-full bg-gradient-to-br ${gradient} opacity-20 group-hover:opacity-30 transition-opacity relative overflow-hidden`}>
                                        <div className="absolute -right-4 -bottom-4 text-9xl opacity-20 transform rotate-12 group-hover:scale-110 transition-transform duration-500 grayscale group-hover:grayscale-0">
                                            {mod.icon}
                                        </div>
                                        <div className="absolute top-4 left-4">
                                            <div className={`w-10 h-10 rounded-xl bg-black/50 backdrop-blur-md flex items-center justify-center text-2xl border border-white/10 shadow-lg group-hover:scale-110 transition-transform`}>
                                                {mod.icon}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-6 flex-1 flex flex-col">
                                        <h3 className="text-xl font-bold text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-400 transition-all">
                                            {t(`subject.${mod.id}`)}
                                        </h3>
                                        <div className="mt-auto">
                                            <div className="flex justify-between text-xs uppercase font-mono text-gray-400 mb-2">
                                                <span>{t('dash.progress')}</span>
                                                <span>{Math.round(progress)}%</span>
                                            </div>
                                            <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                                <div className={`h-full bg-gradient-to-r ${gradient} transition-all duration-1000 ease-out`} style={{ width: `${progress}%` }}></div>
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                  </div>
              )}

              {/* === PROFILE TAB (FORMERLY CHARACTER) === */}
              {activeTab === 'profile' && (
                  <div className="animate-slide-up grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                      
                      {/* Left: 3D Card Display */}
                      <div className="flex flex-col items-center">
                          <div className="w-full flex justify-between items-end mb-6">
                            <h2 className="text-4xl font-black text-white uppercase tracking-tighter">{t('profile.id_card')}</h2>
                            <span className="text-neon-blue font-mono text-sm tracking-widest">{user.rank}</span>
                          </div>
                          
                          <div 
                             className="perspective-1000 w-full max-w-md"
                             onMouseMove={handleMouseMove}
                             onMouseLeave={handleMouseLeave}
                          >
                              <div 
                                ref={cardRef}
                                className="relative w-full aspect-[3/4] rounded-[2.5rem] bg-[#0f111a] border-[6px] border-gray-800 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden transition-transform duration-100 ease-out transform-style-3d group"
                                style={{ transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)` }}
                              >
                                  {/* Holographic Sheen */}
                                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50"></div>
                                  
                                  {/* Background Layer */}
                                  <div className={`absolute inset-0 bg-cover bg-center z-0 transition-all duration-500 ${getEquippedItem('background')?.visualClass || 'bg-gradient-to-b from-gray-900 to-black'}`}></div>

                                  {/* Content Layer */}
                                  <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none">
                                      
                                      {/* Avatar Container */}
                                      <div className="relative mb-8">
                                          {/* Floating Helmet (Above Head) */}
                                          {getEquippedItem('head') && (
                                              <div className="absolute -top-16 left-1/2 -translate-x-1/2 text-7xl z-20 animate-bounce-small drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
                                                  {getEquippedItem('head')?.emoji}
                                              </div>
                                          )}

                                          {/* Avatar Circle */}
                                          <div className="w-48 h-48 rounded-full border-[6px] border-white/20 relative overflow-hidden shadow-2xl bg-black">
                                              <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                                          </div>
                                      </div>
                                      
                                      {/* Name & Badge */}
                                      <div className="text-center px-4">
                                        <h3 className="text-4xl font-black text-white uppercase tracking-tighter drop-shadow-md flex items-center justify-center gap-3">
                                            {user.name}
                                            {getEquippedItem('accessory') && (
                                                <span className="text-3xl filter drop-shadow-lg" title={getEquippedItem('accessory')?.name}>
                                                    {getEquippedItem('accessory')?.emoji}
                                                </span>
                                            )}
                                        </h3>
                                        <div className="mt-2 inline-block px-3 py-1 bg-black/50 rounded-full border border-white/10 text-xs font-mono text-neon-green">
                                            LVL {user.level}
                                        </div>
                                      </div>
                                  </div>
                                  
                                  {/* Stats Footer */}
                                  <div className="absolute bottom-0 w-full bg-black/60 backdrop-blur-md p-6 border-t border-white/10 z-20 flex justify-around text-xs font-mono">
                                      <div className="text-center">
                                          <div className="text-gray-400 mb-1">{t('dash.streak').toUpperCase()}</div>
                                          <div className="text-neon-orange text-xl font-bold">🔥 {user.streak}</div>
                                      </div>
                                      <div className="text-center">
                                          <div className="text-gray-400 mb-1">XP TOTAL</div>
                                          <div className="text-neon-purple text-xl font-bold">{user.xp}</div>
                                      </div>
                                  </div>
                              </div>
                          </div>

                          {/* UPLOAD BUTTON */}
                          <div className="mt-6 w-full max-w-md">
                              <input 
                                  type="file" 
                                  ref={fileInputRef} 
                                  onChange={handleFileChange} 
                                  accept="image/*" 
                                  className="hidden" 
                              />
                              <Button 
                                  onClick={() => fileInputRef.current?.click()} 
                                  variant="outline" 
                                  fullWidth 
                                  className="border-gray-600 text-gray-300 hover:text-white hover:border-white"
                              >
                                  {t('profile.upload')}
                              </Button>
                          </div>
                      </div>

                      {/* Right: Gacha & Inventory */}
                      <div className="flex flex-col gap-8">
                          
                          {/* GACHA BOX */}
                          <div className="bg-[#0B0C15] border border-neon-pink/30 rounded-3xl p-6 relative overflow-hidden shadow-[0_0_30px_rgba(255,0,85,0.1)]">
                                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                                <h3 className="text-xl font-black text-neon-pink mb-4 relative z-10 flex items-center gap-2">
                                    {t('profile.box')} <span className="text-xs bg-neon-pink text-black px-2 rounded">{user.gachaTokens} TOKENS</span>
                                </h3>
                                
                                <div className="flex items-center gap-6 relative z-10">
                                    <div className={`w-24 h-24 bg-gradient-to-br from-gray-800 to-black rounded-2xl border-2 border-neon-pink flex items-center justify-center text-5xl shadow-lg cursor-pointer transition-transform
                                        ${gachaState === 'shaking' ? 'animate-shake' : 'hover:scale-105'}
                                    `}>
                                        🎁
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-gray-400 text-sm mb-4">Usa tus tokens para desbloquear cascos, insignias y fondos exclusivos.</p>
                                        <Button 
                                            onClick={handleRoll} 
                                            disabled={user.gachaTokens === 0 || gachaState !== 'idle'}
                                            variant="primary" 
                                            className="shadow-neon-pink border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-white w-full"
                                        >
                                            {gachaState === 'idle' ? t('profile.open_box') : t('profile.processing')}
                                        </Button>
                                    </div>
                                </div>
                          </div>

                          {/* REWARD OVERLAY */}
                          {gachaState === 'reward' && wonItem && (
                              <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center animate-fade-in p-4">
                                  <div className="relative flex flex-col items-center animate-burst">
                                      <div className="absolute inset-0 bg-neon-yellow/20 blur-3xl rounded-full"></div>
                                      
                                      <div className="w-64 h-64 rounded-3xl mb-8 flex items-center justify-center text-9xl relative shadow-[0_0_100px_rgba(255,255,255,0.2)] border-4 border-white"
                                           style={{ background: wonItem.rarity === 'legendary' ? IMAGES.ui.rarityLegendary : wonItem.rarity === 'rare' ? IMAGES.ui.rarityRare : IMAGES.ui.rarityCommon }}>
                                          <div className="animate-bounce-small">{wonItem.emoji}</div>
                                      </div>

                                      <h2 className="text-4xl font-black text-white mb-2 text-center">{wonItem.name}</h2>
                                      <div className="flex gap-2 mb-8">
                                          <span className="text-sm uppercase tracking-widest bg-gray-800 px-3 py-1 rounded text-white">{wonItem.type}</span>
                                          <span className="text-sm uppercase tracking-widest bg-white text-black px-3 py-1 rounded font-bold">{wonItem.rarity}</span>
                                      </div>
                                      
                                      <Button onClick={closeReward} variant="primary" size="lg" className="animate-pulse">
                                          EQUIPAR MÁS TARDE
                                      </Button>
                                  </div>
                              </div>
                          )}

                          {/* INVENTORY GRID */}
                          <div className="bg-[#0f111a] border border-gray-800 rounded-3xl p-6">
                              <div className="flex items-center justify-between mb-6">
                                  <h3 className="text-lg font-bold text-white">{t('profile.inventory')}</h3>
                                  <div className="flex bg-black/50 rounded-lg p-1">
                                      {(['background', 'head', 'accessory'] as const).map(tab => (
                                          <button
                                            key={tab}
                                            onClick={() => setInventoryTab(tab)}
                                            className={`px-3 py-1 text-xs font-bold rounded transition-all capitalize ${inventoryTab === tab ? 'bg-gray-700 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                                          >
                                              {tab === 'background' ? t('profile.backgrounds') : tab === 'head' ? t('profile.helmets') : t('profile.badges')}
                                          </button>
                                      ))}
                                  </div>
                              </div>
                              
                              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                  {filteredInventory.map(item => {
                                      const isOwned = user.inventory.includes(item.id);
                                      const isEquipped = user.equipped[item.type] === item.id;
                                      
                                      return (
                                          <button 
                                            key={item.id}
                                            disabled={!isOwned}
                                            onClick={() => onEquip(item.id, item.type)}
                                            className={`aspect-square rounded-xl flex items-center justify-center text-3xl border-2 transition-all relative group
                                                ${isEquipped 
                                                    ? 'bg-neon-green/20 border-neon-green shadow-[0_0_10px_rgba(0,255,148,0.3)]' 
                                                    : isOwned 
                                                        ? 'bg-black/50 border-gray-700 hover:border-white' 
                                                        : 'bg-black/20 border-gray-800 opacity-30 grayscale cursor-not-allowed'
                                                }
                                            `}
                                          >
                                              {item.emoji}
                                              {isEquipped && <div className="absolute top-1 right-1 w-2 h-2 bg-neon-green rounded-full"></div>}
                                              
                                              {/* Tooltip */}
                                              {isOwned && (
                                                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-2 py-1 rounded pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 border border-gray-700">
                                                      {item.name}
                                                  </div>
                                              )}
                                          </button>
                                      );
                                  })}
                              </div>
                              {filteredInventory.length === 0 && (
                                  <div className="text-center py-8 text-gray-600 text-sm">
                                      No hay objetos en esta categoría.
                                  </div>
                              )}
                          </div>
                      </div>
                  </div>
              )}

              {/* === ACHIEVEMENTS TAB === */}
              {activeTab === 'achievements' && (
                  <div className="animate-slide-up">
                      <header className="mb-8">
                          <h2 className="text-3xl md:text-5xl font-black text-white mb-2 tracking-tight">{t('menu.achievements').toUpperCase()}</h2>
                          <p className="text-gray-400">Hitos desbloqueados: {user.achievements.length} / {achievementsDb.length}</p>
                      </header>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {achievementsDb.map(ach => {
                              const isUnlocked = user.achievements.includes(ach.id);
                              return (
                                  <div key={ach.id} className={`p-4 rounded-2xl border flex items-center gap-4 transition-all
                                      ${isUnlocked 
                                          ? 'bg-gradient-to-br from-gray-800 to-black border-neon-green/50 shadow-lg' 
                                          : 'bg-black/30 border-gray-800 opacity-60'
                                      }
                                  `}>
                                      <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl
                                          ${isUnlocked ? 'bg-neon-green/10 text-white' : 'bg-gray-800 text-gray-600 grayscale'}
                                      `}>
                                          {ach.icon}
                                      </div>
                                      <div>
                                          <h4 className={`font-bold ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>{ach.title}</h4>
                                          <p className="text-xs text-gray-400">{ach.description}</p>
                                          {isUnlocked && <span className="text-xs text-neon-purple font-mono font-bold">+{ach.xpReward} XP</span>}
                                      </div>
                                      {isUnlocked && <div className="ml-auto text-xl">✅</div>}
                                  </div>
                              );
                          })}
                      </div>
                  </div>
              )}

              {/* === SETTINGS TAB === */}
              {activeTab === 'settings' && (
                  <div className="animate-slide-up max-w-2xl mx-auto">
                      <header className="mb-8 text-center">
                          <h2 className="text-3xl font-black text-white mb-2">{t('settings.title')}</h2>
                          <p className="text-gray-400">{t('settings.desc')}</p>
                      </header>

                      <div className="bg-[#0f111a] border border-gray-800 rounded-3xl overflow-hidden">
                          {[
                              { id: 'soundEnabled', label: t('settings.sound'), icon: '🔊' },
                              { id: 'musicEnabled', label: t('settings.music'), icon: '🎵' },
                              { id: 'textToSpeech', label: t('settings.tts'), icon: '🗣️' },
                              { id: 'highQuality', label: t('settings.graphics'), icon: '✨' },
                              { id: 'notifications', label: t('settings.notifications'), icon: '🔔' },
                          ].map((setting) => (
                              <div key={setting.id} className="p-6 border-b border-gray-800 flex items-center justify-between hover:bg-white/5 transition-colors">
                                  <div className="flex items-center gap-4">
                                      <span className="text-2xl bg-gray-900 p-2 rounded-lg">{setting.icon}</span>
                                      <span className="font-bold text-gray-200">{setting.label}</span>
                                  </div>
                                  <button 
                                    onClick={() => onToggleSetting(setting.id as keyof Settings)}
                                    className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${settings[setting.id as keyof Settings] ? 'bg-neon-green' : 'bg-gray-700'}`}
                                  >
                                      <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${settings[setting.id as keyof Settings] ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                  </button>
                              </div>
                          ))}
                          
                          <div className="p-8 bg-red-900/10 mt-4">
                              <h4 className="text-neon-red font-bold mb-2 uppercase text-sm tracking-widest">{t('settings.danger')}</h4>
                              <p className="text-gray-400 text-sm mb-4">Borrar todo el progreso, inventario y logros. Esta acción no se puede deshacer.</p>
                              <Button onClick={onResetProgress} variant="danger" fullWidth>
                                  {t('settings.reset')}
                              </Button>
                          </div>
                      </div>
                  </div>
              )}
          </div>
      </div>
      
      {/* CUSTOM LESSON MODAL */}
      {showCustomModal && (
          <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center animate-fade-in p-4">
              <div className="bg-[#0f111a] border border-neon-purple rounded-3xl p-8 max-w-md w-full relative shadow-[0_0_50px_rgba(188,19,254,0.2)]">
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 text-6xl animate-bounce-small">🧠</div>
                  
                  <h2 className="text-2xl font-black text-white text-center mb-2">{t('custom.title')}</h2>
                  <p className="text-gray-400 text-center text-sm mb-6">{t('custom.desc')}</p>
                  
                  <div className="relative mb-4">
                      <input
                          type="text"
                          value={customTopic}
                          onChange={(e) => setCustomTopic(e.target.value)}
                          placeholder={t('custom.placeholder')}
                          className="w-full bg-black border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-neon-purple focus:outline-none focus:shadow-[0_0_15px_rgba(188,19,254,0.3)] transition-all pr-12"
                          autoFocus
                      />
                      <button 
                        onClick={toggleMicTopic}
                        className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-2 rounded-full transition-all ${isListeningTopic ? 'bg-neon-pink animate-pulse text-white' : 'text-gray-500 hover:text-white'}`}
                      >
                          🎤
                      </button>
                  </div>
                  
                  {isListeningTopic && <p className="text-neon-pink text-xs text-center mb-4 animate-pulse">{t('custom.listening')}</p>}

                  <div className="flex gap-2">
                      <Button onClick={() => setShowCustomModal(false)} variant="ghost" className="flex-1">{t('custom.cancel')}</Button>
                      <Button onClick={handleCustomSubmit} variant="primary" className="flex-1 shadow-neon-purple bg-neon-purple text-black border-neon-purple hover:bg-white">{t('custom.generate')}</Button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};