import { Storage, GameSettings } from '../utils/Storage';

export class SoundManager {
  private static instance: SoundManager;
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private settings: GameSettings;
  private isInitialized: boolean = false;
  private musicGain: GainNode | null = null;
  private musicInterval: number | null = null;
  private currentNote: number = 0;

  private constructor() {
    this.settings = Storage.getSettings();
  }

  public static getInstance(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager();
    }
    return SoundManager.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      this.masterGain.gain.value = this.settings.volume;
      this.musicGain = this.audioContext.createGain();
      this.musicGain.connect(this.masterGain);
      this.musicGain.gain.value = 0.3;
      this.isInitialized = true;
      console.log('SoundManager initialized');
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  }

  private createOscillator(frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.3): void {
    if (!this.audioContext || !this.masterGain || !this.settings.sfxEnabled) return;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gainNode.gain.value = volume;
    gainNode.connect(this.masterGain);
    oscillator.connect(gainNode);
    const now = this.audioContext.currentTime;
    oscillator.start(now);
    oscillator.stop(now + duration / 1000);
    gainNode.gain.setValueAtTime(volume, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration / 1000);
  }

  private createSweep(startFreq: number, endFreq: number, duration: number, volume: number = 0.3): void {
    if (!this.audioContext || !this.masterGain || !this.settings.sfxEnabled) return;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    oscillator.type = 'sine';
    gainNode.gain.value = volume;
    gainNode.connect(this.masterGain);
    oscillator.connect(gainNode);
    const now = this.audioContext.currentTime;
    oscillator.frequency.setValueAtTime(startFreq, now);
    oscillator.frequency.exponentialRampToValueAtTime(endFreq, now + duration / 1000);
    oscillator.start(now);
    oscillator.stop(now + duration / 1000);
    gainNode.gain.setValueAtTime(volume, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration / 1000);
  }

  public playMove(): void {
    this.createOscillator(440, 50, 'sine', 0.2);
  }

  public playRotate(): void {
    this.createOscillator(550, 50, 'square', 0.2);
  }

  public playLineClear(): void {
    this.createSweep(440, 880, 200, 0.3);
  }

  public playTetris(): void {
    if (!this.audioContext || !this.masterGain || !this.settings.sfxEnabled) return;
    const chordFrequencies = [523.25, 659.25, 783.99];
    chordFrequencies.forEach((freq, index) => {
      setTimeout(() => {
        this.createOscillator(freq, 100, 'sine', 0.25);
      }, index * 100);
    });
  }

  public playHardDrop(): void {
    this.createOscillator(100, 100, 'square', 0.3);
  }

  public playLevelUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, index) => {
      setTimeout(() => {
        this.createOscillator(freq, 100, 'sine', 0.25);
      }, index * 100);
    });
  }

  public playGameOver(): void {
    this.createSweep(880, 220, 500, 0.3);
  }

  public playMenuClick(): void {
    this.createOscillator(660, 50, 'sine', 0.2);
  }

  public startMusic(): void {
    if (!this.audioContext || !this.musicGain || !this.settings.musicEnabled) return;
    if (this.musicInterval) return;
    const melody = [523.25, 587.33, 659.25, 783.99, 739.99, 659.25, 587.33, 523.25, 493.88, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 440.00];
    const tempo = 120;
    const beatDuration = (60 / tempo) * 1000;
    this.musicInterval = window.setInterval(() => {
      const freq = melody[this.currentNote % melody.length];
      this.playMusicNote(freq, beatDuration);
      this.currentNote++;
    }, beatDuration);
    console.log('Background music started');
  }

  private playMusicNote(frequency: number, duration: number): void {
    if (!this.audioContext || !this.musicGain) return;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    gainNode.gain.value = 0.15;
    gainNode.connect(this.musicGain);
    oscillator.connect(gainNode);
    const now = this.audioContext.currentTime;
    oscillator.start(now);
    oscillator.stop(now + duration / 1000);
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.15, now + 0.01);
    gainNode.gain.setValueAtTime(0.15, now + duration / 1000 - 0.05);
    gainNode.gain.linearRampToValueAtTime(0.01, now + duration / 1000);
  }

  public stopMusic(): void {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
      this.currentNote = 0;
      console.log('Background music stopped');
    }
  }

  public setVolume(volume: number): void {
    if (!this.masterGain) return;
    this.settings.volume = Math.max(0, Math.min(1, volume));
    this.masterGain.gain.value = this.settings.volume;
    Storage.setSettings(this.settings);
  }

  public getVolume(): number {
    return this.settings.volume;
  }

  public toggleMusic(): void {
    this.settings.musicEnabled = !this.settings.musicEnabled;
    Storage.setSettings(this.settings);
    if (this.settings.musicEnabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public toggleSFX(): void {
    this.settings.sfxEnabled = !this.settings.sfxEnabled;
    Storage.setSettings(this.settings);
  }

  public isMusicEnabled(): boolean {
    return this.settings.musicEnabled;
  }

  public isSFXEnabled(): boolean {
    return this.settings.sfxEnabled;
  }

  public dispose(): void {
    this.stopMusic();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.isInitialized = false;
  }
}
