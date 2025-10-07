I need you to implement Sprint 5 from the prd.md file in this workspace. This is the FINAL sprint that will complete the 3D Tetris game.

PROJECT STATUS:
Sprint 1: ✅ COMPLETE - Three.js foundation, scene, board rendering
Sprint 2: ✅ COMPLETE - Tetromino pieces, movement, rotation, collision
Sprint 3: ✅ COMPLETE - Game engine, gravity, scoring, game mechanics
Sprint 4: ✅ COMPLETE - Visual effects, particles, animations, ghost piece

Current game state:
- Fully functional 3D Tetris with all mechanics working
- Complete visual effects system with particles and animations
- Performance optimized with FPS monitoring
- All keyboard controls implemented

SPRINT 5 GOAL:
Complete the game with UI overlays, audio system, mobile support, responsive design, and final polish

IMPLEMENT THE FOLLOWING IN ORDER:

1. STORAGE.TS (src/utils/Storage.ts):
Create localStorage wrapper with error handling:

```

export class Storage {
private static readonly HIGH_SCORE_KEY = 'tetris_3d_high_score';
private static readonly SETTINGS_KEY = 'tetris_3d_settings';
private static readonly VERSION_KEY = 'tetris_3d_version';
private static readonly CURRENT_VERSION = '1.0.0';

// Check if localStorage is available
private static isAvailable(): boolean {
try {
const test = '__storage_test__';
localStorage.setItem(test, test);
localStorage.removeItem(test);
return true;
} catch {
return false;
}
}

// High Score Management
public static getHighScore(): number {
if (!this.isAvailable()) return 0;

    try {
      const score = localStorage.getItem(this.HIGH_SCORE_KEY);
      return score ? parseInt(score, 10) : 0;
    } catch (error) {
      console.error('Error reading high score:', error);
      return 0;
    }
    }

public static setHighScore(score: number): boolean {
if (!this.isAvailable()) return false;

    try {
      localStorage.setItem(this.HIGH_SCORE_KEY, score.toString());
      return true;
    } catch (error) {
      console.error('Error saving high score:', error);
      return false;
    }
    }

// Settings Management
public static getSettings(): GameSettings {
if (!this.isAvailable()) {
return this.getDefaultSettings();
}

    try {
      const settings = localStorage.getItem(this.SETTINGS_KEY);
      return settings ? JSON.parse(settings) : this.getDefaultSettings();
    } catch (error) {
      console.error('Error reading settings:', error);
      return this.getDefaultSettings();
    }
    }

public static setSettings(settings: GameSettings): boolean {
if (!this.isAvailable()) return false;

    try {
      localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error('Error saving settings:', error);
      return false;
    }
    }

private static getDefaultSettings(): GameSettings {
return {
volume: 0.5,
musicEnabled: true,
sfxEnabled: true,
ghostPieceEnabled: true
};
}

// Version Management
public static checkVersion(): boolean {
const storedVersion = localStorage.getItem(this.VERSION_KEY);

    if (storedVersion !== this.CURRENT_VERSION) {
      // Version mismatch - could migrate data here if needed
      localStorage.setItem(this.VERSION_KEY, this.CURRENT_VERSION);
      return false;
    }
    
    return true;
    }

// Clear all data
public static clearAll(): void {
if (!this.isAvailable()) return;

    try {
      localStorage.removeItem(this.HIGH_SCORE_KEY);
      localStorage.removeItem(this.SETTINGS_KEY);
      console.log('All game data cleared');
    } catch (error) {
      console.error('Error clearing data:', error);
    }
    }
}

export interface GameSettings {
volume: number; // 0.0 to 1.0
musicEnabled: boolean;
sfxEnabled: boolean;
ghostPieceEnabled: boolean;
}

```

2. SOUNDMANAGER.TS (src/audio/SoundManager.ts):
Create comprehensive audio system using Web Audio API with oscillator-based sounds:

```

export class SoundManager {
private static instance: SoundManager;
private audioContext: AudioContext | null = null;
private masterGain: GainNode | null = null;
private settings: GameSettings;
private isInitialized: boolean = false;

// Music properties
private musicOscillators: OscillatorNode[] = [];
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

// Initialize audio context (must be called after user interaction)
public async initialize(): Promise<void> {
if (this.isInitialized) return;

    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      this.masterGain.gain.value = this.settings.volume;
    
      // Create music gain node
      this.musicGain = this.audioContext.createGain();
      this.musicGain.connect(this.masterGain);
      this.musicGain.gain.value = 0.3; // Music is quieter than SFX
    
      this.isInitialized = true;
      console.log('SoundManager initialized');
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
    }

// Create oscillator sound effect
private createOscillator(
frequency: number,
duration: number,
type: OscillatorType = 'sine',
volume: number = 0.3
): void {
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
    
    // Fade out to prevent clicks
    gainNode.gain.setValueAtTime(volume, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration / 1000);
    }

// Create frequency sweep
private createSweep(
startFreq: number,
endFreq: number,
duration: number,
volume: number = 0.3
): void {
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

// Game Sound Effects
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
// Victory chord for 4-line clear
if (!this.audioContext || !this.masterGain || !this.settings.sfxEnabled) return;

    const chordFrequencies = [523.25, 659.25, 783.99]; // C-E-G major chord
    const now = this.audioContext.currentTime;
    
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
// Ascending arpeggio
const notes = [523.25, 659.25, 783.99, 1046.50]; // C-E-G-C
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

// Background Music (simple 16-bar loop)
public startMusic(): void {
if (!this.audioContext || !this.musicGain || !this.settings.musicEnabled) return;
if (this.musicInterval) return; // Already playing

    const melody = [
      523.25, 587.33, 659.25, 783.99, // C D E G
      739.99, 659.25, 587.33, 523.25, // F# E D C
      493.88, 523.25, 587.33, 659.25, // B C D E
      587.33, 523.25, 493.88, 440.00  // D C B A
    ];
    
    const tempo = 120; // BPM
    const beatDuration = (60 / tempo) * 1000; // milliseconds per beat
    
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
    
    // Envelope (attack-release)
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

// Volume Control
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

// Cleanup
public dispose(): void {
this.stopMusic();

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    
    this.isInitialized = false;
    }
}

```

3. UIMANAGER.TS (src/ui/UIManager.ts):
Create DOM-based UI overlay system:

```

export class UIManager {
private static instance: UIManager;
private gameEngine: GameEngine;
private container: HTMLElement;
private scoreElement: HTMLElement;
private levelElement: HTMLElement;
private linesElement: HTMLElement;
private highScoreElement: HTMLElement;
private nextPiecesContainer: HTMLElement;
private holdPieceContainer: HTMLElement;
private statusElement: HTMLElement;

private constructor() {
this.container = document.getElementById('ui-overlay')!;
this.createUIElements();
}

public static getInstance(): UIManager {
if (!UIManager.instance) {
UIManager.instance = new UIManager();
}
return UIManager.instance;
}

private createUIElements(): void {
this.container.innerHTML = `
<div class="ui-container">
<!-- Left Panel -->
<div class="left-panel panel">
```          <h1 class="game-title">3D TETRIS</h1>          ```

          <div class="stat-box">
            <label>SCORE</label>
            ```
            <div id="score" class="stat-value">0</div>
            ```
          </div>
    
          <div class="stat-box">
            <label>LEVEL</label>
            ```
            <div id="level" class="stat-value">1</div>
            ```
          </div>
    
          <div class="stat-box">
            <label>LINES</label>
            ```
            <div id="lines" class="stat-value">0</div>
            ```
          </div>
    
          <div class="stat-box highlight">
            <label>HIGH SCORE</label>
            ```
            <div id="high-score" class="stat-value">0</div>
            ```
          </div>
        </div>
    
        <!-- Right Panel -->
        <div class="right-panel panel">
          <div class="preview-box">
            <label>NEXT</label>
            ```
            <div id="next-pieces" class="next-pieces-container"></div>
            ```
          </div>
    
          <div class="preview-box">
            <label>HOLD</label>
            ```
            <div id="hold-piece" class="hold-piece-container"></div>
            ```
          </div>
    
          <div class="controls-hint">
            <h3>CONTROLS</h3>
            <div class="control-item">
              <span class="key">←→</span> Move
            </div>
            <div class="control-item">
              <span class="key">↑</span> Rotate
            </div>
            <div class="control-item">
              <span class="key">↓</span> Soft Drop
            </div>
            <div class="control-item">
              <span class="key">SPACE</span> Hard Drop
            </div>
            <div class="control-item">
              <span class="key">C</span> Hold
            </div>
            <div class="control-item">
              <span class="key">P</span> Pause
            </div>
          </div>
        </div>
    
        <!-- Bottom Bar -->
        <div class="bottom-bar">
          <div class="button-group">
            <button id="pause-btn" class="game-button" title="Pause (P)">
              <svg width="20" height="20" viewBox="0 0 20 20">
                <rect x="5" y="3" width="3" height="14" fill="currentColor"/>
                <rect x="12" y="3" width="3" height="14" fill="currentColor"/>
              </svg>
            </button>
            <button id="restart-btn" class="game-button" title="Restart (R)">
              <svg width="20" height="20" viewBox="0 0 20 20">
                <path d="M10 3 L10 7 L14 5 Z M10 7 A 5 5 0 1 0 15 10" stroke="currentColor" stroke-width="2" fill="none"/>
              </svg>
            </button>
            <button id="sound-btn" class="game-button" title="Toggle Sound">
              <svg width="20" height="20" viewBox="0 0 20 20">
                <path d="M8 6 L4 6 L4 14 L8 14 L13 17 L13 3 Z M15 7 L17 9 M17 7 L15 9" stroke="currentColor" stroke-width="2" fill="none"/>
              </svg>
            </button>
          </div>
          ```
          <div id="status" class="status-indicator">READY</div>
          ```
        </div>
      </div>
    `;
    
    // Get element references
    this.scoreElement = document.getElementById('score')!;
    this.levelElement = document.getElementById('level')!;
    this.linesElement = document.getElementById('lines')!;
    this.highScoreElement = document.getElementById('high-score')!;
    this.nextPiecesContainer = document.getElementById('next-pieces')!;
    this.holdPieceContainer = document.getElementById('hold-piece')!;
    this.statusElement = document.getElementById('status')!;
    
    // Add button event listeners
    document.getElementById('pause-btn')!.addEventListener('click', () => {
      this.gameEngine?.togglePause();
      SoundManager.getInstance().playMenuClick();
    });
    
    document.getElementById('restart-btn')!.addEventListener('click', () => {
      this.gameEngine?.restartGame();
      SoundManager.getInstance().playMenuClick();
    });
    
    document.getElementById('sound-btn')!.addEventListener('click', () => {
      SoundManager.getInstance().toggleMusic();
      this.updateSoundButton();
    });
    }

public setGameEngine(engine: GameEngine): void {
this.gameEngine = engine;
}

public updateScore(score: number): void {
this.scoreElement.textContent = score.toLocaleString();

    // Pulse animation
    this.scoreElement.classList.add('pulse');
    setTimeout(() => this.scoreElement.classList.remove('pulse'), 300);
    }

public updateLevel(level: number): void {
this.levelElement.textContent = level.toString();
}

public updateLines(lines: number): void {
this.linesElement.textContent = lines.toString();
}

public updateHighScore(score: number): void {
this.highScoreElement.textContent = score.toLocaleString();

    // Show "NEW HIGH SCORE!" animation
    if (score > 0) {
      this.highScoreElement.classList.add('new-high-score');
      setTimeout(() => this.highScoreElement.classList.remove('new-high-score'), 2000);
    }
    }

public updateNextPieces(pieces: Piece[]): void {
this.nextPiecesContainer.innerHTML = '';

    pieces.slice(0, 3).forEach((piece, index) => {
      const preview = this.createPiecePreview(piece);
      this.nextPiecesContainer.appendChild(preview);
    });
    }

public updateHoldPiece(piece: Piece | null): void {
this.holdPieceContainer.innerHTML = '';

    if (piece) {
      const preview = this.createPiecePreview(piece);
      this.holdPieceContainer.appendChild(preview);
    } else {
      ```
      this.holdPieceContainer.innerHTML = '<div class="empty-hold">Empty</div>';
      ```
    }
    }

private createPiecePreview(piece: Piece): HTMLElement {
const preview = document.createElement('div');
preview.className = 'piece-preview';

    const shape = piece.getShape();
    const grid = document.createElement('div');
    grid.className = 'preview-grid';
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(4, 1fr)';
    grid.style.gap = '1px';
    
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const cell = document.createElement('div');
        cell.className = 'preview-cell';
        
        if (shape[row] && shape[row][col] === 1) {
          cell.style.backgroundColor = piece.color;
          cell.style.border = `1px solid ${piece.color}`;
          cell.style.boxShadow = `0 0 5px ${piece.color}`;
        } else {
          cell.style.opacity = '0';
        }
        
        grid.appendChild(cell);
      }
    }
    
    preview.appendChild(grid);
    return preview;
    }

public updateStatus(status: string): void {
this.statusElement.textContent = status;

    // Color based on status
    this.statusElement.className = 'status-indicator';
    if (status === 'PLAYING') {
      this.statusElement.classList.add('playing');
    } else if (status === 'PAUSED') {
      this.statusElement.classList.add('paused');
    } else if (status === 'GAME OVER') {
      this.statusElement.classList.add('game-over');
    }
    }

private updateSoundButton(): void {
const btn = document.getElementById('sound-btn')!;
const soundManager = SoundManager.getInstance();

    if (soundManager.isMusicEnabled()) {
      btn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 20 20">
          <path d="M8 6 L4 6 L4 14 L8 14 L13 17 L13 3 Z M15 7 L17 9 M17 7 L15 9" stroke="currentColor" stroke-width="2" fill="none"/>
        </svg>
      `;
    } else {
      btn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 20 20">
          <path d="M8 6 L4 6 L4 14 L8 14 L13 17 L13 3 Z M15 5 L18 15 M18 5 L15 15" stroke="currentColor" stroke-width="2" fill="none"/>
        </svg>
      `;
    }
    }

public show(): void {
this.container.style.display = 'block';
}

public hide(): void {
this.container.style.display = 'none';
}
}

```

4. MENUSCREEN.TS (src/ui/MenuScreen.ts):
Create start menu screen:

```

export class MenuScreen {
private container: HTMLElement;
private onStart: () => void;

constructor(onStart: () => void) {
this.onStart = onStart;
this.container = document.getElementById('menu-screen')!;
this.createMenu();
}

private createMenu(): void {
const highScore = Storage.getHighScore();

    this.container.innerHTML = `
      <div class="menu-container">
        ```
        <h1 class="menu-title">3D TETRIS</h1>
        ```
        
        <div class="menu-high-score">
          <span>HIGH SCORE</span>
          ```
          <span class="score-value">${highScore.toLocaleString()}</span>
          ```
        </div>
    
        ```
        <button id="start-btn" class="menu-button start-button">START GAME</button>
        ```
    
        <details class="controls-details">
          <summary>Controls</summary>
          <div class="controls-list">
            <div><strong>←→</strong> Move Left/Right</div>
            <div><strong>↑ or X</strong> Rotate Clockwise</div>
            ```
            <div><strong>Z</strong> Rotate Counter-Clockwise</div>
            ```
            <div><strong>↓</strong> Soft Drop</div>
            <div><strong>SPACE</strong> Hard Drop</div>
            <div><strong>C</strong> Hold Piece</div>
            <div><strong>P or ESC</strong> Pause</div>
            <div><strong>R</strong> Restart (when game over)</div>
          </div>
        </details>
    
        <div class="menu-footer">
          <p>Made with Three.js + TypeScript</p>
          ```
          <p class="hint">Press ENTER or click START to begin</p>
          ```
        </div>
      </div>
    `;
    
    // Event listeners
    document.getElementById('start-btn')!.addEventListener('click', () => {
      this.hide();
      this.onStart();
    });
    
    // Keyboard shortcut
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        this.hide();
        this.onStart();
        document.removeEventListener('keydown', handleKeyPress);
      }
    };
    document.addEventListener('keydown', handleKeyPress);
    }

public show(): void {
this.container.style.display = 'flex';
}

public hide(): void {
this.container.style.display = 'none';
}
}

```

5. GAMEOVERSCREEN.TS (src/ui/GameOverScreen.ts):
Create game over screen:

```

export class GameOverScreen {
private container: HTMLElement;
private onRestart: () => void;
private onMenu: () => void;

constructor(onRestart: () => void, onMenu: () => void) {
this.onRestart = onRestart;
this.onMenu = onMenu;
this.container = document.getElementById('gameover-screen')!;
}

public show(score: number, level: number, lines: number, isHighScore: boolean): void {
const highScore = Storage.getHighScore();

    this.container.innerHTML = `
      <div class="gameover-container">
        ```
        <h1 class="gameover-title">GAME OVER</h1>
        ```
        
        ```
        ${isHighScore ? '<div class="high-score-badge">🏆 NEW HIGH SCORE!</div>' : ''}
        ```
    
        <div class="final-stats">
          <div class="stat-row">
            <span>FINAL SCORE</span>
            ```
            <span class="stat-big">${score.toLocaleString()}</span>
            ```
          </div>
          <div class="stat-row">
            <span>LEVEL REACHED</span>
            <span>${level}</span>
          </div>
          <div class="stat-row">
            <span>LINES CLEARED</span>
            <span>${lines}</span>
          </div>
          <div class="stat-row">
            <span>HIGH SCORE</span>
            <span>${highScore.toLocaleString()}</span>
          </div>
        </div>
    
        <div class="button-group-vertical">
          ```
          <button id="restart-game-btn" class="menu-button">RESTART</button>
          ```
          ```
          <button id="main-menu-btn" class="menu-button secondary">MAIN MENU</button>
          ```
        </div>
    
        ```
        <p class="hint">Press R to restart or ESC for menu</p>
        ```
      </div>
    `;
    
    this.container.style.display = 'flex';
    
    // Event listeners
    document.getElementById('restart-game-btn')!.addEventListener('click', () => {
      this.hide();
      this.onRestart();
    });
    
    document.getElementById('main-menu-btn')!.addEventListener('click', () => {
      this.hide();
      this.onMenu();
    });
    
    // Keyboard shortcuts
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        this.hide();
        this.onRestart();
        document.removeEventListener('keydown', handleKeyPress);
      } else if (e.key === 'Escape') {
        this.hide();
        this.onMenu();
        document.removeEventListener('keydown', handleKeyPress);
      }
    };
    document.addEventListener('keydown', handleKeyPress);
    }

public hide(): void {
this.container.style.display = 'none';
}
}

```

6. TOUCHCONTROLLER.TS (src/input/TouchController.ts):
Implement mobile touch controls:

```

export class TouchController {
private gameEngine: GameEngine;
private controlsContainer: HTMLElement;
private isEnabled: boolean = false;

// Touch state
private touchStartX: number = 0;
private touchStartY: number = 0;
private touchStartTime: number = 0;
private isSwiping: boolean = false;

// Swipe thresholds
private readonly SWIPE_THRESHOLD = 50; // pixels
private readonly TAP_DURATION = 200; // ms
private readonly LONG_PRESS_DURATION = 500; // ms

constructor(gameEngine: GameEngine) {
this.gameEngine = gameEngine;
this.createTouchControls();
this.detectMobile();
}

private detectMobile(): void {
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
const isSmallScreen = window.innerWidth < 768;

    if (isMobile || isSmallScreen) {
      this.enable();
    }
    }

private createTouchControls(): void {
const container = document.createElement('div');
container.id = 'touch-controls';
container.className = 'touch-controls';
container.innerHTML = `      <div class="touch-dpad">         ```         <button class="touch-btn touch-left" data-action="left">◄</button>         ```         ```         <button class="touch-btn touch-down" data-action="down">▼</button>         ```         ```         <button class="touch-btn touch-right" data-action="right">►</button>         ```       </div>       <div class="touch-actions">         ```         <button class="touch-btn touch-rotate" data-action="rotate">⟳</button>         ```         ```         <button class="touch-btn touch-drop" data-action="drop">▼▼</button>         ```       </div>    `;

    document.body.appendChild(container);
    this.controlsContainer = container;
    
    // Add button listeners
    container.querySelectorAll('.touch-btn').forEach(btn => {
      btn.addEventListener('touchstart', this.handleButtonTouch.bind(this));
    });
    
    // Add swipe listeners to game area
    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
      canvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
      canvas.addEventListener('touchend', this.handleTouchEnd.bind(this));
    }
    }

private handleButtonTouch(e: Event): void {
e.preventDefault();
const button = e.target as HTMLElement;
const action = button.dataset.action;

    switch (action) {
      case 'left':
        this.gameEngine.movePieceLeft();
        SoundManager.getInstance().playMove();
        break;
      case 'right':
        this.gameEngine.movePieceRight();
        SoundManager.getInstance().playMove();
        break;
      case 'down':
        this.gameEngine.softDrop();
        break;
      case 'rotate':
        this.gameEngine.rotatePieceClockwise();
        SoundManager.getInstance().playRotate();
        break;
      case 'drop':
        this.gameEngine.hardDrop();
        SoundManager.getInstance().playHardDrop();
        break;
    }
    
    // Visual feedback
    button.classList.add('active');
    setTimeout(() => button.classList.remove('active'), 100);
    }

private handleTouchStart(e: TouchEvent): void {
if (e.touches.length === 2) {
// Two-finger touch
e.preventDefault();
this.gameEngine.rotatePieceCounterClockwise();
SoundManager.getInstance().playRotate();
return;
}

    const touch = e.touches;
    this.touchStartX = touch.clientX;
    this.touchStartY = touch.clientY;
    this.touchStartTime = Date.now();
    this.isSwiping = false;
    }

private handleTouchMove(e: TouchEvent): void {
if (e.touches.length !== 1) return;

    const touch = e.touches;
    const deltaX = touch.clientX - this.touchStartX;
    const deltaY = touch.clientY - this.touchStartY;
    
    if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
      this.isSwiping = true;
    }
    }

private handleTouchEnd(e: TouchEvent): void {
if (e.changedTouches.length !== 1) return;

    const touch = e.changedTouches;
    const deltaX = touch.clientX - this.touchStartX;
    const deltaY = touch.clientY - this.touchStartY;
    const duration = Date.now() - this.touchStartTime;
    
    // Long press = hard drop
    if (duration >= this.LONG_PRESS_DURATION && !this.isSwiping) {
      this.gameEngine.hardDrop();
      SoundManager.getInstance().playHardDrop();
      return;
    }
    
    // Tap = rotate
    if (duration < this.TAP_DURATION && !this.isSwiping) {
      this.gameEngine.rotatePieceClockwise();
      SoundManager.getInstance().playRotate();
      return;
    }
    
    // Swipe detection
    if (this.isSwiping) {
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Horizontal swipe
        if (Math.abs(deltaX) >= this.SWIPE_THRESHOLD) {
          if (deltaX > 0) {
            this.gameEngine.movePieceRight();
          } else {
            this.gameEngine.movePieceLeft();
          }
          SoundManager.getInstance().playMove();
        }
      } else {
        // Vertical swipe
        if (Math.abs(deltaY) >= this.SWIPE_THRESHOLD && deltaY > 0) {
          this.gameEngine.softDrop();
        }
      }
    }
    }

public enable(): void {
if (this.isEnabled) return;
this.controlsContainer.style.display = 'flex';
this.isEnabled = true;
}

public disable(): void {
if (!this.isEnabled) return;
this.controlsContainer.style.display = 'none';
this.isEnabled = false;
}

public dispose(): void {
this.disable();
this.controlsContainer.remove();
}
}

```

7. UPDATE MAIN.CSS (src/styles/main.css):
Create complete responsive styling:

```

/* CSS for Sprint 5 - COMPLETE UI STYLING */

/* Import Google Fonts */
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900\&family=Rajdhani:wght@300;400;600;700\&display=swap');

/* CSS Reset and Base Styles */

* {
margin: 0;
padding: 0;
box-sizing: border-box;
}

:root {
--primary-bg: \#0A0E27;
--secondary-bg: \#1A1F3A;
--accent-primary: \#00D9FF;
--accent-secondary: \#FF006E;
--success: \#39FF14;
--warning: \#FFD60A;
--text-primary: \#FFFFFF;
--text-secondary: \#B8C5D6;
}

body {
margin: 0;
padding: 0;
overflow: hidden;
font-family: 'Rajdhani', system-ui, sans-serif;
background-color: var(--primary-bg);
color: var(--text-primary);
}

canvas {
position: fixed;
top: 0;
left: 0;
width: 100vw;
height: 100vh;
z-index: 0;
}

/* UI Overlay */
\#ui-overlay {
position: fixed;
top: 0;
left: 0;
width: 100%;
height: 100%;
pointer-events: none;
z-index: 10;
}

.ui-container {
display: grid;
grid-template-columns: 250px 1fr 250px;
grid-template-rows: 1fr auto;
gap: 20px;
padding: 20px;
height: 100vh;
pointer-events: none;
}

.ui-container > * {
pointer-events: auto;
}

.panel {
background: rgba(26, 31, 58, 0.9);
border: 2px solid var(--accent-primary);
border-radius: 10px;
padding: 20px;
backdrop-filter: blur(10px);
box-shadow: 0 0 20px rgba(0, 217, 255, 0.3);
}

/* Left Panel */
.left-panel {
grid-column: 1;
grid-row: 1;
display: flex;
flex-direction: column;
gap: 20px;
}

.game-title {
font-family: 'Orbitron', sans-serif;
font-size: 32px;
font-weight: 900;
text-align: center;
color: var(--accent-primary);
text-shadow: 0 0 20px var(--accent-primary);
animation: neonPulse 2s ease-in-out infinite;
}

@keyframes neonPulse {
0%, 100% { text-shadow: 0 0 20px var(--accent-primary); }
50% { text-shadow: 0 0 30px var(--accent-primary), 0 0 40px var(--accent-primary); }
}

.stat-box {
display: flex;
flex-direction: column;
gap: 5px;
}

.stat-box label {
font-size: 14px;
color: var(--text-secondary);
text-transform: uppercase;
letter-spacing: 2px;
}

.stat-value {
font-family: 'Orbitron', sans-serif;
font-size: 28px;
font-weight: 700;
color: var(--text-primary);
}

.stat-box.highlight .stat-value {
color: var(--success);
}

.pulse {
animation: pulseAnim 0.3s ease-out;
}

@keyframes pulseAnim {
0%, 100% { transform: scale(1); }
50% { transform: scale(1.1); }
}

.new-high-score {
animation: highScoreFlash 0.5s ease-in-out 4;
}

@keyframes highScoreFlash {
0%, 100% { color: var(--success); }
50% { color: var(--warning); }
}

/* Right Panel */
.right-panel {
grid-column: 3;
grid-row: 1;
display: flex;
flex-direction: column;
gap: 20px;
}

.preview-box {
display: flex;
flex-direction: column;
gap: 10px;
}

.preview-box label {
font-size: 14px;
color: var(--text-secondary);
text-transform: uppercase;
letter-spacing: 2px;
}

.next-pieces-container,
.hold-piece-container {
display: flex;
flex-direction: column;
gap: 10px;
min-height: 60px;
}

.piece-preview {
padding: 10px;
background: rgba(0, 0, 0, 0.3);
border-radius: 5px;
}

.preview-grid {
width: 100%;
aspect-ratio: 1;
}

.preview-cell {
width: 100%;
height: 100%;
border-radius: 2px;
transition: all 0.2s;
}

.empty-hold {
color: var(--text-secondary);
text-align: center;
padding: 20px;
font-style: italic;
}

.controls-hint {
margin-top: auto;
}

.controls-hint h3 {
font-size: 14px;
color: var(--text-secondary);
margin-bottom: 10px;
text-transform: uppercase;
letter-spacing: 2px;
}

.control-item {
display: flex;
align-items: center;
gap: 10px;
margin: 5px 0;
font-size: 14px;
}

.key {
background: rgba(0, 217, 255, 0.2);
border: 1px solid var(--accent-primary);
border-radius: 3px;
padding: 2px 8px;
font-family: 'Orbitron', monospace;
font-size: 12px;
min-width: 50px;
text-align: center;
}

/* Bottom Bar */
.bottom-bar {
grid-column: 1 / -1;
grid-row: 2;
display: flex;
justify-content: space-between;
align-items: center;
background: rgba(26, 31, 58, 0.9);
border: 2px solid var(--accent-primary);
border-radius: 10px;
padding: 15px 30px;
backdrop-filter: blur(10px);
}

.button-group {
display: flex;
gap: 10px;
}

.game-button {
background: rgba(0, 217, 255, 0.1);
border: 2px solid var(--accent-primary);
border-radius: 5px;
padding: 10px 15px;
color: var(--accent-primary);
cursor: pointer;
transition: all 0.3s;
font-size: 16px;
}

.game-button:hover {
background: rgba(0, 217, 255, 0.3);
box-shadow: 0 0 15px var(--accent-primary);
transform: scale(1.05);
}

.game-button:active {
transform: scale(0.95);
}

.status-indicator {
font-family: 'Orbitron', sans-serif;
font-size: 18px;
font-weight: 700;
padding: 8px 20px;
border-radius: 20px;
text-transform: uppercase;
letter-spacing: 2px;
}

.status-indicator.playing {
background: rgba(57, 255, 20, 0.2);
border: 2px solid var(--success);
color: var(--success);
}

.status-indicator.paused {
background: rgba(255, 214, 10, 0.2);
border: 2px solid var(--warning);
color: var(--warning);
}

.status-indicator.game-over {
background: rgba(255, 0, 110, 0.2);
border: 2px solid var(--accent-secondary);
color: var(--accent-secondary);
}

/* Menu Screen */
\#menu-screen {
position: fixed;
top: 0;
left: 0;
width: 100%;
height: 100%;
background: rgba(10, 14, 39, 0.95);
display: flex;
justify-content: center;
align-items: center;
z-index: 100;
backdrop-filter: blur(10px);
}

.menu-container {
text-align: center;
max-width: 500px;
padding: 40px;
background: rgba(26, 31, 58, 0.9);
border: 3px solid var(--accent-primary);
border-radius: 20px;
box-shadow: 0 0 40px rgba(0, 217, 255, 0.5);
}

.menu-title {
font-family: 'Orbitron', sans-serif;
font-size: 64px;
font-weight: 900;
color: var(--accent-primary);
text-shadow: 0 0 30px var(--accent-primary);
margin-bottom: 30px;
animation: neonPulse 2s ease-in-out infinite;
}

.menu-high-score {
display: flex;
justify-content: space-between;
padding: 15px;
background: rgba(0, 0, 0, 0.3);
border-radius: 10px;
margin-bottom: 30px;
font-size: 18px;
}

.score-value {
font-family: 'Orbitron', sans-serif;
font-weight: 700;
color: var(--success);
}

.menu-button {
width: 100%;
padding: 15px 30px;
font-family: 'Orbitron', sans-serif;
font-size: 20px;
font-weight: 700;
text-transform: uppercase;
letter-spacing: 2px;
background: var(--accent-primary);
color: var(--primary-bg);
border: none;
border-radius: 10px;
cursor: pointer;
transition: all 0.3s;
margin: 10px 0;
}

.menu-button:hover {
background: var(--accent-secondary);
box-shadow: 0 0 30px var(--accent-secondary);
transform: scale(1.05);
}

.menu-button:active {
transform: scale(0.95);
}

.menu-button.secondary {
background: rgba(0, 217, 255, 0.2);
border: 2px solid var(--accent-primary);
color: var(--accent-primary);
}

.controls-details {
margin: 30px 0;
text-align: left;
}

.controls-details summary {
cursor: pointer;
padding: 10px;
background: rgba(0, 0, 0, 0.3);
border-radius: 5px;
user-select: none;
}

.controls-details summary:hover {
background: rgba(0, 217, 255, 0.1);
}

.controls-list {
padding: 20px;
background: rgba(0, 0, 0, 0.2);
border-radius: 5px;
margin-top: 10px;
}

.controls-list div {
padding: 5px 0;
font-size: 16px;
}

.menu-footer {
margin-top: 30px;
color: var(--text-secondary);
font-size: 14px;
}

.hint {
margin-top: 10px;
font-style: italic;
opacity: 0.7;
animation: hintFade 2s ease-in-out infinite;
}

@keyframes hintFade {
0%, 100% { opacity: 0.7; }
50% { opacity: 0.3; }
}

/* Game Over Screen */
\#gameover-screen {
position: fixed;
top: 0;
left: 0;
width: 100%;
height: 100%;
background: rgba(10, 14, 39, 0.95);
display: none;
justify-content: center;
align-items: center;
z-index: 100;
backdrop-filter: blur(10px);
animation: slideUp 0.4s ease-out;
}

@keyframes slideUp {
from {
opacity: 0;
transform: translateY(50px);
}
to {
opacity: 1;
transform: translateY(0);
}
}

.gameover-container {
text-align: center;
max-width: 500px;
padding: 40px;
background: rgba(26, 31, 58, 0.9);
border: 3px solid var(--accent-secondary);
border-radius: 20px;
box-shadow: 0 0 40px rgba(255, 0, 110, 0.5);
}

.gameover-title {
font-family: 'Orbitron', sans-serif;
font-size: 48px;
font-weight: 900;
color: var(--accent-secondary);
text-shadow: 0 0 20px var(--accent-secondary);
margin-bottom: 20px;
}

.high-score-badge {
font-size: 24px;
color: var(--warning);
text-shadow: 0 0 15px var(--warning);
margin-bottom: 20px;
animation: badgePulse 1s ease-in-out infinite;
}

@keyframes badgePulse {
0%, 100% { transform: scale(1); }
50% { transform: scale(1.1); }
}

.final-stats {
background: rgba(0, 0, 0, 0.3);
border-radius: 10px;
padding: 20px;
margin: 20px 0;
}

.stat-row {
display: flex;
justify-content: space-between;
padding: 10px 0;
border-bottom: 1px solid rgba(255, 255, 255, 0.1);
font-size: 16px;
}

.stat-row:last-child {
border-bottom: none;
}

.stat-big {
font-family: 'Orbitron', sans-serif;
font-size: 32px;
font-weight: 700;
color: var(--accent-primary);
}

.button-group-vertical {
display: flex;
flex-direction: column;
gap: 10px;
margin: 20px 0;
}

/* Touch Controls (Mobile) */
.touch-controls {
display: none;
position: fixed;
bottom: 20px;
left: 0;
right: 0;
justify-content: space-between;
padding: 0 20px;
z-index: 50;
pointer-events: none;
}

.touch-dpad,
.touch-actions {
display: flex;
gap: 10px;
pointer-events: auto;
}

.touch-btn {
width: 60px;
height: 60px;
background: rgba(0, 217, 255, 0.3);
border: 2px solid var(--accent-primary);
border-radius: 10px;
color: var(--accent-primary);
font-size: 24px;
display: flex;
align-items: center;
justify-content: center;
cursor: pointer;
transition: all 0.1s;
user-select: none;
}

.touch-btn:active,
.touch-btn.active {
background: rgba(0, 217, 255, 0.6);
transform: scale(0.9);
}

/* Responsive Design */
@media (max-width: 1024px) {
.ui-container {
grid-template-columns: 200px 1fr 200px;
}

.panel {
padding: 15px;
}

.game-title {
font-size: 24px;
}

.stat-value {
font-size: 22px;
}
}

@media (max-width: 768px) {
.ui-container {
grid-template-columns: 1fr;
grid-template-rows: auto 1fr auto;
gap: 10px;
}

.left-panel {
grid-column: 1;
grid-row: 1;
flex-direction: row;
justify-content: space-around;
padding: 10px;
}

.game-title {
display: none;
}

.stat-box {
text-align: center;
}

.right-panel {
display: none;
}

.bottom-bar {
grid-row: 3;
padding: 10px;
}

.controls-hint {
display: none;
}

.touch-controls {
display: flex;
}

.menu-title {
font-size: 48px;
}

.menu-container,
.gameover-container {
max-width: 90%;
padding: 20px;
}
}

/* Portrait orientation hint */
@media (max-width: 768px) and (orientation: portrait) {
body::before {
content: "↻ Rotate for better experience";
position: fixed;
top: 10px;
left: 50%;
transform: translateX(-50%);
background: rgba(255, 214, 10, 0.9);
color: var(--primary-bg);
padding: 10px 20px;
border-radius: 20px;
font-size: 14px;
font-weight: 700;
z-index: 200;
animation: hintFade 2s ease-in-out infinite;
}
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce) {

* {
animation-duration: 0.01ms !important;
animation-iteration-count: 1 !important;
transition-duration: 0.01ms !important;
}
}

```

8. UPDATE INDEX.HTML:
Add HTML structure for UI elements:

```

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="description" content="Play 3D Tetris - A modern take on the classic puzzle game built with Three.js" />
  <meta name="theme-color" content="#0A0E27" />
  
  <!-- Open Graph -->
  <meta property="og:title" content="3D Tetris Game" />
  <meta property="og:description" content="Play 3D Tetris in your browser - Modern graphics, smooth gameplay" />
  <meta property="og:type" content="website" />
  
  ```
  <title>3D Tetris - Modern Web Game</title>
  ```
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
</head>
<body>
  <!-- Canvas (Three.js) -->
  ```
  <div id="game-canvas"></div>
  ```
  
  <!-- UI Overlay -->
  ```
  <div id="ui-overlay"></div>
  ```
  
  <!-- Menu Screen -->
  ```
  <div id="menu-screen"></div>
  ```
  
  <!-- Game Over Screen -->
  ```
  <div id="gameover-screen"></div>
  ```
  
  <!-- Loading Screen -->
  <div id="loading-screen" style="
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: #0A0E27;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
    color: #00D9FF;
    font-family: 'Orbitron', sans-serif;
    font-size: 24px;
  ">
    Loading...
  </div>
  
  <script type="module" src="/src/main.ts"></script>
</body>
</html>
```

9. UPDATE MAIN.TS (FINAL INTEGRATION):
Integrate all Sprint 5 components:

```

import { SceneManager } from './rendering/SceneManager';
import { BoardRenderer } from './rendering/BoardRenderer';
import { GameEngine } from './game/GameEngine';
import { KeyboardController } from './input/KeyboardController';
import { TouchController } from './input/TouchController';
import { TetrominoRenderer } from './rendering/TetrominoRenderer';
import { EffectsManager } from './rendering/EffectsManager';
import { AnimationManager } from './rendering/AnimationManager';
import { SoundManager } from './audio/SoundManager';
import { UIManager } from './ui/UIManager';
import { MenuScreen } from './ui/MenuScreen';
import { GameOverScreen } from './ui/GameOverScreen';
import { Storage } from './utils/Storage';
import './styles/main.css';

// Initialize all managers
const sceneManager = SceneManager.getInstance();
const scene = sceneManager.getScene();
const boardRenderer = new BoardRenderer();
const tetrominoRenderer = new TetrominoRenderer();
const effectsManager = EffectsManager.getInstance();
const animationManager = new AnimationManager();
const soundManager = SoundManager.getInstance();
const uiManager = UIManager.getInstance();

// Add board to scene
const boardMesh = boardRenderer.createBoard();
scene.add(boardMesh);

// Initialize game engine
const gameEngine = GameEngine.getInstance();
gameEngine.setManagers(effectsManager, animationManager, soundManager, scene);
uiManager.setGameEngine(gameEngine);

// Initialize controls
const keyboardController = new KeyboardController(gameEngine);
const touchController = new TouchController(gameEngine);

// Track rendered objects
let currentPieceGroup: THREE.Group | null = null;
let ghostPieceGroup: THREE.Group | null = null;

// Check storage version
Storage.checkVersion();

// Load high score
const highScore = Storage.getHighScore();
uiManager.updateHighScore(highScore);

// Menu and Game Over screens
const menuScreen = new MenuScreen(() => {
// Initialize audio on user interaction
soundManager.initialize().then(() => {
if (soundManager.isMusicEnabled()) {
soundManager.startMusic();
}
});

gameEngine.startGame();
uiManager.show();
keyboardController.enable();
soundManager.playMenuClick();
});

const gameOverScreen = new GameOverScreen(
() => {
// Restart
gameEngine.restartGame();
soundManager.playMenuClick();
},
() => {
// Main menu
menuScreen.show();
uiManager.hide();
soundManager.stopMusic();
}
);

// Game state change handler
gameEngine.onStateChange((state, data) => {
switch (state) {
case 'PLAYING':
uiManager.updateStatus('PLAYING');
sceneManager.setGameState('PLAYING');
break;
case 'PAUSED':
uiManager.updateStatus('PAUSED');
sceneManager.setGameState('PAUSED');
break;
case 'GAME_OVER':
uiManager.updateStatus('GAME OVER');
sceneManager.setGameState('GAME_OVER');
gameOverScreen.show(
data.score,
data.level,
data.lines,
data.isHighScore
);
soundManager.playGameOver();
soundManager.stopMusic();
break;
}
});

// Game events handler
gameEngine.onGameEvent((event, data) => {
switch (event) {
case 'score':
uiManager.updateScore(data.score);
break;
case 'level':
uiManager.updateLevel(data.level);
soundManager.playLevelUp();
break;
case 'lines':
uiManager.updateLines(data.lines);
break;
case 'highScore':
uiManager.updateHighScore(data.highScore);
break;
case 'nextPieces':
uiManager.updateNextPieces(data.pieces);
break;
case 'holdPiece':
uiManager.updateHoldPiece(data.piece);
break;
case 'lineClear':
if (data.count === 4) {
soundManager.playTetris();
} else {
soundManager.playLineClear();
}
break;
case 'move':
soundManager.playMove();
break;
case 'rotate':
soundManager.playRotate();
break;
case 'hardDrop':
soundManager.playHardDrop();
break;
}
});

// FPS monitoring
let frameCount = 0;
let lastFPSCheck = Date.now();

// Main render loop
function animate(currentTime: number): void {
requestAnimationFrame(animate);

// Update game logic
gameEngine.update(currentTime);

// Update animation system
animationManager.update();

// Update particle effects
effectsManager.update(scene);

// Render current piece
if (gameEngine.currentPiece \&\& gameEngine.currentState === 'PLAYING') {
// Remove old rendering
if (currentPieceGroup) {
scene.remove(currentPieceGroup);
tetrominoRenderer.disposePiece(currentPieceGroup, scene);
}

    // Render new piece
    currentPieceGroup = tetrominoRenderer.renderPiece(gameEngine.currentPiece);
    scene.add(currentPieceGroup);
    
    // Render ghost piece (if enabled)
    const settings = Storage.getSettings();
    if (settings.ghostPieceEnabled) {
      if (ghostPieceGroup) {
        scene.remove(ghostPieceGroup);
        tetrominoRenderer.disposePiece(ghostPieceGroup, scene);
      }
      
      ghostPieceGroup = tetrominoRenderer.renderGhostPiece(
        gameEngine.currentPiece,
        gameEngine.board,
        scene
      );
      scene.add(ghostPieceGroup);
    }
    }

// Render scene
sceneManager.render();

// FPS monitoring
frameCount++;
if (Date.now() - lastFPSCheck >= 1000) {
const fps = frameCount;
frameCount = 0;
lastFPSCheck = Date.now();

    if (fps < 30) {
      effectsManager.reduceQuality();
    }
    
    console.log(`FPS: ${fps}`);
    }
}

// Remove loading screen and show menu
window.addEventListener('load', () => {
const loadingScreen = document.getElementById('loading-screen');
if (loadingScreen) {
setTimeout(() => {
loadingScreen.style.opacity = '0';
loadingScreen.style.transition = 'opacity 0.5s';
setTimeout(() => loadingScreen.remove(), 500);
}, 500);
}

menuScreen.show();
});

// Start animation loop
animate(0);

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
keyboardController.disable();
touchController.dispose();
effectsManager.dispose();
animationManager.dispose();
soundManager.dispose();
sceneManager.dispose();
});

// Prevent context menu on canvas (for mobile)
document.addEventListener('contextmenu', (e) => {
if (e.target === document.querySelector('canvas')) {
e.preventDefault();
}
});

console.log('🎮 3D Tetris Game Loaded!');
console.log('Version: 1.0.0');
console.log('Built with Three.js + TypeScript');

```

10. BUILD CONFIGURATION (Update vite.config.ts):
Optimize for production:

```

import { defineConfig } from 'vite';

export default defineConfig({
build: {
target: 'es2020',
minify: 'terser',
terserOptions: {
compress: {
drop_console: false, // Keep console.log for debugging
drop_debugger: true,
},
},
rollupOptions: {
output: {
manualChunks: {
'three': ['three'],
},
},
},
chunkSizeWarningLimit: 1000,
},
server: {
port: 3000,
open: true,
},
});

```

11. CREATE README.MD:
Documentation for the project:

```


# 3D Tetris Game

A modern, browser-based 3D Tetris game built with Three.js and TypeScript.

## Features

- **Full 3D Graphics** - Rendered with Three.js and WebGL
- **Classic Gameplay** - Standard Tetris mechanics with SRS rotation
- **Visual Effects** - Particle systems, animations, and camera effects
- **Audio System** - Synthesized sound effects and background music
- **Responsive Design** - Works on desktop and mobile devices
- **Touch Controls** - Swipe and tap controls for mobile
- **High Score Tracking** - Persistent high score using localStorage


## Controls

### Desktop (Keyboard)

- **←→** Move left/right
- **↑ or X** Rotate clockwise
- **Z** Rotate counter-clockwise
- **↓** Soft drop
- **SPACE** Hard drop
- **C** Hold piece
- **P or ESC** Pause
- **R** Restart (when game over)


### Mobile (Touch)

- **Swipe Left/Right** Move piece
- **Swipe Down** Soft drop
- **Tap** Rotate clockwise
- **Two-Finger Tap** Rotate counter-clockwise
- **Long Press** Hard drop


## Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```


## Tech Stack

- **TypeScript** - Type-safe development
- **Three.js** - 3D graphics rendering
- **Vite** - Fast build tool and dev server
- **Web Audio API** - Synthesized audio


## Project Structure

```
src/
├── game/          # Game logic (engine, board, pieces, scoring)
├── rendering/     # Three.js rendering (scene, effects, animations)
├── input/         # Input handlers (keyboard, touch)
├── ui/            # DOM-based UI (menus, overlays)
├── audio/         # Audio system (sounds, music)
├── utils/         # Utilities (storage, constants)
└── styles/        # CSS styling
```


## Browser Support

- Chrome 100+
- Firefox 100+
- Safari 15+
- Edge 100+


## Performance

- Target: 60 FPS on modern hardware
- Minimum: 30 FPS with automatic quality reduction
- Bundle size: ~525KB (132KB gzipped)


## License

MIT License - Feel free to use and modify!

## Credits

Built with ❤️ using Three.js and TypeScript

```

TECHNICAL REQUIREMENTS:
- TypeScript strict mode with proper typing
- Web Audio API must be initialized after user interaction (browser requirement)
- Use CSS Grid for responsive layout
- localStorage with error handling and quota exceeded checks
- Touch events with preventDefault() to avoid scroll on mobile
- Proper cleanup and disposal of all resources
- Cross-browser compatibility testing
- Accessibility: keyboard navigation, ARIA labels, reduced motion support

AUDIO IMPLEMENTATION NOTES:
- All sounds synthesized with oscillators (no external audio files)
- Background music: 16-bar melody loop at 120 BPM
- Sound effects: short bursts (50-500ms) to avoid overlap
- Volume control affects all audio through master gain node
- Music and SFX can be toggled independently

RESPONSIVE BREAKPOINTS:
- Desktop: > 1024px (three-panel layout)
- Tablet: 768px - 1024px (compact panels)
- Mobile: < 768px (stacked vertical, touch controls)

TESTING CHECKLIST:
✓ Desktop keyboard controls work perfectly
✓ Mobile touch controls responsive
✓ Audio plays after user interaction
✓ High score persists across sessions
✓ Game state saves/loads correctly
✓ All UI elements visible and functional
✓ Responsive on all breakpoints
✓ No console errors in production
✓ Memory usage stable over time
✓ FPS stable during extended play
✓ Touch controls don't trigger browser gestures
✓ Landscape orientation recommended on mobile

FINAL ACCEPTANCE CRITERIA:
✓ Complete UI overlay with score, level, lines, high score
✓ Menu screen with controls and high score display
✓ Game over screen with stats and restart option
✓ All sound effects play correctly
✓ Background music loops seamlessly
✓ Mobile touch controls fully functional
✓ Responsive design works on all screen sizes
✓ High score persists using localStorage
✓ Settings persist (volume, music, SFX)
✓ No memory leaks over extended gameplay
✓ All buttons and UI elements functional
✓ Keyboard shortcuts work everywhere
✓ Touch gestures feel natural and responsive
✓ Game is fully playable from start to finish
✓ Professional look and feel
✓ No bugs or glitches

OUTPUT REQUIREMENTS:
- Implement ALL Sprint 5 features completely
- Game should be 100% feature-complete and playable
- Professional quality UI and audio
- Ready for production deployment
- All documentation complete

This is the FINAL sprint - the game must be fully complete, polished, and ready to play!