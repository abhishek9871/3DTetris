import * as THREE from 'three';
import { Piece } from '../game/Piece';
import { Board } from '../game/Board';
import { Position } from '../types';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../utils/Constants';

export class EffectsManager {
  private static instance: EffectsManager;
  private particlePool: THREE.Points[] = [];
  private readonly MAX_PARTICLES = 500;
  private activeParticles: Set<THREE.Points> = new Set();
  private qualityLevel: number = 1.0;

  private constructor() {
    console.log('EffectsManager initialized');
  }

  static getInstance(): EffectsManager {
    if (!EffectsManager.instance) {
      EffectsManager.instance = new EffectsManager();
    }
    return EffectsManager.instance;
  }

  private boardToWorld(pos: Position): THREE.Vector3 {
    return new THREE.Vector3(
      pos.x - BOARD_WIDTH / 2 + 0.5,
      pos.y - BOARD_HEIGHT / 2 + 0.5,
      pos.z
    );
  }

  private createParticle(position: THREE.Vector3, color: string, velocity: THREE.Vector3): THREE.Points {
    let particle = this.particlePool.pop();

    if (!particle) {
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(3);
      positions[0] = position.x;
      positions[1] = position.y;
      positions[2] = position.z;
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const material = new THREE.PointsMaterial({
        size: 0.2,
        color: color,
        transparent: true,
        opacity: 1.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      particle = new THREE.Points(geometry, material);
    } else {
      const positions = particle.geometry.attributes.position;
      positions.setXYZ(0, position.x, position.y, position.z);
      positions.needsUpdate = true;
      (particle.material as THREE.PointsMaterial).color.set(color);
    }

    particle.userData = {
      velocity: velocity.clone(),
      lifespan: 1000,
      createdAt: Date.now(),
      initialOpacity: 1.0
    };

    this.activeParticles.add(particle);
    return particle;
  }

  private getParticleCount(baseCount: number): number {
    return Math.floor(baseCount * this.qualityLevel);
  }

  public createLineClearExplosion(lineYPosition: number, scene: THREE.Scene): void {
    const particleCount = this.getParticleCount(50);
    console.log(`Line clear explosion created: ${lineYPosition}`);

    for (let i = 0; i < particleCount; i++) {
      const x = Math.random() * 10 - 5;
      const position = new THREE.Vector3(x, lineYPosition - BOARD_HEIGHT / 2 + 0.5, 0);

      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.02,
        Math.random() * 0.05 + 0.02,
        (Math.random() - 0.5) * 0.02
      );

      const particle = this.createParticle(position, '#00D9FF', velocity);
      scene.add(particle);
    }
  }

  public createPieceLockEffect(piece: Piece, scene: THREE.Scene): void {
    const cells = piece.getOccupiedCells();
    console.log('Piece lock effect created');

    cells.forEach(cell => {
      const worldPos = this.boardToWorld(cell);

      for (let i = 0; i < this.getParticleCount(5); i++) {
        const velocity = new THREE.Vector3(
          (Math.random() - 0.5) * 0.01,
          Math.random() * 0.02,
          (Math.random() - 0.5) * 0.01
        );

        const particle = this.createParticle(worldPos, piece.color, velocity);
        scene.add(particle);
      }
    });
  }

  public createGameOverEffect(board: Board, scene: THREE.Scene): void {
    console.log('Game over effect triggered');
    let delay = 0;

    for (let y = 0; y < board.height; y++) {
      setTimeout(() => {
        for (let x = 0; x < board.width; x++) {
          if (board.getCell(x, y)) {
            const worldPos = this.boardToWorld({ x, y, z: 0 });

            for (let i = 0; i < this.getParticleCount(3); i++) {
              const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.015,
                Math.random() * 0.03,
                (Math.random() - 0.5) * 0.015
              );

              const particle = this.createParticle(worldPos, '#FF0054', velocity);
              scene.add(particle);
            }
          }
        }
      }, delay);

      delay += 50;
    }
  }

  public update(scene: THREE.Scene): void {
    const now = Date.now();
    const toRemove: THREE.Points[] = [];

    this.activeParticles.forEach(particle => {
      const userData = particle.userData;
      const age = now - userData.createdAt;

      if (age >= userData.lifespan) {
        toRemove.push(particle);
        return;
      }

      const pos = particle.position;
      pos.x += userData.velocity.x;
      pos.y += userData.velocity.y;
      pos.z += userData.velocity.z;

      userData.velocity.y -= 0.001;

      const progress = age / userData.lifespan;
      const material = particle.material as THREE.PointsMaterial;
      material.opacity = userData.initialOpacity * (1 - progress);

      const positions = particle.geometry.attributes.position;
      positions.setXYZ(0, pos.x, pos.y, pos.z);
      positions.needsUpdate = true;
    });

    toRemove.forEach(particle => {
      scene.remove(particle);
      this.activeParticles.delete(particle);
      this.returnToPool(particle);
    });
  }

  private returnToPool(particle: THREE.Points): void {
    if (this.particlePool.length < this.MAX_PARTICLES) {
      (particle.material as THREE.PointsMaterial).opacity = 1.0;
      this.particlePool.push(particle);
    } else {
      particle.geometry.dispose();
      (particle.material as THREE.Material).dispose();
    }
  }

  public reduceQuality(): void {
    this.qualityLevel = Math.max(0.3, this.qualityLevel - 0.1);
    console.log(`Particle quality reduced to ${Math.round(this.qualityLevel * 100)}%`);
  }

  public dispose(): void {
    this.particlePool.forEach(particle => {
      particle.geometry.dispose();
      (particle.material as THREE.Material).dispose();
    });
    this.particlePool = [];
    this.activeParticles.clear();
  }
}
