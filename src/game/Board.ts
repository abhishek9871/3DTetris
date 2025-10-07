import { Piece } from './Piece';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../utils/Constants';

export class Board {
  grid: (string | null)[][];
  width: number;
  height: number;
  private clearingLines: boolean = false;
  private clearingAnimation: {
    lines: number[];
    startTime: number;
    duration: number;
  } | null = null;

  constructor() {
    this.width = BOARD_WIDTH;
    this.height = BOARD_HEIGHT;
    this.grid = Array(this.height).fill(null).map(() => Array(this.width).fill(null));
  }

  canPlacePiece(piece: Piece, offsetX: number = 0, offsetY: number = 0): boolean {
    const shape = piece.getShape();
    
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        if (shape[y][x] === 1) {
          const boardX = piece.position.x + x + offsetX;
          const boardY = piece.position.y - y + offsetY;
          
          // Check boundaries
          if (boardX < 0 || boardX >= this.width || boardY < 0) {
            return false;
          }
          
          // Check if position is occupied
          if (boardY < this.height && this.isOccupied(boardX, boardY)) {
            return false;
          }
        }
      }
    }
    
    return true;
  }

  placePiece(piece: Piece): void {
    const shape = piece.getShape();
    
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        if (shape[y][x] === 1) {
          const boardX = piece.position.x + x;
          const boardY = piece.position.y - y;
          
          if (this.isValidPosition(boardX, boardY)) {
            this.setCell(boardX, boardY, piece.color);
          }
        }
      }
    }
    console.log(`Placed ${piece.type}-piece on board`);
  }

  checkLines(): number[] {
    const fullLines: number[] = [];
    
    for (let y = 0; y < this.height; y++) {
      let isFull = true;
      for (let x = 0; x < this.width; x++) {
        if (this.grid[y][x] === null) {
          isFull = false;
          break;
        }
      }
      if (isFull) {
        fullLines.push(y);
      }
    }
    
    return fullLines;
  }

  startLineClearAnimation(lineIndices: number[]): void {
    this.clearingLines = true;
    this.clearingAnimation = {
      lines: lineIndices,
      startTime: Date.now(),
      duration: 300
    };
  }

  updateLineClearAnimation(): boolean {
    if (!this.clearingAnimation) return false;

    const elapsed = Date.now() - this.clearingAnimation.startTime;
    
    if (elapsed >= this.clearingAnimation.duration) {
      this.clearLinesImmediate(this.clearingAnimation.lines);
      this.clearingAnimation = null;
      this.clearingLines = false;
      return true;
    }
    
    return false;
  }

  private clearLinesImmediate(lineIndices: number[]): void {
    lineIndices.sort((a, b) => a - b);
    
    for (let i = lineIndices.length - 1; i >= 0; i--) {
      const lineIndex = lineIndices[i];
      this.grid.splice(lineIndex, 1);
      this.grid.push(Array(this.width).fill(null));
    }
    
    console.log(`Cleared ${lineIndices.length} line(s)`);
  }

  clearLines(lineIndices: number[]): void {
    this.clearLinesImmediate(lineIndices);
  }

  isClearingLines(): boolean {
    return this.clearingLines;
  }

  getClearingLinesData() {
    return this.clearingAnimation;
  }

  isValidPosition(x: number, y: number): boolean {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  isOccupied(x: number, y: number): boolean {
    if (!this.isValidPosition(x, y)) return false;
    return this.grid[y][x] !== null;
  }

  getCell(x: number, y: number): string | null {
    if (!this.isValidPosition(x, y)) return null;
    return this.grid[y][x];
  }

  setCell(x: number, y: number, value: string | null): void {
    if (this.isValidPosition(x, y)) {
      this.grid[y][x] = value;
    }
  }

  clear(): void {
    this.grid = Array(this.height).fill(null).map(() => Array(this.width).fill(null));
    console.log('Board cleared');
  }
}
