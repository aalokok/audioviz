// ===== MAIN SKETCH =====
// ASCII Audio Visualizer - Refactored and Organized

function setup() {
    createCanvas(windowWidth, windowHeight);
    textFont('Consolas, Courier New, monospace');
    textSize(11);
    textAlign(LEFT, TOP);
    
    // Create off-screen buffer for glitch effects
    STATE.glitchBuffer = createGraphics(width, height);
    STATE.glitchBuffer.textFont('Consolas, Courier New, monospace');
    STATE.glitchBuffer.textSize(11);
    STATE.glitchBuffer.textAlign(LEFT, TOP);
    
    // Calculate responsive grid size
    calculateGridSize();
    
    // Initialize mouse position
    STATE.mousePosX = width / 2;
    STATE.mousePosY = height / 2;
    STATE.prevMousePosX = STATE.mousePosX;
    STATE.prevMousePosY = STATE.mousePosY;
}

function draw() {
    if (!STATE.audioStarted) {
        background(STATE.backgroundColor);
        drawStartScreen();
        return;
    }
    
    // Background effects
    if (STATE.freezeGlitch) {
        drawFreezeGlitch();
    } else {
        background(STATE.backgroundColor);
    }
    
    // Audio analysis
    analyzeAudio();
    detectBeat();
    
    // Console logging
    if (STATE.consoleLogging) {
        let currentTime = millis();
        if (currentTime - STATE.lastLogTime > STATE.logInterval) {
            console.log("=== AUDIO VALUES ===");
            console.log("Low:", STATE.lowSmoothed.toFixed(2), "| Mid:", STATE.midSmoothed.toFixed(2), "| High:", STATE.highSmoothed.toFixed(2));
            console.log("Sensitivity:", STATE.audioSensitivity.toFixed(2));
            console.log("Kicks:", STATE.kickDetected ? "🥁" : "-", "| Snares:", STATE.snareDetected ? "🥁" : "-", "| Hi-hats:", STATE.hihatDetected ? "🥁" : "-");
            console.log("Beat Intensity:", STATE.beatIntensity.toFixed(2));
            console.log("Current Pattern:", CONFIG.patternNames[STATE.currentPattern]);
            if (STATE.transitioning) {
                console.log("→ Transitioning from:", CONFIG.patternNames[STATE.previousPattern], "| Progress:", (STATE.transitionProgress * 100).toFixed(0) + "%");
            }
            console.log("-------------------");
            STATE.lastLogTime = currentTime;
        }
    }
    
    // Update animation time
    let baseSpeed = 0.016 * STATE.animationSpeed;
    let audioSpeedMod = 1.0 + (STATE.audioSmoothed * 0.01) * STATE.audioSensitivity;
    STATE.time += baseSpeed * audioSpeedMod;
    
    // Mouse velocity
    STATE.mouseVelX = STATE.mousePosX - STATE.prevMousePosX;
    STATE.mouseVelY = STATE.mousePosY - STATE.prevMousePosY;
    STATE.prevMousePosX = STATE.mousePosX;
    STATE.prevMousePosY = STATE.mousePosY;
    
    // Update transition
    if (STATE.transitioning) {
        STATE.transitionProgress += STATE.transitionSpeed;
        if (STATE.transitionProgress >= 1.0) {
            STATE.transitionProgress = 1.0;
            STATE.transitioning = false;
        }
    }
    
    // Draw ASCII art
    drawASCII();
    
    // Draw UI
    drawTransportBar();
    
    if (STATE.showDebug) {
        drawDebug();
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    calculateGridSize();
    
    // Recreate glitch buffer at new size
    if (STATE.glitchBuffer) {
        STATE.glitchBuffer.remove();
    }
    STATE.glitchBuffer = createGraphics(width, height);
    STATE.glitchBuffer.textFont('Consolas, Courier New, monospace');
    STATE.glitchBuffer.textSize(11);
    STATE.glitchBuffer.textAlign(LEFT, TOP);
}
