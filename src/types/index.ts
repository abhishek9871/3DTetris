export interface Position {
  x: number;
  y: number;
  z: number;
}

export interface TetrominoShape {
  shape: number[][];
  color: string;
  type: 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
}

export interface GameState {
  board: (string | null)[][];
  currentPiece: Piece | null;
  nextPieces: TetrominoShape[];
  score: number;
  level: number;
  linesCleared: number;
  isGameOver: boolean;
  isPaused: boolean;
}

export interface Piece {
  shape: number[][];
  position: Position;
  rotation: number;
  color: string;
  type: 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
  getShape(): number[][];
  getOccupiedCells(): Position[];
  rotateClockwise(): void;
  rotateCounterClockwise(): void;
  moveLeft(): void;
  moveRight(): void;
  moveDown(): void;
  clone(): Piece;
}
