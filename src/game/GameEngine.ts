import { Board } from './Board';
import { Piece, createPieceByType } from './Piece';
import { checkCollision, canRotate } from './Collision';
import { calculateLineScore, calculateSoftDropScore, calculateHardDropScore, calculateLevel, calculateDropSpeed } from './Scoring';
import { EffectsManager } from '../rendering/EffectsManager';
import { SceneManager } from '../rendering/SceneManager';
import * as THREE from 'three';

enum GameStateEnum {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER'
}

export class GameEngine {
  private static instance: GameEngine;
  
  currentState: GameStateEnum;
  board: Board;
  currentPiece: Piece | null;
  nextPieces: Piece[];
  heldPiece: Piece | null;
  canHold: boolean;
  score: number;
  level: number;
  linesCleared: number;
  highScore: number;
  dropSpeed: number;
  private lastDropTime: number;
  private readonly lockDelay: number = 500;
  private lockDelayTimer: number;
  private isPieceOnGround: boolean;
  private pieceQueue: Piece[];
  
  private lastTime: number = 0;
  private accumulator: number = 0;
  private readonly fixedTimeStep: number = 1000 / 60;
  private effectsManager: EffectsManager | null = null;
  private scene: THREE.Scene | null = null;

  private constructor() {
    this.currentState = GameStateEnum.MENU;
    this.board = new Board();
    this.currentPiece = null;
    this.nextPieces = [];
    this.heldPiece = null;
    this.canHold = true;
    this.score = 0;
    this.level = 1;
    this.linesCleared = 0;
    this.highScore = parseInt(localStorage.getItem('tetris_high_score') || '0');
    this.dropSpeed = 1000;
    this.lastDropTime = 0;
    this.lockDelayTimer = 0;
    this.isPieceOnGround = false;
    this.pieceQueue = [];
  }

  static getInstance(): GameEngine {
    if (!GameEngine.instance) {
      GameEngine.instance = new GameEngine();
    }
    return GameEngine.instance;
  }

  public setManagers(effectsManager: EffectsManager, scene: THREE.Scene): void {
    this.effectsManager = effectsManager;
    this.scene = scene;
  }

  public update(currentTime: number): void {
    if (this.currentState !== GameStateEnum.PLAYING) return;

    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;
    this.accumulator += deltaTime;
    
    while (this.accumulator >= this.fixedTimeStep) {
      this.fixedUpdate();
      this.accumulator -= this.fixedTimeStep;
    }
  }

  private fixedUpdate(): void {
    if (!this.currentPiece) return;
    
    // Update line clearing animation
    if (this.board.isClearingLines()) {
      this.board.updateLineClearAnimation();
      return;
    }
    
    this.applyGravity();
  }

  private applyGravity(): void {
    if (!this.currentPiece) return;
    
    const now = Date.now();
    if (now - this.lastDropTime >= this.dropSpeed) {
      if (!checkCollision(this.currentPiece, this.board, 0, -1)) {
        this.currentPiece.moveDown();
        this.isPieceOnGround = false;
        this.lockDelayTimer = 0;
      } else {
        this.isPieceOnGround = true;
        if (this.lockDelayTimer === 0) {
          this.lockDelayTimer = now;
        } else if (now - this.lockDelayTimer >= this.lockDelay) {
          this.lockPiece();
        }
      }
      this.lastDropTime = now;
    }
  }

  private lockPiece(): void {
    if (!this.currentPiece) return;
    
    this.board.placePiece(this.currentPiece);

    // Add visual effects
    if (this.effectsManager && this.scene) {
      this.effectsManager.createPieceLockEffect(this.currentPiece, this.scene);
    }

    const completedLines = this.board.checkLines();
    
    if (completedLines.length > 0) {
      const lineScore = calculateLineScore(completedLines.length, this.level);
      this.score += lineScore;
      
      console.log(`Line cleared: ${completedLines.length} lines`);
      console.log(`Score: ${this.score}`);
      
      this.board.startLineClearAnimation(completedLines);

      // Line clear explosion for each line
      if (this.effectsManager && this.scene) {
        completedLines.forEach(lineY => {
          this.effectsManager!.createLineClearExplosion(lineY, this.scene!);
        });
      }

      // Camera zoom for Tetris (4 lines)
      if (completedLines.length === 4) {
        SceneManager.getInstance().tetrisZoomEffect();
      }
      
      this.linesCleared += completedLines.length;
      
      const newLevel = calculateLevel(this.linesCleared);
      if (newLevel > this.level) {
        this.level = newLevel;
        this.dropSpeed = calculateDropSpeed(this.level);
        console.log(`Level up: Level ${this.level}`);
      }
    }
    
    this.canHold = true;
    this.spawnNextPiece();
  }

  private generateBag(): Piece[] {
    const pieces: ('I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L')[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
    
    // Fisher-Yates shuffle
    for (let i = pieces.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
    }
    
    return pieces.map(type => createPieceByType(type));
  }

  private fillPieceQueue(): void {
    while (this.pieceQueue.length < 7) {
      const newBag = this.generateBag();
      this.pieceQueue.push(...newBag);
    }
  }

  private getNextPiece(): Piece {
    if (this.pieceQueue.length < 4) {
      this.fillPieceQueue();
    }
    return this.pieceQueue.shift()!;
  }

  public getNextThreePieces(): Piece[] {
    this.fillPieceQueue();
    return this.pieceQueue.slice(0, 3);
  }

  public holdCurrentPiece(): void {
    if (!this.canHold || !this.currentPiece) return;

    console.log('Piece held');

    if (this.heldPiece === null) {
      this.heldPiece = createPieceByType(this.currentPiece.type);
      this.heldPiece.resetPosition();
      this.spawnNextPiece();
    } else {
      const temp = createPieceByType(this.currentPiece.type);
      this.currentPiece = createPieceByType(this.heldPiece.type);
      this.currentPiece.resetPosition();
      this.heldPiece = temp;
      this.heldPiece.resetPosition();
    }
    
    this.canHold = false;
  }

  private spawnNextPiece(): void {
    this.currentPiece = this.getNextPiece();
    console.log(`Piece spawned: ${this.currentPiece.type}`);

    if (checkCollision(this.currentPiece, this.board, 0, 0)) {
      this.gameOver();
    }
    
    this.isPieceOnGround = false;
    this.lockDelayTimer = 0;
  }

  public startGame(): void {
    this.currentState = GameStateEnum.PLAYING;
    this.score = 0;
    this.level = 1;
    this.linesCleared = 0;
    this.board.clear();
    this.pieceQueue = [];
    this.heldPiece = null;
    this.canHold = true;
    this.fillPieceQueue();
    this.spawnNextPiece();
    this.dropSpeed = calculateDropSpeed(1);
    this.lastDropTime = Date.now();
    this.lastTime = performance.now();
    SceneManager.getInstance().setGameState('PLAYING');
    console.log('Game started');
  }

  public pauseGame(): void {
    if (this.currentState === GameStateEnum.PLAYING) {
      this.currentState = GameStateEnum.PAUSED;
      SceneManager.getInstance().setGameState('PAUSED');
    }
  }

  public resumeGame(): void {
    if (this.currentState === GameStateEnum.PAUSED) {
      this.currentState = GameStateEnum.PLAYING;
      this.lastDropTime = Date.now();
      this.lastTime = performance.now();
      SceneManager.getInstance().setGameState('PLAYING');
    }
  }

  public gameOver(): void {
    this.currentState = GameStateEnum.GAME_OVER;
    console.log(`Game Over - Final Score: ${this.score}`);

    // Add game over visual effect
    if (this.effectsManager && this.scene) {
      this.effectsManager.createGameOverEffect(this.board, this.scene);
    }
    SceneManager.getInstance().setGameState('GAME_OVER');

    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('tetris_high_score', String(this.highScore));
    }
  }

  public restartGame(): void {
    this.startGame();
  }

  public softDrop(): void {
    if (this.currentState !== GameStateEnum.PLAYING || !this.currentPiece) return;

    if (!checkCollision(this.currentPiece, this.board, 0, -1)) {
      this.currentPiece.moveDown();
      this.score += calculateSoftDropScore(1);
      this.lastDropTime = Date.now();
    }
  }

  public hardDrop(): void {
    if (this.currentState !== GameStateEnum.PLAYING || !this.currentPiece) return;

    let dropDistance = 0;
    
    while (!checkCollision(this.currentPiece, this.board, 0, -1)) {
      this.currentPiece.moveDown();
      dropDistance++;
    }
    
    this.score += calculateHardDropScore(dropDistance);
    console.log(`Score: ${this.score}`);

    // Add camera shake on hard drop
    SceneManager.getInstance().shakeCamera(0.2, 50);
    
    this.lockPiece();
  }

  public movePieceLeft(): void {
    if (this.currentState !== GameStateEnum.PLAYING || !this.currentPiece) return;
    if (!checkCollision(this.currentPiece, this.board, -1, 0)) {
      this.currentPiece.moveLeft();
      if (this.isPieceOnGround) {
        this.lockDelayTimer = Date.now();
      }
    }
  }

  public movePieceRight(): void {
    if (this.currentState !== GameStateEnum.PLAYING || !this.currentPiece) return;
    if (!checkCollision(this.currentPiece, this.board, 1, 0)) {
      this.currentPiece.moveRight();
      if (this.isPieceOnGround) {
        this.lockDelayTimer = Date.now();
      }
    }
  }

  public rotatePieceClockwise(): void {
    if (this.currentState !== GameStateEnum.PLAYING || !this.currentPiece) return;
    const kick = canRotate(this.currentPiece, this.board, true);
    if (kick) {
      this.currentPiece.position.x += kick.x;
      this.currentPiece.position.y += kick.y;
      this.currentPiece.rotateClockwise();
      if (this.isPieceOnGround) {
        this.lockDelayTimer = Date.now();
      }
    }
  }

  public rotatePieceCounterClockwise(): void {
    if (this.currentState !== GameStateEnum.PLAYING || !this.currentPiece) return;
    const kick = canRotate(this.currentPiece, this.board, false);
    if (kick) {
      this.currentPiece.position.x += kick.x;
      this.currentPiece.position.y += kick.y;
      this.currentPiece.rotateCounterClockwise();
      if (this.isPieceOnGround) {
        this.lockDelayTimer = Date.now();
      }
    }
  }

  public togglePause(): void {
    if (this.currentState === GameStateEnum.PLAYING) {
      this.pauseGame();
    } else if (this.currentState === GameStateEnum.PAUSED) {
      this.resumeGame();
    }
  }

  public isGameOver(): boolean {
    return this.currentState === GameStateEnum.GAME_OVER;
  }

  public getState(): string {
    return this.currentState;
  }
}
