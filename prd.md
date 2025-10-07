# **Product Requirements Document: 3D Tetris Web Game**

## **Executive Summary**

A frontend-only 3D Tetris game built with TypeScript and Three.js, featuring smooth 3D graphics, intuitive controls, and an engaging user experience. The game runs entirely in the browser with no backend dependencies, targeting modern web browsers with WebGL support.[^2][^3]

## **Technical Stack**

**Core Technologies:**

- TypeScript (strict mode enabled)
- Three.js (v0.175.0+) for 3D rendering
- Vite as build tool for fast development and optimized production builds
- No external physics engine (custom lightweight collision detection)

**Rationale:** Three.js is selected over Babylon.js due to its lighter bundle size (~168KB vs 1.4MB), larger community support (1.8M+ weekly downloads), and sufficient 3D capabilities for this project.[^3][^2]

***

## **Design Specifications**

### **Visual Design**

**Color Palette (Modern 2025 Gaming Aesthetic):**

- **Primary Background:** `#0A0E27` (Deep space blue-black)
- **Secondary Background:** `#1A1F3A` (Darker blue-gray for UI panels)
- **Accent Primary:** `#00D9FF` (Cyan - for active pieces and highlights)
- **Accent Secondary:** `#FF006E` (Hot pink - for buttons and alerts)
- **Success/Score:** `#39FF14` (Neon green)
- **Warning:** `#FFD60A` (Bright yellow)
- **Text Primary:** `#FFFFFF` (White)
- **Text Secondary:** `#B8C5D6` (Light gray-blue)

This palette follows 2025 UI/UX trends emphasizing high contrast, vibrant accents, and immersive 3D elements.[^4][^5][^6]

**Tetromino Colors (3D-rendered with PBR materials):**

- I-piece (straight): `#00F5FF` (Cyan)
- O-piece (square): `#FFD700` (Gold)
- T-piece: `#9D4EDD` (Purple)
- S-piece: `#06FFA5` (Mint green)
- Z-piece: `#FF0054` (Red)
- J-piece: `#0066FF` (Blue)
- L-piece: `#FF6B35` (Orange)

**Typography:**

- **Primary Font:** 'Orbitron' (Google Fonts) for headings and scores
- **Secondary Font:** 'Rajdhani' (Google Fonts) for UI text
- **Fallback:** system-ui, sans-serif


### **3D Scene Configuration**

**Camera Setup:**

- Perspective camera with 45° FOV
- Position: `(12, 20, 25)` looking at game board center
- Smooth orbit controls enabled for optional viewing angle adjustment

**Lighting:**

- Ambient light: `0x404040` at 40% intensity
- Directional light: `0xFFFFFF` from position `(10, 20, 10)` with shadows enabled
- Hemisphere light: Sky `0x87CEEB`, ground `0x1A1F3A` at 30% intensity for atmospheric depth

**Game Board:**

- Dimensions: 10 units wide × 20 units tall × 10 units deep
- Grid structure: Semi-transparent grid lines (`0x00D9FF` at 20% opacity)
- Board frame: Metallic material with `0x1A1F3A` color and subtle emissive glow
- Background: Animated particle system with subtle floating particles for depth

***

## **Game Mechanics**

### **Core Rules**

**Standard Tetris Guidelines Implementation:**

- Board size: 10 columns × 20 rows (standard Tetris)
- Seven tetromino types (I, O, T, S, Z, J, L)
- Piece spawning: Top-center of board (columns 4-5)
- Rotation system: Super Rotation System (SRS) with wall kicks
- Line clearing: Standard horizontal line completion
- Gravity: Progressive speed increase based on level

**Scoring System:**

- Single line: 100 × level
- Double lines: 300 × level
- Triple lines: 500 × level
- Tetris (4 lines): 800 × level
- Soft drop: 1 point per cell
- Hard drop: 2 points per cell

**Level Progression:**

- Starting level: 1
- Speed: 1000ms per cell drop at level 1
- Speed formula: `Math.max(100, 1000 - (level - 1) × 80)` milliseconds
- Level up: Every 10 lines cleared
- Max level: 15


### **Controls**

**Keyboard Controls:**

- `←` (Left Arrow): Move piece left
- `→` (Right Arrow): Move piece right
- `↓` (Down Arrow): Soft drop (faster fall)
- `↑` (Up Arrow) or `X`: Rotate clockwise
- `Z`: Rotate counter-clockwise
- `Space`: Hard drop (instant drop to bottom)
- `P` or `Escape`: Pause/Resume game
- `R`: Restart game (when game over)

**Touch Controls (Mobile):**

- Swipe left/right: Move piece
- Swipe down: Soft drop
- Tap: Rotate clockwise
- Two-finger tap: Rotate counter-clockwise
- Long press: Hard drop


### **Game States**

1. **Menu State**: Initial screen with "Start Game" button and instructions
2. **Playing State**: Active gameplay
3. **Paused State**: Game frozen with resume option
4. **Game Over State**: Final score display with restart option

***

## **User Interface Layout**

### **Main Game Screen**

**Left Panel (250px width):**

- **Title:** "3D TETRIS" (Orbitron, 32px, neon glow effect)
- **Score Display:** Current score (large, prominent)
- **Level Display:** Current level
- **Lines Cleared:** Total lines cleared
- **High Score:** Persistent (localStorage)

**Center Area:**

- 3D game board (primary focus, 60% viewport width)
- Semi-transparent ghost piece showing drop position
- Smooth piece animations (rotation, movement, landing)
- Particle effects on line clear

**Right Panel (250px width):**

- **Next Piece Preview:** 3D rendered preview of next 3 pieces
- **Hold Piece:** Shows held piece (can swap once per piece)
- **Controls Reference:** Minimal icon-based control hints

**Bottom Bar:**

- **Action Buttons:** Pause, Restart, Mute/Unmute (SVG icons)
- **Status Indicator:** "PLAYING" / "PAUSED" / "GAME OVER"


### **Responsive Behavior**

**Desktop (>1024px):** Full three-panel layout
**Tablet (768px-1024px):** Compact side panels, 70% board width
**Mobile (<768px):** Stacked vertical layout, on-screen touch controls overlay

***

## **Technical Implementation Details**

### **File Structure**

```
src/
├── main.ts                 # Entry point, initializes game
├── types/
│   └── index.ts           # TypeScript interfaces and types
├── game/
│   ├── GameEngine.ts      # Main game loop and state management
│   ├── Board.ts           # Game board logic and rendering
│   ├── Piece.ts           # Tetromino class and rotation logic
│   ├── Collision.ts       # Collision detection system
│   └── Scoring.ts         # Score calculation and level progression
├── rendering/
│   ├── SceneManager.ts    # Three.js scene setup and management
│   ├── TetrominoRenderer.ts  # 3D piece rendering with materials
│   ├── BoardRenderer.ts   # Board visualization
│   └── EffectsManager.ts  # Particle effects and animations
├── input/
│   ├── KeyboardController.ts  # Keyboard input handling
│   └── TouchController.ts     # Touch/mobile input handling
├── ui/
│   ├── UIManager.ts       # DOM-based UI overlay management
│   ├── MenuScreen.ts      # Start menu screen
│   └── GameOverScreen.ts  # Game over screen
├── audio/
│   └── SoundManager.ts    # Audio management (Web Audio API)
├── utils/
│   ├── Storage.ts         # localStorage wrapper for high scores
│   └── Constants.ts       # Game constants and configurations
└── styles/
    └── main.css          # Global styles for UI overlay
```


### **Performance Optimizations**

- **Object Pooling:** Reuse Three.js geometries and materials
- **Instanced Rendering:** Use `InstancedMesh` for tetromino blocks
- **Frame Rate Target:** Maintain 60 FPS on devices with 30 FPS fallback
- **Lazy Loading:** Load audio assets on user interaction
- **Bundle Optimization:** Tree-shaking unused Three.js modules

***

## **Sprint Breakdown**

### **SPRINT 1: Core 3D Foundation \& Scene Setup**

**Goal:** Establish Three.js environment with basic 3D game board visualization

**Deliverables:**

1. **Project Setup (main.ts, vite.config.ts)**
    - Initialize Vite + TypeScript project
    - Install Three.js dependencies
    - Configure TypeScript with strict mode
    - Setup development server with HMR
2. **SceneManager.ts Implementation**
    - Create Three.js scene, camera, and renderer
    - Implement lighting system (ambient, directional, hemisphere)
    - Setup responsive canvas that fills viewport
    - Add window resize handler with debouncing
    - Implement animation loop using `requestAnimationFrame`
3. **BoardRenderer.ts Implementation**
    - Create 3D game board structure (10×20 grid)
    - Render grid lines with semi-transparent material
    - Create board frame with metallic material and emissive properties
    - Position board in 3D space at origin
    - Add board dimensions: width=10, height=20, depth=1
4. **Basic Camera Controls**
    - Implement orbit controls for camera (optional feature)
    - Set camera default position `(12, 20, 25)`
    - Limit orbit range to keep board visible
5. **Constants.ts Setup**
    - Define all game constants (board dimensions, colors, speeds)
    - Export color palette as hex values
    - Define tetromino shapes as 2D arrays

**Acceptance Criteria:**

- Empty 3D game board renders correctly in browser
- Grid lines are visible and properly spaced
- Scene has proper lighting (visible depth and shadows)
- Canvas responsively resizes with window
- No console errors, TypeScript compiles without warnings
- Camera can orbit around board (if controls implemented)

***

### **SPRINT 2: Tetromino Rendering \& Basic Movement**

**Goal:** Implement 3D tetromino pieces with movement and rotation logic

**Deliverables:**

1. **Types Definition (types/index.ts)**

```typescript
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
```

2. **Piece.ts Implementation**
    - Define all 7 tetromino shapes as 4×4 matrices
    - Create Piece class with properties: shape, position, rotation, color
    - Implement rotation methods: `rotateClockwise()`, `rotateCounterClockwise()`
    - Implement Super Rotation System (SRS) with 5 wall kick tests per rotation
    - Add methods: `moveLeft()`, `moveRight()`, `moveDown()`
    - Create piece factory function: `createRandomPiece()`
3. **TetrominoRenderer.ts Implementation**
    - Create 3D block geometry (0.95×0.95×0.95 units with rounded edges)
    - Implement PBR materials for each tetromino color with properties:
        - Metalness: 0.3
        - Roughness: 0.4
        - Emissive: same as base color at 0.1 intensity
    - Use `InstancedMesh` for performance (each piece = 4 blocks)
    - Implement `renderPiece(piece: Piece)` method
    - Add subtle edge highlighting using `EdgesGeometry`
4. **Board.ts Implementation**
    - Initialize 10×20 2D array for board state
    - Implement `canPlacePiece(piece: Piece): boolean` collision check
    - Implement `placePiece(piece: Piece): void` to lock piece to board
    - Implement `checkLines(): number[]` to detect completed lines
    - Implement `clearLines(lineIndices: number[]): void` to remove lines
    - Update board state array after each operation
5. **Collision.ts Implementation**
    - Create `checkCollision(piece: Piece, board: Board, offsetX: number, offsetY: number): boolean`
    - Check boundaries (walls, floor, ceiling)
    - Check overlap with placed blocks on board
    - Return true if collision detected
6. **KeyboardController.ts (Basic)**
    - Setup event listeners for arrow keys
    - Implement piece movement (left, right, down)
    - Implement rotation on Up arrow key press
    - Add keyboard repeat delay (initial: 170ms, repeat: 50ms)

**Acceptance Criteria:**

- Random tetromino spawns at top-center of board
- Piece moves left/right/down with arrow keys
- Piece rotates with Up arrow, follows SRS rotation system
- Piece cannot move through walls or floor
- Piece renders in 3D with proper materials and lighting
- All 7 piece types render with distinct colors
- No visual glitches or z-fighting

***

### **SPRINT 3: Game Logic, Scoring \& State Management**

**Goal:** Implement complete game mechanics including gravity, line clearing, and scoring

**Deliverables:**

1. **GameEngine.ts Implementation**
    - Create GameEngine class as singleton
    - Implement game state machine (Menu, Playing, Paused, GameOver)
    - Initialize game state with `initGame()` method
    - Implement main game loop with fixed timestep:

```typescript
private update(deltaTime: number): void {
  this.accumulator += deltaTime;
  while (this.accumulator >= this.fixedTimeStep) {
    this.fixedUpdate();
    this.accumulator -= this.fixedTimeStep;
  }
}
```

    - Implement gravity system with progressive speed
    - Auto-drop piece based on current level speed
    - Handle piece locking with 500ms delay after collision
    - Spawn new piece after current piece locks
    - Check game over condition (new piece collides immediately)
2. **Scoring.ts Implementation**
    - Calculate score based on lines cleared:
        - 1 line: 100 × level
        - 2 lines: 300 × level
        - 3 lines: 500 × level
        - 4 lines: 800 × level
    - Add soft drop bonus: 1 point per cell
    - Add hard drop bonus: 2 points per cell
    - Implement level progression: `level = Math.floor(linesCleared / 10) + 1`
    - Calculate drop speed: `Math.max(100, 1000 - (level - 1) × 80)`
    - Cap max level at 15
3. **Next Piece Queue System**
    - Implement 7-bag randomizer algorithm:
        - Create array with one of each piece type
        - Shuffle using Fisher-Yates algorithm
        - Ensure no piece repeats more than 2 times in 7 pieces
    - Maintain queue of next 3 pieces
    - Generate new bag when queue depletes
4. **Hold Piece Feature**
    - Implement `holdPiece()` function
    - Swap current piece with held piece
    - Restrict to one hold per piece spawn
    - Reset hold restriction when new piece spawns
5. **Enhanced Collision \& Line Clearing**
    - Implement complete row detection algorithm
    - Add line clear animation (800ms duration):
        - Flash effect (3 pulses at 200ms intervals)
        - Scale down animation (200ms)
    - Update board state after clearing
    - Shift rows down after clear
6. **KeyboardController.ts (Complete)**
    - Add Space key for hard drop
    - Add Z key for counter-clockwise rotation
    - Add C key for hold piece
    - Add P/Escape for pause
    - Implement key state tracking to prevent repeat actions
    - Add visual feedback on key press (subtle board shake)

**Acceptance Criteria:**

- Pieces automatically drop based on level speed
- Lines clear when completely filled
- Score updates correctly for all clearing combinations
- Level increases every 10 lines
- Game over triggers when new piece can't spawn
- Hold piece functionality works correctly
- Next 3 pieces display correctly
- Gravity speed increases with level
- All keyboard controls functional
- No piece duplication or missing pieces

***

### **SPRINT 4: Visual Enhancements \& Effects**

**Goal:** Add polish with animations, particle effects, and ghost piece

**Deliverables:**

1. **EffectsManager.ts Implementation**
    - Create particle system using Three.js `Points`
    - Implement line clear explosion effect:
        - 50 particles spawn from cleared line center
        - Particles: small cubes (0.2×0.2×0.2)
        - Colors match cleared blocks
        - Velocity: random outward direction
        - Lifespan: 1000ms with fade-out
        - Gravity applied to particles
    - Implement piece lock effect:
        - Brief flash of piece (150ms)
        - Subtle impact wave emanating from piece
    - Implement game over effect:
        - Board fade to red tint (500ms transition)
        - All pieces flash red sequentially from bottom to top
2. **Ghost Piece Implementation**
    - Calculate ghost piece position (lowest valid position)
    - Render ghost piece with same shape as current piece
    - Ghost material properties:
        - Same color as current piece
        - Opacity: 0.2
        - Transparent: true
        - Wireframe overlay for visibility
    - Update ghost position in real-time as piece moves
    - Don't render ghost if piece is at ghost position
3. **Animation System**
    - Implement smooth piece movement (50ms tween):
        - Linear interpolation for position changes
        - No animation for hard drop (instant)
    - Implement rotation animation (100ms):
        - Rotate around piece center
        - Quaternion-based rotation for smooth transitions
    - Implement line clear row collapse (300ms):
        - Smooth drop animation for rows above cleared lines
    - Implement piece spawn animation (200ms):
        - Fade in from transparent
        - Scale from 0.5 to 1.0
4. **Background Enhancements**
    - Add animated particle background:
        - 200 small particles floating randomly
        - Particle color: `0x00D9FF` at 10% opacity
        - Slow upward drift with horizontal sine wave motion
        - Boundaries: keep particles within view
    - Add subtle gradient vignette effect to scene
    - Implement dynamic lighting adjustment based on game state:
        - Playing: Normal brightness
        - Paused: Reduced brightness (0.5)
        - Game Over: Red tint overlay
5. **Camera Animations**
    - Implement camera shake on hard drop (50ms, amplitude: 0.2)
    - Implement camera zoom effect on Tetris (4 lines) clear (300ms)
    - Smooth camera interpolation for any position changes
6. **Performance Optimization**
    - Implement object pooling for particles (max 500 particles)
    - Reuse geometries and materials across instances
    - Dispose of unused Three.js objects properly
    - Implement frustum culling for off-screen particles
    - Monitor frame rate and reduce particle count if FPS < 30

**Acceptance Criteria:**

- Ghost piece renders correctly and updates in real-time
- Line clear effects play smoothly without frame drops
- Particle effects are visible and performant
- All animations complete within specified durations
- No memory leaks (monitor DevTools over 5-minute gameplay)
- Maintains 60 FPS on mid-range hardware (tested on Intel integrated graphics)
- Visual feedback present for all user actions
- Game state transitions (paused, game over) have visual indicators

***

### **SPRINT 5: UI, Audio \& Polish**

**Goal:** Complete UI overlay, add audio, implement mobile support, and finalize game

**Deliverables:**

1. **UIManager.ts Implementation**
    - Create DOM-based UI overlay using HTML/CSS
    - Implement responsive layout with CSS Grid:

```css
.game-container {
  display: grid;
  grid-template-columns: 250px 1fr 250px;
  grid-template-rows: auto 1fr auto;
  gap: 20px;
  padding: 20px;
}
```

    - Update score, level, lines display in real-time
    - Format score with thousand separators: `123,456`
    - Implement high score tracking with localStorage
    - Show "NEW HIGH SCORE!" animation when achieved (pulse effect)
2. **MenuScreen.ts Implementation**
    - Create start menu HTML structure
    - Elements:
        - Title: "3D TETRIS" with neon glow CSS animation
        - Start button (large, prominent, hover effects)
        - High score display
        - Controls legend (collapsible)
        - Settings: difficulty selection (if time allows)
    - Add CSS transitions and hover states:
        - Button hover: scale(1.05) with neon border glow
        - Smooth fade-in animation (500ms) on mount
    - Implement keyboard support: Enter to start
3. **GameOverScreen.ts Implementation**
    - Create game over HTML structure
    - Display final score with animation
    - Show "HIGH SCORE" badge if applicable
    - Show stats: level reached, total lines, time played
    - Buttons: "Restart" and "Main Menu"
    - Add CSS animations: slide up from bottom (400ms)
4. **SoundManager.ts Implementation**
    - Initialize Web Audio API context
    - Create oscillator-based sounds (no external audio files):
        - **Move/Rotate:** Short beep (440Hz, 50ms)
        - **Line Clear:** Rising tone sweep (440Hz → 880Hz, 200ms)
        - **Tetris (4 lines):** Victory chord sequence (300ms)
        - **Hard Drop:** Thud effect (100Hz, 100ms)
        - **Level Up:** Ascending arpeggio (400ms)
        - **Game Over:** Descending tone (880Hz → 220Hz, 500ms)
    - Background music: Simple looping melody using oscillators
        - 16-bar loop in C major
        - Tempo: 120 BPM
        - Instruments: square wave + triangle wave
    - Implement mute/unmute toggle with localStorage persistence
    - Add volume control (0-100%)
    - Ensure audio plays only after user interaction (browser policy)
5. **TouchController.ts Implementation**
    - Implement touch event handlers:
        - `touchstart`, `touchmove`, `touchend`
    - Swipe detection with minimum distance threshold (50px)
    - Tap detection (touch duration < 200ms)
    - Long press detection (touch duration > 500ms)
    - Two-finger gesture detection for rotate counter-clockwise
    - Create on-screen control overlay (mobile only):
        - Semi-transparent control buttons
        - D-pad for movement (left, right, down)
        - Rotation buttons (CW, CCW)
        - Drop button
    - Add visual feedback on touch (button press animation)
6. **Storage.ts Implementation**
    - Create wrapper for localStorage with error handling
    - Save high score: `setHighScore(score: number)`
    - Load high score: `getHighScore(): number`
    - Save settings: volume, control preferences
    - Implement data versioning for future updates
    - Handle localStorage quota exceeded error gracefully
7. **Responsive Design Implementation (main.css)**
    - Desktop layout (>1024px): Three-panel grid layout
    - Tablet layout (768px-1024px):

```css
@media (max-width: 1024px) {
  .game-container {
    grid-template-columns: 200px 1fr 200px;
  }
}
```

    - Mobile layout (<768px):

```css
@media (max-width: 768px) {
  .game-container {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr auto;
  }
  .side-panels {
    flex-direction: row;
    justify-content: space-around;
  }
  .touch-controls {
    display: block;
  }
}
```

    - Portrait vs landscape detection
    - Suggest landscape orientation on mobile (CSS message overlay)
8. **Final Polish**
    - Add loading screen with progress indicator
    - Implement pause screen overlay with semi-transparent backdrop
    - Add transition animations between game states (fade, slide)
    - Implement combo system:
        - Track consecutive line clears within 5 seconds
        - Display "COMBO x2", "COMBO x3" with animation
        - Bonus points for combos
    - Add keyboard shortcuts help (press '?' to toggle)
    - Implement screen shake on piece lock
    - Add piece count statistics (how many of each type spawned)
    - Create 404/error handling for any edge cases
9. **Testing \& Bug Fixes**
    - Cross-browser testing (Chrome, Firefox, Safari, Edge)
    - Mobile device testing (iOS Safari, Chrome Android)
    - Performance testing (FPS monitoring)
    - Memory leak testing (extended gameplay session)
    - Edge case testing: rapid input, simultaneous key presses
    - Fix any visual glitches, z-index issues
    - Ensure accessibility: keyboard-only navigation possible
    - Add proper ARIA labels for screen readers
10. **Build \& Deployment Preparation**
    - Configure Vite for production build
    - Optimize bundle size: code splitting, tree-shaking
    - Generate source maps for debugging
    - Add meta tags for social sharing (Open Graph)
    - Create README.md with setup and build instructions
    - Add MIT license file
    - Configure for static hosting (Netlify, Vercel, GitHub Pages)

**Acceptance Criteria:**

- Complete UI overlay functions correctly
- All sound effects play at appropriate times
- Background music loops seamlessly
- High score persists across browser sessions
- Touch controls work on mobile devices (tested on iOS and Android)
- Game is fully responsive on all screen sizes
- No console errors or warnings
- Game loads in < 3 seconds on typical broadband connection
- All game states (menu, playing, paused, game over) render correctly
- Keyboard shortcuts work consistently
- Accessibility features implemented (ARIA, keyboard navigation)
- Production build optimized and ready for deployment
- Cross-browser compatibility verified

***

## **Non-Functional Requirements**

### **Performance**

- Maintain 60 FPS during gameplay on hardware from 2020+
- Initial load time < 3 seconds on 10 Mbps connection
- Bundle size < 800KB (gzipped)
- Memory usage < 150MB during extended gameplay


### **Browser Compatibility**

- Chrome 100+
- Firefox 100+
- Safari 15+
- Edge 100+
- Mobile browsers: iOS Safari 15+, Chrome Android 100+


### **Accessibility**

- Keyboard-only navigation support
- ARIA labels for screen readers
- Sufficient color contrast (WCAG AA compliance)
- Reduced motion option (disable animations if `prefers-reduced-motion`)


### **Security**

- No external API calls (fully offline-capable)
- Content Security Policy headers configured
- No localStorage of sensitive data

***

## **Success Metrics**

**Technical Metrics:**

- Zero critical bugs in production
- < 1% crash rate
- Average session duration > 5 minutes
- 60 FPS maintained in 95% of sessions

**User Experience Metrics:**

- Game loads successfully on first try (99%+)
- Controls respond within 16ms (60 FPS frame)
- Audio plays without glitches or pops
- High score saving success rate: 100%

***

## **Implementation Notes for AI Coding Tool**

Each sprint should be implemented sequentially. When implementing:

1. **Follow TypeScript strict mode** - no `any` types unless absolutely necessary
2. **Comment complex algorithms** - especially SRS rotation and collision detection
3. **Use meaningful variable names** - prefer clarity over brevity
4. **Implement error handling** - wrap risky operations in try-catch
5. **Dispose Three.js resources** - call `.dispose()` on geometries, materials, textures
6. **Test edge cases** - rapid input, window resize during gameplay, pause during animations
7. **Optimize render loop** - only update what changed, don't recreate objects every frame
8. **Use requestAnimationFrame** - never use setInterval for game loop
9. **Implement proper cleanup** - remove event listeners on component unmount
10. **Follow the file structure** - maintain organization as specified

**Each sprint should be independently testable** - implement placeholder UI or debug overlays in earlier sprints if needed for testing.

***

This PRD provides all technical specifications, design details, game mechanics, and implementation guidelines necessary for an AI coding tool to implement the 3D Tetris game sprint by sprint.