import './styles/main.css';
import { SceneManager } from './rendering/SceneManager';
import { BoardRenderer } from './rendering/BoardRenderer';
import { GameEngine } from './game/GameEngine';
import { KeyboardController } from './input/KeyboardController';
import { TetrominoRenderer } from './rendering/TetrominoRenderer';
import { EffectsManager } from './rendering/EffectsManager';
import { AnimationManager } from './rendering/AnimationManager';
import { SoundManager } from './audio/SoundManager';
import { UIManager } from './ui/UIManager';
import { MenuScreen } from './ui/MenuScreen';
import { GameOverScreen } from './ui/GameOverScreen';
import { TouchController } from './input/TouchController';
import { Storage } from './utils/Storage';
import * as THREE from 'three';

function init(): void {
  console.log('Starting 3D Tetris...');

  try {
    const sceneManager = SceneManager.getInstance();
    const scene = sceneManager.getScene();
    const boardRenderer = new BoardRenderer();
    boardRenderer.addToScene(scene);
    const tetrominoRenderer = new TetrominoRenderer();
    const effectsManager = EffectsManager.getInstance();
    const animationManager = new AnimationManager();
    const gameEngine = GameEngine.getInstance();
    gameEngine.setManagers(effectsManager, scene);
    const keyboardController = new KeyboardController(gameEngine);
    keyboardController.enable();
    const soundManager = SoundManager.getInstance();
    const uiManager = UIManager.getInstance();
    uiManager.setGameEngine(gameEngine);
    const touchController = new TouchController(gameEngine);

    Storage.checkVersion();
    uiManager.updateHighScore(Storage.getHighScore());

    const startGame = async () => {
      await soundManager.initialize();
      soundManager.startMusic();
      gameEngine.startGame();
      uiManager.show();
      uiManager.updateStatus('PLAYING');
    };

    const menuScreen = new MenuScreen(startGame);
    menuScreen.show();

    const gameOverScreen = new GameOverScreen(
      () => {
        gameEngine.restartGame();
        uiManager.updateStatus('PLAYING');
      },
      () => {
        menuScreen.show();
        uiManager.hide();
      }
    );

    let currentPieceGroup: THREE.Group | null = null;
    let ghostPieceGroup: THREE.Group | null = null;
    let frameCount = 0;
    let lastFPSCheck = Date.now();
    let lastScore = 0;
    let lastLevel = 1;
    let lastLines = 0;

    function animate(currentTime: number) {
      requestAnimationFrame(animate);
      gameEngine.update(currentTime);
      animationManager.update();
      effectsManager.update(scene);

      if (gameEngine.currentPiece && gameEngine.getState() === 'PLAYING') {
        if (currentPieceGroup) {
          scene.remove(currentPieceGroup);
          tetrominoRenderer.disposePiece(currentPieceGroup, scene);
        }
        currentPieceGroup = tetrominoRenderer.renderPiece(gameEngine.currentPiece, scene);

        if (ghostPieceGroup) {
          scene.remove(ghostPieceGroup);
          tetrominoRenderer.disposePiece(ghostPieceGroup, scene);
        }
        ghostPieceGroup = tetrominoRenderer.renderGhostPiece(gameEngine.currentPiece, gameEngine.board);
        scene.add(ghostPieceGroup);
      }

      if (gameEngine.score !== lastScore) {
        uiManager.updateScore(gameEngine.score);
        lastScore = gameEngine.score;
        if (gameEngine.score > Storage.getHighScore()) {
          Storage.setHighScore(gameEngine.score);
          uiManager.updateHighScore(gameEngine.score);
        }
      }

      if (gameEngine.level !== lastLevel) {
        uiManager.updateLevel(gameEngine.level);
        soundManager.playLevelUp();
        lastLevel = gameEngine.level;
      }

      if (gameEngine.linesCleared !== lastLines) {
        uiManager.updateLines(gameEngine.linesCleared);
        const linesThisTime = gameEngine.linesCleared - lastLines;
        if (linesThisTime === 4) {
          soundManager.playTetris();
        } else if (linesThisTime > 0) {
          soundManager.playLineClear();
        }
        lastLines = gameEngine.linesCleared;
      }

      uiManager.updateNextPieces(gameEngine.getNextThreePieces());
      uiManager.updateHoldPiece(gameEngine.heldPiece);

      if (gameEngine.isGameOver() && gameEngine.getState() === 'GAME_OVER') {
        const isHighScore = gameEngine.score === Storage.getHighScore();
        gameOverScreen.show(gameEngine.score, gameEngine.level, gameEngine.linesCleared, isHighScore);
        soundManager.playGameOver();
        soundManager.stopMusic();
      }

      sceneManager.render();

      frameCount++;
      if (Date.now() - lastFPSCheck >= 1000) {
        const fps = frameCount;
        frameCount = 0;
        lastFPSCheck = Date.now();
        if (fps < 30) {
          effectsManager.reduceQuality();
        }
      }
    }

    animate(0);

    window.addEventListener('beforeunload', () => {
      keyboardController.disable();
      touchController.dispose();
      soundManager.dispose();
      effectsManager.dispose();
      animationManager.dispose();
      sceneManager.dispose();
    });

    console.log('3D Tetris initialized successfully!');
  } catch (error) {
    console.error('Failed to initialize 3D Tetris:', error);
    alert('Failed to initialize WebGL. Please ensure your browser supports WebGL.');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
