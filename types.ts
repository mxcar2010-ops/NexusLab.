

export type Subject = 'physics' | 'math' | 'chemistry' | 'global_perspective' | 'history' | 'technology' | 'custom';

export type LessonStep = 'THEORY' | 'QUIZ' | 'CHAT' | 'SIMULATION' | 'COMPLETED' | 'FAILED';

export interface Item {
  id: string;
  name: string;
  type: 'head' | 'accessory' | 'background';
  emoji: string; // Used as the visual icon or overlay
  rarity: 'common' | 'rare' | 'legendary';
  visualClass?: string; // CSS class for glow/border effects
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  isUnlocked: boolean;
  xpReward: number;
}

export interface Settings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  highQuality: boolean;
  notifications: boolean;
  textToSpeech: boolean;
  language: 'es' | 'gn'; // New: Spanish or Guarani
}

export interface UserProfile {
  name: string;
  age?: number;
  rank: string;
  level: number;
  xp: number;
  streak: number;
  avatar: string;
  gachaTokens: number;
  inventory: string[]; // List of Item IDs
  equipped: {
    head?: string;
    accessory?: string;
    background?: string;
  };
  achievements: string[]; // List of unlocked Achievement IDs
}

export interface Lesson {
  id: number;
  title: string;
  description: string;
  isLocked: boolean;
  isCompleted: boolean;
  stars: number; // 0-3
  type?: 'standard' | 'video'; // New field for lesson type
  videoUrl?: string; // URL for video lessons
}

export interface ModuleData {
  id: Subject;
  title: string;
  color: string;
  icon: string;
  lessons: Lesson[];
}

// AI Content Types
export interface Slide {
  title: string;
  content: string; // Supports markdown-like **bold** for highlights
  imageUrl: string;
  fabiTip?: string;
}

export interface LessonContent {
  slides: Slide[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface SimulationGuide {
  title: string;
  objective: string;
  conceptExplanation: string;
  controlsExplanation: string;
  config: any; // Flexible config for different sim types
}

export interface SimulationConfig {
  difficultyLevel: number; // 1-5
  targetDescription: string;
}