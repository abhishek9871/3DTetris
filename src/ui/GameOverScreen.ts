import { Storage } from '../utils/Storage';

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
        <h1 class="gameover-title">GAME OVER</h1>
        ${isHighScore ? '<div class="high-score-badge">🏆 NEW HIGH SCORE!</div>' : ''}
        <div class="final-stats">
          <div class="stat-row">
            <span>FINAL SCORE</span>
            <span class="stat-big">${score.toLocaleString()}</span>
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
          <button id="restart-game-btn" class="menu-button">RESTART</button>
          <button id="main-menu-btn" class="menu-button secondary">MAIN MENU</button>
        </div>
        <p class="hint">Press R to restart or ESC for menu</p>
      </div>
    `;

    this.container.style.display = 'flex';

    document.getElementById('restart-game-btn')!.addEventListener('click', () => {
      this.hide();
      this.onRestart();
    });

    document.getElementById('main-menu-btn')!.addEventListener('click', () => {
      this.hide();
      this.onMenu();
    });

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
