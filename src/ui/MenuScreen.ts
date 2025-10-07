import { Storage } from '../utils/Storage';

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
        <h1 class="menu-title">3D TETRIS</h1>
        <div class="menu-high-score">
          <span>HIGH SCORE</span>
          <span class="score-value">${highScore.toLocaleString()}</span>
        </div>
        <button id="start-btn" class="menu-button start-button">START GAME</button>
        <details class="controls-details">
          <summary>Controls</summary>
          <div class="controls-list">
            <div><strong>←→</strong> Move Left/Right</div>
            <div><strong>↑ or X</strong> Rotate Clockwise</div>
            <div><strong>Z</strong> Rotate Counter-Clockwise</div>
            <div><strong>↓</strong> Soft Drop</div>
            <div><strong>SPACE</strong> Hard Drop</div>
            <div><strong>C</strong> Hold Piece</div>
            <div><strong>P or ESC</strong> Pause</div>
            <div><strong>R</strong> Restart (when game over)</div>
          </div>
        </details>
        <div class="menu-footer">
          <p>Made with Three.js + TypeScript</p>
          <p class="hint">Press ENTER or click START to begin</p>
        </div>
      </div>
    `;

    document.getElementById('start-btn')!.addEventListener('click', () => {
      this.hide();
      this.onStart();
    });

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
