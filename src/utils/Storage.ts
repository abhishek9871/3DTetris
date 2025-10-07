export class Storage {
  private static readonly HIGH_SCORE_KEY = 'tetris_3d_high_score';
  private static readonly SETTINGS_KEY = 'tetris_3d_settings';
  private static readonly VERSION_KEY = 'tetris_3d_version';
  private static readonly CURRENT_VERSION = '1.0.0';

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

  public static checkVersion(): boolean {
    const storedVersion = localStorage.getItem(this.VERSION_KEY);
    if (storedVersion !== this.CURRENT_VERSION) {
      localStorage.setItem(this.VERSION_KEY, this.CURRENT_VERSION);
      return false;
    }
    return true;
  }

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
  volume: number;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  ghostPieceEnabled: boolean;
}
