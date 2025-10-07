import { GameEngine } from '../game/GameEngine';
import { Piece } from '../game/Piece';
import { SoundManager } from '../audio/SoundManager';

export class UIManager {
  private static instance: UIManager;
  private gameEngine: GameEngine | null = null;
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
    this.scoreElement = document.getElementById('score')!;
    this.levelElement = document.getElementById('level')!;
    this.linesElement = document.getElementById('lines')!;
    this.highScoreElement = document.getElementById('high-score')!;
    this.nextPiecesContainer = document.getElementById('next-pieces')!;
    this.holdPieceContainer = document.getElementById('hold-piece')!;
    this.statusElement = document.getElementById('status')!;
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
        <div class="left-panel panel">
          <h1 class="game-title">3D TETRIS</h1>
          <div class="stat-box">
            <label>SCORE</label>
            <div id="score" class="stat-value">0</div>
          </div>
          <div class="stat-box">
            <label>LEVEL</label>
            <div id="level" class="stat-value">1</div>
          </div>
          <div class="stat-box">
            <label>LINES</label>
            <div id="lines" class="stat-value">0</div>
          </div>
          <div class="stat-box highlight">
            <label>HIGH SCORE</label>
            <div id="high-score" class="stat-value">0</div>
          </div>
        </div>
        <div class="right-panel panel">
          <div class="preview-box">
            <label>NEXT</label>
            <div id="next-pieces" class="next-pieces-container"></div>
          </div>
          <div class="preview-box">
            <label>HOLD</label>
            <div id="hold-piece" class="hold-piece-container"></div>
          </div>
          <div class="controls-hint">
            <h3>CONTROLS</h3>
            <div class="control-item"><span class="key">←→</span> Move</div>
            <div class="control-item"><span class="key">↑</span> Rotate</div>
            <div class="control-item"><span class="key">↓</span> Soft Drop</div>
            <div class="control-item"><span class="key">SPACE</span> Hard Drop</div>
            <div class="control-item"><span class="key">C</span> Hold</div>
            <div class="control-item"><span class="key">P</span> Pause</div>
          </div>
        </div>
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
          <div id="status" class="status-indicator">READY</div>
        </div>
      </div>
    `;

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
    if (score > 0) {
      this.highScoreElement.classList.add('new-high-score');
      setTimeout(() => this.highScoreElement.classList.remove('new-high-score'), 2000);
    }
  }

  public updateNextPieces(pieces: Piece[]): void {
    this.nextPiecesContainer.innerHTML = '';
    pieces.slice(0, 3).forEach((piece) => {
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
      this.holdPieceContainer.innerHTML = '<div class="empty-hold">Empty</div>';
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
      btn.innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20"><path d="M8 6 L4 6 L4 14 L8 14 L13 17 L13 3 Z M15 7 L17 9 M17 7 L15 9" stroke="currentColor" stroke-width="2" fill="none"/></svg>`;
    } else {
      btn.innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20"><path d="M8 6 L4 6 L4 14 L8 14 L13 17 L13 3 Z M15 5 L18 15 M18 5 L15 15" stroke="currentColor" stroke-width="2" fill="none"/></svg>`;
    }
  }

  public show(): void {
    this.container.style.display = 'block';
  }

  public hide(): void {
    this.container.style.display = 'none';
  }
}
