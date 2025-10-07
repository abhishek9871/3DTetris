import { Piece } from './Piece';
import { Board } from './Board';

export function checkCollision(
  piece: Piece,
  board: Board,
  offsetX: number = 0,
  offsetY: number = 0
): boolean {
  const shape = piece.getShape();
  
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      if (shape[y][x] === 1) {
        const boardX = piece.position.x + x + offsetX;
        const boardY = piece.position.y - y + offsetY;
        
        // Check left/right boundaries
        if (boardX < 0 || boardX >= board.width) {
          return true;
        }
        
        // Check bottom boundary
        if (boardY < 0) {
          return true;
        }
        
        // Check collision with placed blocks
        if (boardY < board.height && board.isOccupied(boardX, boardY)) {
          return true;
        }
      }
    }
  }
  
  return false;
}

export function checkLeftCollision(piece: Piece, board: Board): boolean {
  return checkCollision(piece, board, -1, 0);
}

export function checkRightCollision(piece: Piece, board: Board): boolean {
  return checkCollision(piece, board, 1, 0);
}

export function checkBottomCollision(piece: Piece, board: Board): boolean {
  return checkCollision(piece, board, 0, -1);
}

export function canRotate(piece: Piece, board: Board, clockwise: boolean): boolean {
  const testPiece = piece.clone();
  
  if (clockwise) {
    testPiece.rotateClockwise();
  } else {
    testPiece.rotateCounterClockwise();
  }
  
  // Test with SRS wall kicks
  const wallKicks = testPiece.getWallKicks();
  
  for (const kick of wallKicks) {
    if (!checkCollision(testPiece, board, kick.x, kick.y)) {
      // Apply the successful wall kick to the original piece
      piece.position.x += kick.x;
      piece.position.y += kick.y;
      return true;
    }
  }
  
  return false;
}
