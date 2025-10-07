// Board dimensions
export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;
export const BOARD_DEPTH = 1;

// Color palette
export const PRIMARY_BG = 0x0A0E27;
export const SECONDARY_BG = 0x1A1F3A;
export const ACCENT_PRIMARY = 0x00D9FF;
export const ACCENT_SECONDARY = 0xFF006E;
export const SUCCESS_COLOR = 0x39FF14;
export const WARNING_COLOR = 0xFFD60A;
export const TEXT_PRIMARY = 0xFFFFFF;
export const TEXT_SECONDARY = 0xB8C5D6;

// Tetromino colors
export const TETROMINO_COLORS = [
  0x00F5FF, // I-piece (Cyan)
  0xFFD700, // O-piece (Gold)
  0x9D4EDD, // T-piece (Purple)
  0x06FFA5, // S-piece (Mint green)
  0xFF0054, // Z-piece (Red)
  0x0066FF, // J-piece (Blue)
  0xFF6B35  // L-piece (Orange)
];

// Camera configuration
export const CAMERA_DEFAULT_POSITION = {
  x: 12,
  y: 20,
  z: 25
};

export const CAMERA_FOV = 45;

// Game speed configuration
export const INITIAL_LEVEL = 1;
export const INITIAL_SPEED = 1000; // milliseconds per cell drop
export const MAX_LEVEL = 15;
export const LINES_PER_LEVEL = 10;

// Calculate drop speed based on level
export const getDropSpeed = (level: number): number => {
  return Math.max(100, 1000 - (level - 1) * 80);
};
