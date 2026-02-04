# ASCII Blobs - Audio Reactive Visualizer

A p5.js recreation of the openFrameworks ASCII audio visualizer with full FFT analysis, multiple patterns, and interactive controls.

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
- ✅ Low frequencies affect overall pattern scale
- ✅ Mid frequencies create radial effects
- ✅ High frequencies add noise/sparkle
- ✅ Beat detection triggers pulse effects
- ✅ Adjustable audio sensitivity (0.1 - 3.0x)

### Interactivity
- ✅ **Mouse Interaction** - Click and drag to influence the pattern
- ✅ **Pattern Transitions** - Smooth morphing between patterns
- ✅ **Color Modes** - 5 color palettes (grayscale, red, blue, green, purple)
- ✅ **Transport Controls** - Play, pause, seek, progress bar
- ✅ **Debug Display** - Real-time audio analysis visualization

## Keyboard Controls

| Key | Action |
|-----|--------|
| **SPACE** | Next pattern (cycles through all 8) |
| **1-8** | Jump to specific pattern |
| **O** | Open audio file dialog |
| **P** | Play/Pause audio file |
| **S** | Stop and restart from beginning |
| **←/→** | Seek backward/forward 2 seconds |
| **D** | Toggle debug display |
| **C** | Cycle color modes |
| **+/=** | Increase audio sensitivity |
| **-/_** | Decrease audio sensitivity |
| **R** | Reset to defaults (sensitivity 1.5, color 0, pattern 0) |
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
4. **Drag & drop an audio file** or press **O** to load audio
5. **Press SPACE** to cycle through patterns
6. **Adjust sensitivity** with +/- keys

## Files

- `index.html` - HTML structure and styling
- `sketch.js` - Main p5.js sketch with all features
- `README.md` - This file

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
- **Pattern too subtle?** Press **+** to increase audio sensitivity
- **Want smooth audio?** Load a file instead of using mic (less noise)
- **Want chaos?** Try pattern 4 with high sensitivity on loud music
- **Want meditation?** Try pattern 6 (Pulse) with quiet ambient sounds

## Technical Details

- **Grid**: 80x35 ASCII characters
- **Character set**: `@%#*+=-:. ` (10 density levels)
- **FFT**: 512 bins, 0.8 smoothing, Hamming window
- **Frame rate**: 60 FPS (browser dependent)
- **Audio sample rate**: 44100 Hz

## Credits

Recreated from openFrameworks C++ implementation.
Built with p5.js and p5.sound.js.

## License

MIT License - Feel free to modify and share!
