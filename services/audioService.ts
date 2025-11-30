

// Sound Assets (Using reliable CDNs for demo purposes)
const ASSETS = {
    bgm: {
        // "Focus" style: Ambient, repetitive, calm, low frequencies (Lo-Fi/Binaural feel)
        study: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112762.mp3",
    },
    sfx: {
        slide: "https://cdn.pixabay.com/download/audio/2022/03/24/audio_82cc2b3433.mp3?filename=book-page-turning-sound-effect-9577.mp3", // Soft page turn
        correct: "https://cdn.pixabay.com/download/audio/2021/08/04/audio_bb630cc098.mp3?filename=success-1-6297.mp3", // Gentle chime
        wrong: "https://cdn.pixabay.com/download/audio/2022/03/10/audio_c8c8a73467.mp3?filename=wrong-answer-126515.mp3", // Low thud
        complete: "https://cdn.pixabay.com/download/audio/2021/08/09/audio_03d6d45b59.mp3?filename=level-up-191997.mp3", // Victory
        click: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_73667ebc24.mp3?filename=interface-click-1126.mp3" // Subtle click
    }
};

class AudioService {
    private bgmAudio: HTMLAudioElement | null = null;
    private sfxEnabled: boolean = true;
    private musicEnabled: boolean = true;
    private ttsEnabled: boolean = false;
    private synth: SpeechSynthesis;
    private voice: SpeechSynthesisVoice | null = null;
    private recognition: any = null; // SpeechRecognition type

    constructor() {
        this.bgmAudio = new Audio(ASSETS.bgm.study);
        this.bgmAudio.loop = true;
        this.bgmAudio.volume = 0.2; // Keep BGM low to be background only
        
        // Initialize TTS
        if (typeof window !== 'undefined') {
            this.synth = window.speechSynthesis;
            this.loadVoices();
            if (this.synth.onvoiceschanged !== undefined) {
                this.synth.onvoiceschanged = this.loadVoices.bind(this);
            }
        }
    }

    private loadVoices() {
        const voices = this.synth.getVoices();
        // Try to find a Spanish voice, preferably Google or Microsoft
        this.voice = voices.find(v => v.lang.startsWith('es')) || voices[0] || null;
    }

    // Update settings from App state
    public updateSettings(music: boolean, sound: boolean, tts: boolean) {
        this.musicEnabled = music;
        this.sfxEnabled = sound;
        this.ttsEnabled = tts;

        if (this.bgmAudio) {
            if (!this.musicEnabled) {
                this.bgmAudio.pause();
            } else if (this.bgmAudio.paused && this.shouldPlayBGM) {
                // Only resume if we are in a state that expects BGM
                this.bgmAudio.play().catch(e => console.log("Audio autoplay prevented:", e));
            }
        }
        
        if (!this.ttsEnabled) {
            this.stopSpeaking();
        }
    }

    private shouldPlayBGM = false;

    public startBGM() {
        this.shouldPlayBGM = true;
        if (this.musicEnabled && this.bgmAudio) {
            this.bgmAudio.play().catch(e => console.log("Audio autoplay prevented (Start):", e));
        }
    }

    public stopBGM() {
        this.shouldPlayBGM = false;
        if (this.bgmAudio) {
            this.bgmAudio.pause();
        }
    }

    public playSFX(key: keyof typeof ASSETS.sfx) {
        if (!this.sfxEnabled) return;

        const audio = new Audio(ASSETS.sfx[key]);
        audio.volume = 0.5; // SFX slightly louder than BGM
        audio.play().catch(() => {});
    }

    // --- TTS METHODS ---

    public speak(text: string) {
        if (!this.ttsEnabled) return;
        
        // Cancel previous speech to avoid overlapping
        this.stopSpeaking();

        // Clean text (remove markdown asterisks for better reading)
        const cleanText = text.replace(/\*\*/g, '');

        const utterance = new SpeechSynthesisUtterance(cleanText);
        if (this.voice) {
            utterance.voice = this.voice;
        }
        
        utterance.rate = 0.9; // Slightly slower for better comprehension
        utterance.pitch = 1;
        utterance.volume = 1;

        this.synth.speak(utterance);
    }

    public stopSpeaking() {
        if (this.synth && this.synth.speaking) {
            this.synth.cancel();
        }
    }

    // --- STT (Speech to Text) METHODS ---

    public startListening(onResult: (text: string) => void, onEnd?: () => void) {
        if (typeof window === 'undefined') return;

        // Browser compatibility check
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            alert("Tu navegador no soporta reconocimiento de voz.");
            if(onEnd) onEnd();
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.lang = 'es-ES';
        this.recognition.continuous = false;
        this.recognition.interimResults = false;

        this.recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            onResult(transcript);
        };

        this.recognition.onerror = (event: any) => {
            console.error("Speech recognition error", event.error);
            if(onEnd) onEnd();
        };

        this.recognition.onend = () => {
            if(onEnd) onEnd();
        };

        try {
            this.recognition.start();
        } catch (e) {
            console.error("Error starting speech recognition", e);
            if(onEnd) onEnd();
        }
    }

    public stopListening() {
        if (this.recognition) {
            this.recognition.stop();
        }
    }
}

export const audioService = new AudioService();