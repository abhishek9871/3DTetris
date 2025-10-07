import { GameEngine } from '../game/GameEngine';

export class KeyboardController {
  private gameEngine: GameEngine;
  private pressedKeys: Set<string>;
  private keyRepeatTimers: Map<string, number>;
  private enabled: boolean;
  private readonly INITIAL_DELAY = 170;
  private readonly REPEAT_RATE = 50;

  constructor(gameEngine: GameEngine) {
    this.gameEngine = gameEngine;
    this.pressedKeys = new Set();
    this.keyRepeatTimers = new Map();
    this.enabled = false;
    
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
  }

  handleKeyDown(event: KeyboardEvent): void {
    if (!this.enabled) return;

    const code = event.code;
    const key = event.key;
    
    // Prevent default for game keys
    if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space', 'KeyZ', 'KeyX', 'KeyC', 'KeyP', 'Escape', 'KeyR'].includes(code)) {
      event.preventDefault();
    }

    // Ignore if key is already pressed (for repeat prevention)
    if (this.pressedKeys.has(code)) return;
    
    this.pressedKeys.add(code);
    this.executeKeyAction(code, key);

    // Setup key repeat for movement keys
    if (['ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(code)) {
      const timer = window.setTimeout(() => {
        const repeatInterval = window.setInterval(() => {
          if (this.pressedKeys.has(code)) {
            this.executeKeyAction(code, key);
          } else {
            window.clearInterval(repeatInterval);
          }
        }, this.REPEAT_RATE);
        this.keyRepeatTimers.set(code + '_repeat', repeatInterval);
      }, this.INITIAL_DELAY);
      this.keyRepeatTimers.set(code, timer);
    }
  }

  handleKeyUp(event: KeyboardEvent): void {
    const code = event.code;
    this.pressedKeys.delete(code);
    
    // Clear timers
    const timer = this.keyRepeatTimers.get(code);
    if (timer) {
      window.clearTimeout(timer);
      this.keyRepeatTimers.delete(code);
    }
    
    const repeatTimer = this.keyRepeatTimers.get(code + '_repeat');
    if (repeatTimer) {
      window.clearInterval(repeatTimer);
      this.keyRepeatTimers.delete(code + '_repeat');
    }
  }

  private executeKeyAction(code: string, _key: string): void {
    switch (code) {
      case 'ArrowLeft':
        this.gameEngine.movePieceLeft();
        break;
      
      case 'ArrowRight':
        this.gameEngine.movePieceRight();
        break;
      
      case 'ArrowDown':
        this.gameEngine.softDrop();
        break;
      
      case 'ArrowUp':
      case 'KeyX':
        this.gameEngine.rotatePieceClockwise();
        break;
      
      case 'KeyZ':
        this.gameEngine.rotatePieceCounterClockwise();
        break;
      
      case 'Space':
        this.gameEngine.hardDrop();
        break;
      
      case 'KeyC':
        this.gameEngine.holdCurrentPiece();
        break;
      
      case 'KeyP':
      case 'Escape':
        this.gameEngine.togglePause();
        break;
      
      case 'KeyR':
        if (this.gameEngine.isGameOver()) {
          this.gameEngine.restartGame();
        }
        break;
    }
  }

  enable(): void {
    if (!this.enabled) {
      this.enabled = true;
      window.addEventListener('keydown', this.handleKeyDown);
      window.addEventListener('keyup', this.handleKeyUp);
      console.log('Keyboard controls enabled');
    }
  }

  disable(): void {
    if (this.enabled) {
      this.enabled = false;
      window.removeEventListener('keydown', this.handleKeyDown);
      window.removeEventListener('keyup', this.handleKeyUp);
      this.pressedKeys.clear();
      this.keyRepeatTimers.forEach(timer => window.clearTimeout(timer));
      this.keyRepeatTimers.clear();
      console.log('Keyboard controls disabled');
    }
  }

  dispose(): void {
    this.disable();
  }
}
