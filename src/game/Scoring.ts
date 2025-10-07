export class Scoring {
  calculateLineScore(linesCleared: number, level: number): number {
    switch (linesCleared) {
      case 1: return 100 * level;
      case 2: return 300 * level;
      case 3: return 500 * level;
      case 4: return 800 * level;
      default: return 0;
    }
  }

  calculateSoftDropScore(cells: number): number {
    return cells * 1;
  }

  calculateHardDropScore(cells: number): number {
    return cells * 2;
  }

  calculateLevel(totalLinesCleared: number): number {
    return Math.min(Math.floor(totalLinesCleared / 10) + 1, 15);
  }

  calculateDropSpeed(level: number): number {
    return Math.max(100, 1000 - (level - 1) * 80);
  }
}

// Export standalone functions
export function calculateLineScore(linesCleared: number, level: number): number {
  switch (linesCleared) {
    case 1: return 100 * level;
    case 2: return 300 * level;
    case 3: return 500 * level;
    case 4: return 800 * level;
    default: return 0;
  }
}

export function calculateSoftDropScore(cells: number): number {
  return cells * 1;
}

export function calculateHardDropScore(cells: number): number {
  return cells * 2;
}

export function calculateLevel(totalLinesCleared: number): number {
  return Math.min(Math.floor(totalLinesCleared / 10) + 1, 15);
}

export function calculateDropSpeed(level: number): number {
  return Math.max(100, 1000 - (level - 1) * 80);
}
