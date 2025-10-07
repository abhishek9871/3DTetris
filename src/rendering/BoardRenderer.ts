import * as THREE from 'three';
import { BOARD_WIDTH, BOARD_HEIGHT, BOARD_DEPTH, ACCENT_PRIMARY, SECONDARY_BG } from '../utils/Constants';

export class BoardRenderer {
  private boardGroup: THREE.Group;

  constructor() {
    this.boardGroup = new THREE.Group();
    this.createBoard();
    console.log('BoardRenderer initialized');
  }

  private createBoard(): void {
    // Create grid lines
    this.createGridLines();

    // Create board frame
    this.createBoardFrame();
  }

  private createGridLines(): void {
    const gridMaterial = new THREE.LineBasicMaterial({
      color: ACCENT_PRIMARY,
      opacity: 0.2,
      transparent: true
    });

    // Vertical lines
    for (let x = 0; x <= BOARD_WIDTH; x++) {
      const points = [
        new THREE.Vector3(x, 0, 0),
        new THREE.Vector3(x, BOARD_HEIGHT, 0)
      ];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, gridMaterial);
      this.boardGroup.add(line);
    }

    // Horizontal lines
    for (let y = 0; y <= BOARD_HEIGHT; y++) {
      const points = [
        new THREE.Vector3(0, y, 0),
        new THREE.Vector3(BOARD_WIDTH, y, 0)
      ];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, gridMaterial);
      this.boardGroup.add(line);
    }

    console.log('Grid lines created');
  }

  private createBoardFrame(): void {
    const frameMaterial = new THREE.MeshStandardMaterial({
      color: SECONDARY_BG,
      metalness: 0.8,
      roughness: 0.2,
      emissive: ACCENT_PRIMARY,
      emissiveIntensity: 0.1
    });

    const frameThickness = 0.3;

    // Bottom frame
    const bottomFrame = new THREE.Mesh(
      new THREE.BoxGeometry(BOARD_WIDTH + frameThickness * 2, frameThickness, BOARD_DEPTH + frameThickness * 2),
      frameMaterial
    );
    bottomFrame.position.set(BOARD_WIDTH / 2, -frameThickness / 2, 0);
    bottomFrame.castShadow = true;
    bottomFrame.receiveShadow = true;
    this.boardGroup.add(bottomFrame);

    // Left frame
    const leftFrame = new THREE.Mesh(
      new THREE.BoxGeometry(frameThickness, BOARD_HEIGHT, BOARD_DEPTH + frameThickness * 2),
      frameMaterial
    );
    leftFrame.position.set(-frameThickness / 2, BOARD_HEIGHT / 2, 0);
    leftFrame.castShadow = true;
    leftFrame.receiveShadow = true;
    this.boardGroup.add(leftFrame);

    // Right frame
    const rightFrame = new THREE.Mesh(
      new THREE.BoxGeometry(frameThickness, BOARD_HEIGHT, BOARD_DEPTH + frameThickness * 2),
      frameMaterial
    );
    rightFrame.position.set(BOARD_WIDTH + frameThickness / 2, BOARD_HEIGHT / 2, 0);
    rightFrame.castShadow = true;
    rightFrame.receiveShadow = true;
    this.boardGroup.add(rightFrame);

    // Back panel
    const backPanel = new THREE.Mesh(
      new THREE.BoxGeometry(BOARD_WIDTH, BOARD_HEIGHT, 0.1),
      frameMaterial
    );
    backPanel.position.set(BOARD_WIDTH / 2, BOARD_HEIGHT / 2, -0.1);
    backPanel.receiveShadow = true;
    this.boardGroup.add(backPanel);

    console.log('Board frame created');
  }

  public addToScene(scene: THREE.Scene): void {
    scene.add(this.boardGroup);
    console.log('Board added to scene');
  }

  public getGroup(): THREE.Group {
    return this.boardGroup;
  }
}
