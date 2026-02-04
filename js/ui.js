// ===== UI DRAWING FUNCTIONS =====

function updateColorMode() {
    if (STATE.darkMode) {
        STATE.backgroundColor = CONFIG.darkTheme.background;
        STATE.textColor = CONFIG.darkTheme.text;
    } else {
        STATE.backgroundColor = CONFIG.lightTheme.background;
        STATE.textColor = CONFIG.lightTheme.text;
    }
}

function calculateGridSize() {
    // Calculate to fit nicely with margins
    let availableWidth = width - 80; // 40px margin on each side
    let availableHeight = height - CONFIG.transportBarHeight - 80; // margins
    
    let maxW = floor(availableWidth / CONFIG.charWidth);
    let maxH = floor(availableHeight / CONFIG.charHeight);
    
    // Use default sizes or constrain to screen
    STATE.gridW = min(CONFIG.defaultGridW, maxW);
    STATE.gridH = min(CONFIG.defaultGridH, maxH);
    
    // Ensure minimum
    STATE.gridW = max(STATE.gridW, CONFIG.minGridW);
    STATE.gridH = max(STATE.gridH, CONFIG.minGridH);
}

function drawASCII() {
    let totalWidth = STATE.gridW * CONFIG.charWidth;
    let totalHeight = STATE.gridH * CONFIG.charHeight;
    
    // Center perfectly
    let availableHeight = height - CONFIG.transportBarHeight;
    let offsetX = floor((width - totalWidth) / 2);
    let offsetY = floor((availableHeight - totalHeight) / 2);
    
    let currentColor = getColorForValue(STATE.lowSmoothed);
    fill(currentColor);
    noStroke();
    
    for (let y = 0; y < STATE.gridH; y++) {
        let line = "";
        
        for (let x = 0; x < STATE.gridW; x++) {
            let nx = (x / STATE.gridW) * 60;
            let ny = (y / STATE.gridH) * 35;
            
            // Get pattern value
            let value;
            if (STATE.transitioning) {
                let v1 = getPatternValue(nx, ny, STATE.time, STATE.currentPattern);
                let v2 = getPatternValue(nx, ny, STATE.time, STATE.previousPattern);
                value = lerp(v2, v1, STATE.transitionProgress);
            } else {
                value = getPatternValue(nx, ny, STATE.time, STATE.currentPattern);
            }
            
            // Mouse interaction
            if (STATE.mouseIsDown) {
                let mx = (STATE.mousePosX - offsetX) / CONFIG.charWidth;
                let my = (STATE.mousePosY - offsetY) / CONFIG.charHeight;
                let dx = x - mx;
                let dy = y - my;
                let dist = sqrt(dx * dx + dy * dy);
                let mouseInfluence = exp(-dist * 0.08) * sin(STATE.time * 3);
                value += mouseInfluence * 0.5;
            }
            
            // Audio reactivity
            value *= 1.0 + STATE.lowSmoothed * STATE.audioSensitivity * 0.002;
            
            // Mid frequencies - radial effect
            let cx = STATE.gridW / 2.0;
            let cy = STATE.gridH / 2.0;
            let distFromCenter = sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
            value += sin(distFromCenter * 0.25 - STATE.time * 4) * STATE.midSmoothed * STATE.audioSensitivity * 0.003;
            
            // High frequencies - noise
            if (STATE.highSmoothed > 0.5) {
                value += (random() * 0.4 - 0.2) * (STATE.highSmoothed * 0.002) * STATE.audioSensitivity;
            }
            
            // Beat pulse
            if (STATE.beatIntensity > 0.2) {
                let beatPulse = sin(distFromCenter * 0.3 - STATE.beatIntensity * 10) * STATE.beatIntensity;
                value += beatPulse * 0.3 * STATE.audioSensitivity;
            }
            
            line += getAsciiChar(value);
        }
        
        text(line, offsetX, offsetY + y * CONFIG.charHeight);
    }
}

function drawStartScreen() {
    fill(STATE.darkMode ? 200 : 80);
    textAlign(CENTER, CENTER);
    textSize(16);
    text("Click anywhere to start", width / 2, height / 2 - 40);
    textSize(13);
    text("Press O to load audio file • Microphone active by default", width / 2, height / 2);
    text("Press M for dark mode • Press D for debug", width / 2, height / 2 + 30);
    textSize(11);
    textAlign(LEFT, TOP);
}

function drawTransportBar() {
    let barY = height - CONFIG.transportBarHeight;
    
    if (STATE.darkMode) {
        fill(30, 30, 30);
    } else {
        fill(220, 218, 210);
    }
    noStroke();
    rect(0, barY, width, CONFIG.transportBarHeight);
    
    fill(STATE.darkMode ? 200 : 80);
    let trackDisplay = STATE.trackLoaded ? STATE.currentTrackName : "Microphone mode - Press O to load file";
    text(trackDisplay, 20, barY + 18);
    
    if (STATE.trackLoaded && STATE.soundFile) {
        let progress = STATE.soundFile.currentTime() / STATE.soundFile.duration();
        let progressBarW = width - 190;
        
        fill(STATE.darkMode ? 50 : 200);
        rect(20, barY + 28, progressBarW, 6);
        
        fill(STATE.darkMode ? 180 : 100);
        rect(20, barY + 28, progressBarW * progress, 6);
        
        let currentSec = STATE.soundFile.currentTime();
        let totalSec = STATE.soundFile.duration();
        
        text(formatTime(currentSec) + " / " + formatTime(totalSec), width - 150, barY + 20);
        text(STATE.isPlaying ? "[Playing]" : "[Paused]", width - 150, barY + 38);
    }
}

function drawDebug() {
    fill(STATE.backgroundColor);
    noStroke();
    rect(10, 10, 260, 285);
    
    fill(STATE.darkMode ? 200 : 80);
    if (STATE.audioReactiveBlend) {
        text("Mode: Beat-Driven Switching", 20, 25);
        text("Current: " + CONFIG.patternNames[STATE.currentPattern], 20, 40);
        if (STATE.transitioning) {
            text("→ From: " + CONFIG.patternNames[STATE.previousPattern], 20, 55);
            text("Transition: " + (STATE.transitionProgress * 100).toFixed(0) + "%", 20, 70);
        } else {
            text("Waiting for beat...", 20, 55);
        }
    } else {
        text("Mode: Manual", 20, 25);
        text("Pattern: " + CONFIG.patternNames[STATE.currentPattern], 20, 40);
        text("Press A for Beat-Driven", 20, 55);
    }
    
    // Beat indicators
    let inactiveColor = STATE.darkMode ? 120 : 80;
    fill(STATE.kickDetected ? color(255, 100, 100) : color(inactiveColor));
    text("KICK: " + (STATE.kickDetected ? "●" : "○"), 20, 90);
    fill(STATE.snareDetected ? color(100, 255, 100) : color(inactiveColor));
    text("SNARE: " + (STATE.snareDetected ? "●" : "○"), 120, 90);
    fill(STATE.hihatDetected ? color(100, 200, 255) : color(inactiveColor));
    text("HI-HAT: " + (STATE.hihatDetected ? "●" : "○"), 20, 105);
    
    fill(STATE.darkMode ? 200 : 80);
    text("Low: " + STATE.lowSmoothed.toFixed(1), 20, 125);
    text("Mid: " + STATE.midSmoothed.toFixed(1), 20, 140);
    text("High: " + STATE.highSmoothed.toFixed(1), 20, 155);
    text("Audio Sens: " + STATE.audioSensitivity.toFixed(2) + " (+/-)", 20, 170);
    text("Beat Sens: " + STATE.beatSensitivity.toFixed(2) + " ([/])", 20, 185);
    text("Trans Speed: " + STATE.transitionSpeed.toFixed(2) + " (t/T)", 20, 200);
    text("Glitch: " + (STATE.freezeGlitch ? "ON" : "OFF") + " " + STATE.glitchIntensity.toFixed(2) + " (G)", 20, 215);
    text("Dark Mode: " + (STATE.darkMode ? "ON" : "OFF") + " (M)", 20, 230);
    text("FPS: " + frameRate().toFixed(0), 20, 245);
    
    // Frequency bars
    fill(180, 60, 60);
    rect(20, 260, min(220, STATE.lowSmoothed * 30.0), 4);
    fill(60, 150, 80);
    rect(20, 266, min(220, STATE.midSmoothed * 40.0), 4);
    fill(60, 120, 180);
    rect(20, 272, min(220, STATE.highSmoothed * 50.0), 4);
}

function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) seconds = 0;
    let mins = floor(seconds / 60);
    let secs = floor(seconds % 60);
    return mins + ":" + (secs < 10 ? "0" : "") + secs;
}

function getColorForValue(audioLevel) {
    if (STATE.colorMode === 0) {
        return color(STATE.textColor);
    }
    return color(CONFIG.colorPalettes[STATE.colorMode]);
}
