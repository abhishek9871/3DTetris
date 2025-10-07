import * as THREE from 'three';
import { Piece } from '../game/Piece';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../utils/Constants';

export class TetrominoRenderer {
  private blockGeometry: THREE.BoxGeometry;
  private materials: Map<string, THREE.MeshStandardMaterial>;

  constructor() {
    this.blockGeometry = new THREE.BoxGeometry(0.95, 0.95, 0.95);
    this.materials = new Map();
  }

  private getMaterial(color: string): THREE.MeshStandardMaterial {
    if (!this.materials.has(color)) {
      const colorNum = parseInt(color.replace('#', '0x'));
      const material = new THREE.MeshStandardMaterial({
        color: colorNum,
        metalness: 0.3,
        roughness: 0.4,
        emissive: colorNum,
        emissiveIntensity: 0.1
      });
      this.materials.set(color, material);
    }
    return this.materials.get(color)!;
  }

  // Convert board coordinates to 3D world coordinates
  private boardToWorld(boardX: number, boardY: number): { x: number, y: number, z: number } {
    return {
      x: boardX - BOARD_WIDTH / 2 + 0.5,
      y: boardY - BOARD_HEIGHT / 2 + 0.5,
      z: 0.5
    };
  }

  renderPiece(piece: Piece, scene: THREE.Scene): THREE.Group {
    const group = new THREE.Group();
    const material = this.getMaterial(piece.color);
    const shape = piece.getShape();

    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        if (shape[y][x] === 1) {
          const mesh = new THREE.Mesh(this.blockGeometry, material);
          
          // Calculate board position
          const boardX = piece.position.x + x;
          const boardY = piece.position.y - y;
          
          // Convert to world coordinates
          const worldPos = this.boardToWorld(boardX, boardY);
          mesh.position.set(worldPos.x, worldPos.y, worldPos.z);

          // Add edge highlighting
          const edges = new THREE.EdgesGeometry(this.blockGeometry);
          const edgeMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 0.3, transparent: true });
          const edgeMesh = new THREE.LineSegments(edges, edgeMaterial);
          mesh.add(edgeMesh);

          group.add(mesh);
        }
      }
    }

    scene.add(group);
    return group;
  }

  updatePiecePosition(group: THREE.Group, piece: Piece): void {
    const shape = piece.getShape();
    let blockIndex = 0;

    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        if (shape[y][x] === 1) {
          const boardX = piece.position.x + x;
          const boardY = piece.position.y - y;
          const worldPos = this.boardToWorld(boardX, boardY);
          
          if (group.children[blockIndex]) {
            group.children[blockIndex].position.set(worldPos.x, worldPos.y, worldPos.z);
          }
          blockIndex++;
        }
      }
    }
  }

  disposePiece(group: THREE.Group, scene: THREE.Scene): void {
    scene.remove(group);
    group.children.forEach(child => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
      }
    });
    group.clear();
  }

  renderGhostPiece(piece: Piece, board: any): THREE.Group {
    const ghostPiece = piece.clone();

    // Drop ghost piece to lowest position
    while (board.canPlacePiece(ghostPiece, 0, -1)) {
      ghostPiece.position.y--;
    }

    // Don't render if piece is already at ghost position
    if (ghostPiece.position.y === piece.position.y) {
      return new THREE.Group();
    }

    const ghostGroup = new THREE.Group();
    const shape = ghostPiece.getShape();

    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        if (shape[y][x] === 1) {
          const geometry = new THREE.BoxGeometry(0.95, 0.95, 0.95);
          const ghostMaterial = new THREE.MeshStandardMaterial({
            color: piece.color,
            transparent: true,
            opacity: 0.2,
            wireframe: false,
            emissive: piece.color,
            emissiveIntensity: 0.3
          });

          const block = new THREE.Mesh(geometry, ghostMaterial);

          const boardX = ghostPiece.position.x + x;
          const boardY = ghostPiece.position.y - y;
          const worldPos = this.boardToWorld(boardX, boardY);

          block.position.set(worldPos.x, worldPos.y, worldPos.z);
          ghostGroup.add(block);

          const edges = new THREE.EdgesGeometry(geometry);
          const lineMaterial = new THREE.LineBasicMaterial({
            color: piece.color,
            transparent: true,
            opacity: 0.5
          });
          const wireframe = new THREE.LineSegments(edges, lineMaterial);
          wireframe.position.copy(block.position);
          ghostGroup.add(wireframe);
        }
      }
    }

    return ghostGroup;
  }
}
