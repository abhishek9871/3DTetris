import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CAMERA_DEFAULT_POSITION, CAMERA_FOV } from '../utils/Constants';

export class SceneManager {
  private static instance: SceneManager;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private resizeTimeout: number | null = null;
  private ambientLight!: THREE.AmbientLight;
  private directionalLight!: THREE.DirectionalLight;
  private backgroundParticles: THREE.Points | null = null;

  private constructor() {
    console.log('Initializing SceneManager...');

    // Initialize scene
    this.scene = new THREE.Scene();

    // Initialize camera
    this.camera = new THREE.PerspectiveCamera(
      CAMERA_FOV,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(
      CAMERA_DEFAULT_POSITION.x,
      CAMERA_DEFAULT_POSITION.y,
      CAMERA_DEFAULT_POSITION.z
    );
    this.camera.lookAt(0, 10, 0);

    // Initialize renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(this.renderer.domElement);

    // Setup lighting
    this.setupLighting();

    // Setup orbit controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minPolarAngle = Math.PI / 6;
    this.controls.maxPolarAngle = Math.PI / 2;
    this.controls.target.set(0, 10, 0);

    // Handle window resize with debouncing
    window.addEventListener('resize', () => this.handleResize());

    console.log('SceneManager initialized successfully');
  }

  public static getInstance(): SceneManager {
    if (!SceneManager.instance) {
      SceneManager.instance = new SceneManager();
    }
    return SceneManager.instance;
  }

  private setupLighting(): void {
    // Ambient light
    this.ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    this.scene.add(this.ambientLight);

    // Directional light with shadows
    this.directionalLight = new THREE.DirectionalLight(0xFFFFFF, 1);
    this.directionalLight.position.set(10, 20, 10);
    this.directionalLight.castShadow = true;
    this.directionalLight.shadow.camera.left = -15;
    this.directionalLight.shadow.camera.right = 15;
    this.directionalLight.shadow.camera.top = 25;
    this.directionalLight.shadow.camera.bottom = -5;
    this.directionalLight.shadow.mapSize.width = 2048;
    this.directionalLight.shadow.mapSize.height = 2048;
    this.scene.add(this.directionalLight);

    // Hemisphere light
    const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x1A1F3A, 0.3);
    this.scene.add(hemisphereLight);

    // Background particles
    this.createBackgroundParticles();

    console.log('Lighting setup complete');
  }

  private handleResize(): void {
    if (this.resizeTimeout !== null) {
      clearTimeout(this.resizeTimeout);
    }

    this.resizeTimeout = window.setTimeout(() => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    }, 100);
  }

  public animate(): void {
    requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  public render(): void {
    this.controls.update();
    this.animateBackgroundParticles();
    this.renderer.render(this.scene, this.camera);
  }

  public getScene(): THREE.Scene {
    return this.scene;
  }

  public getCamera(): THREE.Camera {
    return this.camera;
  }

  public getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }

  private createBackgroundParticles(): void {
    const particleCount = 200;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      size: 0.1,
      color: 0x00D9FF,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.backgroundParticles = new THREE.Points(geometry, material);
    this.scene.add(this.backgroundParticles);
  }

  private animateBackgroundParticles(): void {
    if (!this.backgroundParticles) return;

    const positions = this.backgroundParticles.geometry.attributes.position;
    const time = Date.now() * 0.0005;

    for (let i = 0; i < positions.count; i++) {
      let y = positions.getY(i);
      y += 0.01;

      if (y > 25) {
        y = -25;
      }

      const x = positions.getX(i) + Math.sin(time + i) * 0.001;

      positions.setXY(i, x, y);
    }

    positions.needsUpdate = true;
  }

  public setGameState(state: 'PLAYING' | 'PAUSED' | 'GAME_OVER'): void {
    switch (state) {
      case 'PLAYING':
        this.ambientLight.intensity = 0.4;
        this.ambientLight.color.setHex(0x404040);
        this.directionalLight.intensity = 1.0;
        break;
      case 'PAUSED':
        this.ambientLight.intensity = 0.2;
        this.directionalLight.intensity = 0.5;
        break;
      case 'GAME_OVER':
        this.ambientLight.intensity = 0.3;
        this.ambientLight.color.setHex(0xFF0000);
        this.directionalLight.intensity = 0.7;
        break;
    }
  }

  public shakeCamera(intensity: number = 0.2, duration: number = 50): void {
    console.log('Camera shake triggered');
    const originalPosition = this.camera.position.clone();
    const startTime = Date.now();

    const shakeInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;

      if (elapsed >= duration) {
        this.camera.position.copy(originalPosition);
        clearInterval(shakeInterval);
        return;
      }

      const progress = elapsed / duration;
      const currentIntensity = intensity * (1 - progress);

      this.camera.position.x = originalPosition.x + (Math.random() - 0.5) * currentIntensity;
      this.camera.position.y = originalPosition.y + (Math.random() - 0.5) * currentIntensity;
      this.camera.position.z = originalPosition.z + (Math.random() - 0.5) * currentIntensity;
    }, 16);
  }

  public zoomCamera(targetFOV: number, duration: number): void {
    const startFOV = this.camera.fov;
    const startTime = Date.now();

    const zoomInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;

      if (elapsed >= duration) {
        this.camera.fov = targetFOV;
        this.camera.updateProjectionMatrix();
        clearInterval(zoomInterval);
        return;
      }

      const progress = elapsed / duration;
      const eased = 1 - Math.pow(1 - progress, 3);

      this.camera.fov = startFOV + (targetFOV - startFOV) * eased;
      this.camera.updateProjectionMatrix();
    }, 16);
  }

  public tetrisZoomEffect(): void {
    console.log('Tetris zoom effect');
    this.zoomCamera(42, 150);

    setTimeout(() => {
      this.zoomCamera(45, 150);
    }, 150);
  }

  public dispose(): void {
    if (this.backgroundParticles) {
      this.backgroundParticles.geometry.dispose();
      (this.backgroundParticles.material as THREE.Material).dispose();
    }
  }
}
