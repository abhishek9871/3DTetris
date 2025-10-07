import { GameEngine } from '../game/GameEngine';
import { SoundManager } from '../audio/SoundManager';

export class TouchController {
  private gameEngine: GameEngine;
  private controlsContainer: HTMLElement;
  private isEnabled: boolean = false;
  private touchStartX: number = 0;
  private touchStartY: number = 0;
  private touchStartTime: number = 0;
  private isSwiping: boolean = false;
  private readonly SWIPE_THRESHOLD = 50;
  private readonly TAP_DURATION = 200;
  private readonly LONG_PRESS_DURATION = 500;

  constructor(gameEngine: GameEngine) {
    this.gameEngine = gameEngine;
    this.controlsContainer = this.createTouchControls();
    this.detectMobile();
  }

  private detectMobile(): void {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isSmallScreen = window.innerWidth < 768;
    if (isMobile || isSmallScreen) {
      this.enable();
    }
  }

  private createTouchControls(): HTMLElement {
    const container = document.createElement('div');
    container.id = 'touch-controls';
    container.className = 'touch-controls';
    container.innerHTML = `
      <div class="touch-dpad">
        <button class="touch-btn touch-left" data-action="left">◄</button>
        <button class="touch-btn touch-down" data-action="down">▼</button>
        <button class="touch-btn touch-right" data-action="right">►</button>
      </div>
      <div class="touch-actions">
        <button class="touch-btn touch-rotate" data-action="rotate">⟳</button>
        <button class="touch-btn touch-drop" data-action="drop">▼▼</button>
      </div>
    `;

    document.body.appendChild(container);

    container.querySelectorAll('.touch-btn').forEach(btn => {
      btn.addEventListener('touchstart', this.handleButtonTouch.bind(this));
    });

    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
      canvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
      canvas.addEventListener('touchend', this.handleTouchEnd.bind(this));
    }

    return container;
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

    button.classList.add('active');
    setTimeout(() => button.classList.remove('active'), 100);
  }

  private handleTouchStart(e: TouchEvent): void {
    if (e.touches.length === 2) {
      e.preventDefault();
      this.gameEngine.rotatePieceCounterClockwise();
      SoundManager.getInstance().playRotate();
      return;
    }

    const touch = e.touches[0];
    this.touchStartX = touch.clientX;
    this.touchStartY = touch.clientY;
    this.touchStartTime = Date.now();
    this.isSwiping = false;
  }

  private handleTouchMove(e: TouchEvent): void {
    if (e.touches.length !== 1) return;

    const touch = e.touches[0];
    const deltaX = touch.clientX - this.touchStartX;
    const deltaY = touch.clientY - this.touchStartY;

    if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
      this.isSwiping = true;
    }
  }

  private handleTouchEnd(e: TouchEvent): void {
    if (e.changedTouches.length !== 1) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - this.touchStartX;
    const deltaY = touch.clientY - this.touchStartY;
    const duration = Date.now() - this.touchStartTime;

    if (duration >= this.LONG_PRESS_DURATION && !this.isSwiping) {
      this.gameEngine.hardDrop();
      SoundManager.getInstance().playHardDrop();
      return;
    }

    if (duration < this.TAP_DURATION && !this.isSwiping) {
      this.gameEngine.rotatePieceClockwise();
      SoundManager.getInstance().playRotate();
      return;
    }

    if (this.isSwiping) {
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (Math.abs(deltaX) >= this.SWIPE_THRESHOLD) {
          if (deltaX > 0) {
            this.gameEngine.movePieceRight();
          } else {
            this.gameEngine.movePieceLeft();
          }
          SoundManager.getInstance().playMove();
        }
      } else {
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
