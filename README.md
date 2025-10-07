# 🎮 3D Tetris

A stunning 3D implementation of the classic Tetris game built with Three.js and TypeScript. Experience the timeless puzzle game with modern 3D graphics, smooth animations, and immersive visual effects.

![3D Tetris](https://img.shields.io/badge/Game-3D%20Tetris-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)
![Three.js](https://img.shields.io/badge/Three.js-0.171-green)
![Vite](https://img.shields.io/badge/Vite-6.0-purple)

## ✨ Features

- **3D Graphics**: Beautiful 3D rendering with Three.js
- **Smooth Animations**: Fluid piece movements and rotations
- **Visual Effects**: Particle effects, lighting, and shadows
- **Responsive Controls**: Keyboard and touch support
- **Score System**: Track your score, level, and lines cleared
- **Local Storage**: High scores persist between sessions
- **Mobile Friendly**: Touch controls for mobile devices
- **Sound Effects**: Audio feedback for game actions

## 🎯 Game Controls

### Keyboard
- **Arrow Left/Right**: Move piece horizontally
- **Arrow Down**: Soft drop
- **Arrow Up / Space**: Rotate piece
- **P**: Pause/Resume game
- **R**: Restart game

### Touch (Mobile)
- **Swipe Left/Right**: Move piece
- **Swipe Down**: Soft drop
- **Tap**: Rotate piece

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/abhishek9871/3DTetris.git

# Navigate to project directory
cd 3DTetris

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:5173` to play the game!

## 🏗️ Build for Production

```bash
# Build the project
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
3DTetris/
├── src/
│   ├── audio/          # Sound management
│   ├── game/           # Core game logic
│   ├── input/          # Input controllers
│   ├── rendering/      # 3D rendering
│   ├── ui/             # UI components
│   ├── utils/          # Utilities
│   └── main.ts         # Entry point
├── index.html
├── package.json
└── vite.config.ts
```

## 🎨 Technologies

- **TypeScript**: Type-safe game logic
- **Three.js**: 3D graphics rendering
- **Vite**: Fast build tool and dev server
- **Web Audio API**: Sound effects

## 🎮 Gameplay

Stack falling tetrominoes to create complete horizontal lines. Clear lines to score points and advance levels. The game speeds up as you progress. Try to achieve the highest score possible!

## 🏆 Scoring

- **Single Line**: 100 points × level
- **Double Lines**: 300 points × level
- **Triple Lines**: 500 points × level
- **Tetris (4 lines)**: 800 points × level

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## 📄 License

MIT License - feel free to use this project for learning or personal use.

## 🙏 Acknowledgments

- Classic Tetris game design
- Three.js community
- TypeScript team

---

Made with ❤️ by [abhishek9871](https://github.com/abhishek9871)
