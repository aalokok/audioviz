# ASCII Blobs - Audio Reactive Visualizer

A p5.js recreation of the openFrameworks ASCII audio visualizer with full FFT analysis, multiple patterns, and interactive controls.

**✨ Refactored & Optimized** - Clean, modular codebase with organized file structure for better maintainability.

## Features

### Audio Input
- ✅ **Microphone Input** - Real-time audio capture from system microphone
- ✅ **File Upload** - Drag & drop or select audio files (MP3, WAV, OGG, etc.)
- ✅ **FFT Analysis** - 512-bin FFT with Hamming window
- ✅ **Frequency Band Analysis** - Separate low/mid/high frequency tracking
- ✅ **Beat Detection** - Automatic beat detection with visual response

### Visual Patterns (8 Total)
1. **Balance** - Symmetric sine/cosine waves
2. **Duality** - Split-screen contrasting patterns
3. **Flow** - Circular flow animation
4. **Chaos** - Multi-layered noise patterns
5. **Spiral** - Rotating spiral with pulse
6. **Wave** - Multi-directional wave interference
7. **Pulse** - Concentric rings from center
8. **Vortex** - Rotating vortex with twisted arms

### Audio Reactivity
- ✅ Low frequencies affect overall pattern scale (subtle but visible)
- ✅ Mid frequencies create radial effects (subtle but visible)
- ✅ High frequencies add noise/sparkle (subtle)
- ✅ Beat detection triggers pulse effects
- ✅ Adjustable audio sensitivity (0.1 - 3.0x, default 0.5x for balanced reactivity)

### Interactivity
- ✅ **Beat-Driven Pattern Switching** - Patterns automatically transition on beats! (Press **A**)
  - **Kicks** (bass) → Transition to next pattern
  - **Snares** (mids) → Jump to different pattern
  - **Hi-hats** (highs) → Detected but don't trigger switches (optional)
- ✅ **Freeze Glitch Background** - Audio-reactive monochrome glitchy trailing effect with:
  - Pixel displacement and corruption
  - Scanline corruption on beats
  - All effects scale with audio intensity (Press **G**)
- ✅ **Smooth Transitions** - Patterns fade from one to another, not blended simultaneously
- ✅ **Adjustable Beat Detection** - Fine-tune sensitivity with **[** and **]** keys
- ✅ **Dark Mode** - Toggle between light and dark themes (Press **M**)
- ✅ **Mouse Interaction** - Click and drag to influence the pattern
- ✅ **Color Modes** - 5 color palettes (grayscale, red, blue, green, purple)
- ✅ **Transport Controls** - Play, pause, seek, progress bar
- ✅ **Debug Display** - Real-time beat detection with visual indicators

## Keyboard Controls

| Key | Action |
|-----|--------|
| **A** | Toggle audio-reactive pattern switching (patterns transition on beats!) |
| **[** | Decrease beat sensitivity (fewer beat detections) |
| **]** | Increase beat sensitivity (more beat detections) |
| **Shift+[** | Decrease glitch intensity |
| **Shift+]** | Increase glitch intensity |
| **t** | Faster transitions between patterns |
| **T** | Slower transitions (Shift+t) |
| **SPACE** | Next pattern (cycles through all 8) - disabled in audio-reactive mode |
| **1-8** | Jump to specific pattern (disables audio-reactive mode) |
| **O** | Open audio file dialog |
| **P** | Play/Pause audio file |
| **S** | Stop and restart from beginning |
| **←/→** | Seek backward/forward 2 seconds |
| **D** | Toggle debug display |
| **M** | Toggle dark mode (reverses background/text colors) |
| **L** | Toggle console logging (shows audio values every second) |
| **G** | Toggle freeze glitch background effect |
| **C** | Cycle color modes |
| **+/=** | Increase audio sensitivity |
| **-/_** | Decrease audio sensitivity |
| **R** | Reset to defaults (audio sens: 0.5, beat sens: 1.0, audio-blend ON) |
| **F** | Toggle fullscreen |

## Mouse Controls

- **Click anywhere** - Start audio (first time only)
- **Click & Drag** - Influence pattern with mouse position
- **Click progress bar** - Seek to position in audio file
- **Hover top-right** - Show help menu

## Audio Analysis

The visualizer uses multi-band FFT analysis matching the C++ implementation:

- **Low (Bass)**: Bins 1-7 → Controls overall pattern scale
- **Mid**: Bins 8-29 → Creates radial distance effects
- **High (Treble)**: Bins 30-79 → Adds high-frequency noise/detail

All frequencies are smoothed with configurable smoothing factors for stable visuals.

## Getting Started

1. **Open `index.html`** in a modern web browser (Chrome, Firefox, Edge)
2. **Click anywhere** to start audio
3. **Allow microphone access** when prompted (or skip to use files only)
4. **Drag & drop an audio file** or press **O** to load audio (recommended for better beat detection!)
5. **Press D** to see the debug panel - watch the KICK/SNARE/HI-HAT indicators light up!
6. Patterns automatically switch on beats! (audio-reactive mode ON by default)
7. **Adjust beat detection** with **[** and **]** keys if needed
8. **Press 1-8** to manually select specific patterns instead

## Files

- `index.html` - HTML structure and styling
- `sketch.js` - Main p5.js sketch (setup, draw loop)
- `js/config.js` - Configuration constants and state management
- `js/audio.js` - Audio analysis and beat detection
- `js/patterns.js` - All 8 visual pattern functions
- `js/glitch.js` - Freeze glitch effects
- `js/ui.js` - UI rendering (ASCII art, transport bar, debug panel)
- `js/controls.js` - Keyboard and mouse input handlers
- `README.md` - This file

## Code Organization

The codebase is organized into modular files for better maintainability:

### Core Modules
- **config.js** - All constants, settings, and global state in organized structures
- **audio.js** - Audio input, FFT analysis, and beat detection algorithms
- **patterns.js** - 8 mathematical pattern functions for visual generation
- **glitch.js** - Freeze glitch and corruption effects
- **ui.js** - All drawing functions (ASCII rendering, transport bar, debug panel)
- **controls.js** - All keyboard and mouse input handlers
- **sketch.js** - Main p5.js setup and draw loop

### Benefits
- ✅ Clean separation of concerns
- ✅ Easy to modify or add new patterns
- ✅ Centralized configuration
- ✅ Maintainable and extensible
- ✅ Better readability

## Browser Compatibility

Works best in:
- Chrome/Edge (Chromium) - Recommended
- Firefox
- Safari (may require user gesture for audio)

Requires:
- Modern browser with Web Audio API support
- Microphone permission (optional - can use files only)

## Tips

- **Microphone not working?** Check Windows Sound Settings and increase mic volume
- **Want dark mode?** Press **M** to toggle between light and dark themes - everything adapts automatically!
- **Not detecting beats?** Press **]** to increase beat sensitivity - watch the debug panel (D) to see kick/snare/hi-hat indicators light up
- **Too many pattern changes?** Press **[** to decrease beat sensitivity for calmer transitions
- **Want glitchy visuals?** Press **G** to enable freeze glitch background - creates audio-reactive monochrome trailing and corrupted aesthetics
- **Glitch too subtle/intense?** Press **Shift+[** or **Shift+]** to adjust base glitch intensity (effects scale automatically with audio)
- **Want patterns to sync with music?** Audio-reactive mode is ON by default - kicks and snares trigger smooth transitions to new patterns!
- **Transitions too slow/fast?** Press **t** for faster, **Shift+T** for slower transitions
- **Want more visual reactivity?** Press **+** to increase audio sensitivity (makes patterns more responsive to volume)
- **Want less visual motion?** Press **-** to decrease audio sensitivity (patterns stay cleaner)
- **Want smooth audio?** Load a file instead of using mic (less noise and better beat detection)
- **Want chaos?** Try beat sensitivity 2.0+ with glitch enabled on loud electronic music!
- **Want to see specific patterns?** Press 1-8 to disable auto-switching and lock to one pattern

## Technical Details

- **Grid**: 130x50 ASCII characters (cinematic aspect ratio, responsive)
- **Layout**: Perfectly centered with proper margins, adapts to screen size
- **Character set**: `@%#*+=-:. ` (10 density levels)
- **FFT**: 512 bins, 0.8 smoothing, Hamming window
- **Frame rate**: 60 FPS (browser dependent)
- **Audio sample rate**: 44100 Hz
- **Effects**: Audio-reactive monochrome freeze glitch with pixel displacement
- **Architecture**: Modular ES5 JavaScript with organized file structure

## Credits

Recreated from openFrameworks C++ implementation.
Built with p5.js and p5.sound.js.

## License

MIT License - Feel free to modify and share!
