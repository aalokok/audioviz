// ===== CONFIGURATION AND CONSTANTS =====

const CONFIG = {
    // Visual settings
    chars: "@%#*+=-:. ",
    charWidth: 7,
    charHeight: 11,
    transportBarHeight: 50,
    
    // Grid will be calculated responsively
    defaultGridW: 130,
    defaultGridH: 50,
    minGridW: 60,
    minGridH: 30,
    
    // Audio settings
    fftSmoothing: 0.8,
    fftBins: 512,
    smoothingFactor: 0.2,
    
    // Pattern names
    patternNames: ["balance", "duality", "flow", "chaos", "spiral", "wave", "pulse", "vortex"],
    numPatterns: 8,
    
    // Colors
    colorPalettes: [
        "#333333", // Gray
        "#b43c3c", // Red
        "#3c78b4", // Blue
        "#3c9650", // Green
        "#9664b4"  // Purple
    ],
    
    // Theme colors
    lightTheme: {
        background: "#f0eee6",
        text: "#333333"
    },
    darkTheme: {
        background: "#1a1a1a",
        text: "#e0e0e0"
    }
};

// State object to hold all dynamic variables
const STATE = {
    // Audio
    mic: null,
    soundFile: null,
    fft: null,
    usingMic: true,
    audioStarted: false,
    
    // Audio analysis
    audioRMS: 0,
    audioSmoothed: 0,
    audioPeak: 0,
    audioLowFreq: 0,
    audioMidFreq: 0,
    audioHighFreq: 0,
    lowSmoothed: 0,
    midSmoothed: 0,
    highSmoothed: 0,
    
    // Beat detection
    beatDetected: false,
    beatIntensity: 0,
    lastBeatTime: 0,
    lastLow: 0,
    lastMid: 0,
    lastHigh: 0,
    kickDetected: false,
    snareDetected: false,
    hihatDetected: false,
    
    // Animation
    time: 0,
    animationSpeed: 1.0,
    
    // Patterns
    currentPattern: 0,
    previousPattern: 0,
    transitioning: false,
    transitionProgress: 1.0,
    
    // Mouse
    mousePosX: 0,
    mousePosY: 0,
    prevMousePosX: 0,
    prevMousePosY: 0,
    mouseVelX: 0,
    mouseVelY: 0,
    mouseIsDown: false,
    
    // Visual
    gridW: 130,
    gridH: 50,
    backgroundColor: "#f0eee6",
    textColor: "#333333",
    
    // UI
    trackLoaded: false,
    isPlaying: false,
    currentTrackName: "",
    showDebug: false,
    
    // Settings (user adjustable)
    audioSensitivity: 0.5,
    beatSensitivity: 1.0,
    transitionSpeed: 0.05,
    glitchIntensity: 0.15,
    lastPatternSwitchTime: 0,
    patternLockDuration: 0.5,
    
    // Modes
    audioReactiveBlend: true,
    freezeGlitch: true,
    darkMode: false,
    colorMode: 0,
    consoleLogging: true,
    
    // Debug logging
    lastLogTime: 0,
    logInterval: 1000,
    
    // Glitch
    glitchBuffer: null
};
