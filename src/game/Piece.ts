import { Position } from '../types';

// Tetromino shape definitions (4x4 matrices)
const SHAPES: Record<string, { shape: number[][], color: string }> = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    color: '#00F5FF'
  },
  O: {
    shape: [
      [0, 0, 0, 0],
      [0, 1, 1, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0]
    ],
    color: '#FFD700'
  },
  T: {
    shape: [
      [0, 0, 0, 0],
      [0, 1, 0, 0],
      [1, 1, 1, 0],
      [0, 0, 0, 0]
    ],
    color: '#9D4EDD'
  },
  S: {
    shape: [
      [0, 0, 0, 0],
      [0, 1, 1, 0],
      [1, 1, 0, 0],
      [0, 0, 0, 0]
    ],
    color: '#06FFA5'
  },
  Z: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0]
    ],
    color: '#FF0054'
  },
  J: {
    shape: [
      [0, 0, 0, 0],
      [1, 0, 0, 0],
      [1, 1, 1, 0],
      [0, 0, 0, 0]
    ],
    color: '#0066FF'
  },
  L: {
    shape: [
      [0, 0, 0, 0],
      [0, 0, 1, 0],
      [1, 1, 1, 0],
      [0, 0, 0, 0]
    ],
    color: '#FF6B35'
  }
};

type WallKickData = { [key: string]: { x: number, y: number }[] };

// SRS wall kick data for J, L, S, T, Z pieces
const WALL_KICKS_JLSTZ: WallKickData = {
  '0-1': [{ x: 0, y: 0 }, { x: -1, y: 0 }, { x: -1, y: 1 }, { x: 0, y: -2 }, { x: -1, y: -2 }],
  '1-0': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: -1 }, { x: 0, y: 2 }, { x: 1, y: 2 }],
  '1-2': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: -1 }, { x: 0, y: 2 }, { x: 1, y: 2 }],
  '2-1': [{ x: 0, y: 0 }, { x: -1, y: 0 }, { x: -1, y: 1 }, { x: 0, y: -2 }, { x: -1, y: -2 }],
  '2-3': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: -2 }, { x: 1, y: -2 }],
  '3-2': [{ x: 0, y: 0 }, { x: -1, y: 0 }, { x: -1, y: -1 }, { x: 0, y: 2 }, { x: -1, y: 2 }],
  '3-0': [{ x: 0, y: 0 }, { x: -1, y: 0 }, { x: -1, y: -1 }, { x: 0, y: 2 }, { x: -1, y: 2 }],
  '0-3': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: -2 }, { x: 1, y: -2 }],
};

// SRS wall kick data for I piece
const WALL_KICKS_I: WallKickData = {
  '0-1': [{ x: 0, y: 0 }, { x: -2, y: 0 }, { x: 1, y: 0 }, { x: -2, y: -1 }, { x: 1, y: 2 }],
  '1-0': [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: -1, y: 0 }, { x: 2, y: 1 }, { x: -1, y: -2 }],
  '1-2': [{ x: 0, y: 0 }, { x: -1, y: 0 }, { x: 2, y: 0 }, { x: -1, y: 2 }, { x: 2, y: -1 }],
  '2-1': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: -2, y: 0 }, { x: 1, y: -2 }, { x: -2, y: 1 }],
  '2-3': [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: -1, y: 0 }, { x: 2, y: 1 }, { x: -1, y: -2 }],
  '3-2': [{ x: 0, y: 0 }, { x: -2, y: 0 }, { x: 1, y: 0 }, { x: -2, y: -1 }, { x: 1, y: 2 }],
  '3-0': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: -2, y: 0 }, { x: 1, y: -2 }, { x: -2, y: 1 }],
  '0-3': [{ x: 0, y: 0 }, { x: -1, y: 0 }, { x: 2, y: 0 }, { x: -1, y: 2 }, { x: 2, y: -1 }],
};

export class Piece {
  shape: number[][];
  position: Position;
  rotation: number;
  color: string;
  type: 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
  private baseShape: number[][];

  constructor(type: 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L', position: Position = { x: 4, y: 18, z: 0 }) {
    const shapeData = SHAPES[type];
    this.baseShape = shapeData.shape;
    this.shape = this.baseShape;
    this.position = position;
    this.rotation = 0;
    this.color = shapeData.color;
    this.type = type;
    console.log(`Spawned ${type}-piece at position (${position.x}, ${position.y})`);
  }

  getShape(): number[][] {
    return this.shape;
  }

  getOccupiedCells(): Position[] {
    const cells: Position[] = [];
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        if (this.shape[y][x] === 1) {
          cells.push({
            x: this.position.x + x,
            y: this.position.y - y,
            z: 0
          });
        }
      }
    }
    return cells;
  }

  // Rotate 4x4 matrix 90 degrees clockwise
  private rotateMatrix(matrix: number[][]): number[][] {
    const n = 4;
    const rotated: number[][] = Array(n).fill(0).map(() => Array(n).fill(0));
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        rotated[x][n - 1 - y] = matrix[y][x];
      }
    }
    return rotated;
  }

  // Rotate 4x4 matrix 90 degrees counter-clockwise
  private rotateMatrixCCW(matrix: number[][]): number[][] {
    const n = 4;
    const rotated: number[][] = Array(n).fill(0).map(() => Array(n).fill(0));
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        rotated[n - 1 - x][y] = matrix[y][x];
      }
    }
    return rotated;
  }

  rotateClockwise(): void {
    this.shape = this.rotateMatrix(this.shape);
    this.rotation = (this.rotation + 1) % 4;
    console.log(`Rotated ${this.type}-piece clockwise to rotation ${this.rotation}`);
  }

  rotateCounterClockwise(): void {
    this.shape = this.rotateMatrixCCW(this.shape);
    this.rotation = (this.rotation + 3) % 4;
    console.log(`Rotated ${this.type}-piece counter-clockwise to rotation ${this.rotation}`);
  }

  moveLeft(): void {
    this.position.x--;
    console.log(`Moved ${this.type}-piece left to (${this.position.x}, ${this.position.y})`);
  }

  moveRight(): void {
    this.position.x++;
    console.log(`Moved ${this.type}-piece right to (${this.position.x}, ${this.position.y})`);
  }

  moveDown(): void {
    this.position.y--;
    console.log(`Moved ${this.type}-piece down to (${this.position.x}, ${this.position.y})`);
  }

  clone(): Piece {
    const cloned = new Piece(this.type, { ...this.position });
    cloned.shape = this.shape.map(row => [...row]);
    cloned.rotation = this.rotation;
    return cloned;
  }

  resetPosition(): void {
    this.position = { x: 4, y: 18, z: 0 };
    this.rotation = 0;
    this.shape = this.baseShape;
  }

  getWallKicks(clockwise: boolean): { x: number, y: number }[] {
    const from = this.rotation;
    const to = clockwise ? (this.rotation + 1) % 4 : (this.rotation + 3) % 4;
    const key = `${from}-${to}`;

    if (this.type === 'I') {
      return WALL_KICKS_I[key];
    }
    if (this.type === 'O') {
      return [];
    }
    return WALL_KICKS_JLSTZ[key];
  }
}

export function createRandomPiece(): Piece {
  const types: ('I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L')[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
  const randomType = types[Math.floor(Math.random() * types.length)];
  return new Piece(randomType, { x: 4, y: 18, z: 0 });
}

export function createPieceByType(type: 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L'): Piece {
  return new Piece(type, { x: 4, y: 18, z: 0 });
}
