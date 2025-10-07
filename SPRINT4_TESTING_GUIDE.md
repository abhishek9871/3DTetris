# Sprint 4 Testing Guide

## How to Test Sprint 4 Features

### Starting the Game
```bash
npm run dev
```
Then open your browser to the URL shown (typically http://localhost:5173)

## Visual Effects to Test

### 1. Ghost Piece 👻
**What to look for:**
- Semi-transparent outline showing where piece will land
- Updates in real-time as you move left/right
- Updates when you rotate the piece
- Disappears when piece is already at the bottom

**How to test:**
- Move piece with arrow keys ← →
- Rotate with ↑ or Z/X keys
- Watch the ghost piece follow your movements

### 2. Particle Effects ✨

#### Line Clear Explosion
**What to look for:**
- Cyan particles explode outward when you clear a line
- Particles have upward velocity with gravity
- Particles fade out over 1 second

**How to test:**
- Fill a complete row
- Watch for cyan particle burst

#### Piece Lock Effect
**What to look for:**
- Small particle burst when piece locks in place
- Particles match the piece color
- Quick flash effect

**How to test:**
- Let a piece fall and lock
- Or use Space for hard drop

#### Game Over Cascade
**What to look for:**
- Red particles cascade from bottom to top
- 50ms delay between each row
- Creates dramatic effect

**How to test:**
- Stack pieces to the top
- Let a piece spawn in an occupied space

### 3. Camera Effects 📷

#### Camera Shake
**What to look for:**
- Brief shake when using hard drop
- 50ms duration
- Intensity of 0.2

**How to test:**
- Press Space to hard drop a piece
- Watch for subtle camera shake

#### Tetris Zoom
**What to look for:**
- Camera zooms in slightly (FOV 45° → 42°)
- Then zooms back out (42° → 45°)
- Total duration: 300ms

**How to test:**
- Clear 4 lines at once (Tetris)
- Watch for zoom effect
- Check console for "Tetris zoom effect" message

### 4. Background Particles 🌟
**What to look for:**
- 200 cyan particles floating in background
- Slow upward drift
- Sine wave horizontal motion
- Continuous animation

**How to test:**
- Look at the background while playing
- Particles should be subtly moving

### 5. Dynamic Lighting 💡

#### Playing State
**What to look for:**
- Normal brightness
- White/neutral lighting

**How to test:**
- Start game and observe lighting

#### Paused State
**What to look for:**
- Dimmed lighting (50% intensity)
- Darker atmosphere

**How to test:**
- Press P or Escape to pause
- Notice lighting dims

#### Game Over State
**What to look for:**
- Red tint to ambient light
- Reduced brightness (70% intensity)
- Ominous atmosphere

**How to test:**
- Trigger game over
- Notice red lighting

### 6. Performance Monitoring 📊

**What to look for:**
- Console logs FPS every second
- "FPS: XX" messages
- Quality reduction if FPS drops below 30

**How to test:**
- Open browser console (F12)
- Watch for FPS logs
- If FPS < 30, you'll see "Particle quality reduced to XX%"

## Console Messages to Verify

Open browser console (F12) and look for these messages:

### On Game Start:
```
EffectsManager initialized
Starting 3D Tetris...
SceneManager initialized successfully
Game started
```

### During Gameplay:
```
FPS: 60
Piece spawned: T
Moved T-piece left to (3, 18)
Rotated T-piece clockwise to rotation 1
```

### On Line Clear:
```
Line cleared: 1 lines
Line clear explosion created: 5
Score: 100
```

### On Hard Drop:
```
Camera shake triggered
Score: 150
Piece lock effect created
```

### On Tetris (4 lines):
```
Line cleared: 4 lines
Line clear explosion created: 3
Line clear explosion created: 4
Line clear explosion created: 5
Line clear explosion created: 6
Tetris zoom effect
Score: 800
```

### On Game Over:
```
Game Over - Final Score: 1500
Game over effect triggered
```

### If Performance Drops:
```
FPS: 28
Particle quality reduced to 90%
```

## Keyboard Controls Reminder

- **← →** - Move piece left/right
- **↓** - Soft drop (faster fall)
- **↑ or X** - Rotate clockwise
- **Z** - Rotate counter-clockwise
- **Space** - Hard drop (instant drop + camera shake)
- **C** - Hold piece
- **P or Escape** - Pause/Resume
- **R** - Restart (when game over)

## Expected Performance

### Modern Hardware (2020+):
- 60 FPS consistently
- All effects at 100% quality
- Smooth animations

### Mid-Range Hardware (2015-2020):
- 45-60 FPS
- May reduce to 70-90% quality
- Still smooth gameplay

### Older Hardware (<2015):
- 30-45 FPS
- May reduce to 30-50% quality
- Playable but fewer particles

## Troubleshooting

### No Visual Effects?
- Check browser console for errors
- Ensure WebGL is supported
- Try refreshing the page

### Low FPS?
- Close other browser tabs
- Check if hardware acceleration is enabled
- System will automatically reduce particle quality

### Ghost Piece Not Showing?
- Make sure piece isn't already at the bottom
- Ghost only shows when there's space below

### Particles Not Visible?
- Check if quality was reduced due to low FPS
- Particles are cyan/red and may be subtle
- Look carefully during line clears

## Success Criteria

✅ Ghost piece visible and updates smoothly
✅ Particles appear on line clear (cyan)
✅ Particles appear on piece lock (colored)
✅ Camera shakes on hard drop
✅ Camera zooms on Tetris (4 lines)
✅ Background particles floating
✅ Lighting changes with game state
✅ FPS logged to console every second
✅ No console errors
✅ Smooth 60 FPS (or graceful degradation)

## Advanced Testing

### Memory Leak Test:
1. Play for 5+ minutes
2. Clear many lines
3. Check browser memory usage (shouldn't increase significantly)
4. Verify particle pool is working (max 500 particles)

### Performance Stress Test:
1. Clear multiple lines rapidly
2. Use hard drop repeatedly
3. Trigger game over multiple times
4. FPS should remain stable or reduce quality gracefully

### Visual Quality Test:
1. Observe particle fade-out (should be smooth)
2. Check ghost piece transparency (20% opacity)
3. Verify camera effects are smooth (no jitter)
4. Background particles should move organically

## Reporting Issues

If you find any issues, note:
1. Browser and version
2. Hardware specs (GPU)
3. FPS at time of issue
4. Console error messages
5. Steps to reproduce

## Next Steps

After verifying Sprint 4 works correctly:
- Sprint 5 will add UI overlays (score, next piece, etc.)
- Sprint 6 will add audio system
- Sprint 7 will add mobile controls

Enjoy the enhanced 3D Tetris experience! 🎮✨
