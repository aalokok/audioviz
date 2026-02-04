// Audio sources
let mic, soundFile, fft;
let usingMic = true;

// Animation
let time = 0;
let animationSpeed = 1.0;

// Patterns
let currentPattern = 0;
let previousPattern = 0;
let numPatterns = 8;
let transitioning = false;
let transitionProgress = 1.0;
const patternNames = ["balance", "duality", "flow", "chaos", "spiral", "wave", "pulse", "vortex"];

// Audio analysis
let audioRMS = 0;
let audioSmoothed = 0;
let audioPeak = 0;
let audioLowFreq = 0;
let audioMidFreq = 0;
let audioHighFreq = 0;
let lowSmoothed = 0;
let midSmoothed = 0;
let highSmoothed = 0;
let smoothingFactor = 0.2;
let audioSensitivity = 1.5;

// Beat detection
let beatThreshold = 0.15;
let beatDecay = 0.96;
let beatDetected = false;
let beatIntensity = 0;
let lastBeatTime = 0;
let lastLow = 0;

// Mouse
let mousePosX, mousePosY;
let prevMousePosX, prevMousePosY;
let mouseVelX = 0, mouseVelY = 0;
let mouseIsDown = false;

// Visual
const chars = "@%#*+=-:. ";
const gridW = 120, gridH = 50; // Increased from 80x35
let backgroundColor = "#f0eee6";
let textColor = "#333333";

// Colors
let colorMode = 0;
const colorPalettes = [
    "#333333", // Gray
    "#b43c3c", // Red
    "#3c78b4", // Blue
    "#3c9650", // Green
    "#9664b4"  // Purple
];

// UI
let showDebug = true;
let trackLoaded = false;
let isPlaying = false;
let currentTrackName = "";
let audioStarted = false;

function setup() {
    createCanvas(windowWidth, windowHeight);
    textFont('Consolas, Courier New, monospace');
    textSize(11);
    textAlign(LEFT, TOP);
    
    mousePosX = width / 2;
    mousePosY = height / 2;
    prevMousePosX = mousePosX;
    prevMousePosY = mousePosY;
    
    // Don't auto-start audio - wait for user interaction
}

function startAudio() {
    if (audioStarted) return;
    
    userStartAudio();
    mic = new p5.AudioIn();
    mic.start();
    
    fft = new p5.FFT(0.8, 512);
    fft.setInput(mic);
    
    audioStarted = true;
    console.log("Audio started - Microphone active");
}

function loadAudioFile(file) {
    if (!audioStarted) {
        userStartAudio();
        audioStarted = true;
    }
    
    if (soundFile) {
        soundFile.stop();
    }
    
    soundFile = loadSound(file, () => {
        trackLoaded = true;
        currentTrackName = file.name;
        
        // Switch from mic to file
        if (!fft) fft = new p5.FFT(0.8, 512);
        fft.setInput(soundFile);
        usingMic = false;
        
        soundFile.setVolume(1.0);
        soundFile.loop();
        isPlaying = true;
        
        console.log("Loaded:", currentTrackName);
    }, (err) => {
        console.error("Error loading audio:", err);
        currentTrackName = "Error loading file";
    });
}

function draw() {
    background(backgroundColor);
    
    if (!audioStarted) {
        drawStartScreen();
        return;
    }
    
    // Don't show drop zone while visualizing - only show on start screen
    
    analyzeAudio();
    detectBeat();
    
    // Update animation time with audio influence
    let baseSpeed = 0.016 * animationSpeed;
    let audioSpeedMod = 1.0 + (audioSmoothed * 0.001) * audioSensitivity; // Adjusted for new scale
    time += baseSpeed * audioSpeedMod;
    
    // Mouse velocity
    mouseVelX = mousePosX - prevMousePosX;
    mouseVelY = mousePosY - prevMousePosY;
    prevMousePosX = mousePosX;
    prevMousePosY = mousePosY;
    
    // Update transition
    if (transitioning) {
        transitionProgress += 0.05;
        if (transitionProgress >= 1.0) {
            transitionProgress = 1.0;
            transitioning = false;
        }
    }
    
    drawASCII();
    drawTransportBar();
    
    if (showDebug) {
        drawDebug();
    }
}

function analyzeAudio() {
    if (!fft) return;
    
    let spectrum = fft.analyze();
    let waveform = fft.waveform();
    
    // RMS calculation - reduced scaling
    let rmsSum = 0;
    for (let i = 0; i < waveform.length; i++) {
        rmsSum += waveform[i] * waveform[i];
    }
    audioRMS = sqrt(rmsSum / waveform.length) * 500; // Reduced from 50000
    
    // Frequency band analysis (matching C++ scaling)
    let lowSum = 0, midSum = 0, highSum = 0;
    
    // Low: bins 1-7 (bass) - reduced scaling
    for (let i = 1; i < 8 && i < spectrum.length; i++) {
        lowSum += spectrum[i];
    }
    audioLowFreq = (lowSum / 7.0) * 1000; // Reduced from 100000
    
    // Mid: bins 8-29 - reduced scaling
    for (let i = 8; i < 30 && i < spectrum.length; i++) {
        midSum += spectrum[i];
    }
    audioMidFreq = (midSum / 22.0) * 800; // Reduced from 80000
    
    // High: bins 30-79 (treble) - reduced scaling
    for (let i = 30; i < 80 && i < spectrum.length; i++) {
        highSum += spectrum[i];
    }
    audioHighFreq = (highSum / 50.0) * 600; // Reduced from 60000
    
    // Smooth all values
    audioSmoothed = lerp(audioSmoothed, audioRMS, smoothingFactor);
    lowSmoothed = lerp(lowSmoothed, audioLowFreq, smoothingFactor * 0.8);
    midSmoothed = lerp(midSmoothed, audioMidFreq, smoothingFactor);
    highSmoothed = lerp(highSmoothed, audioHighFreq, smoothingFactor * 1.2);
    
    // Peak tracking
    if (audioRMS > audioPeak) audioPeak = audioRMS;
    audioPeak *= 0.999;
    
    // Beat intensity decay
    beatIntensity *= beatDecay;
}

function detectBeat() {
    let currentTime = millis() / 1000;
    let delta = lowSmoothed - lastLow;
    
    // Adjusted thresholds for new scaling
    if (delta > 15.0 && lowSmoothed > 5.0 && (currentTime - lastBeatTime) > 0.1) {
        beatDetected = true;
        beatIntensity = min(1.0, lowSmoothed * 0.01);
        lastBeatTime = currentTime;
    } else {
        beatDetected = false;
    }
    lastLow = lowSmoothed;
}

function drawASCII() {
    let charWidth = 7;
    let charHeight = 11; // Slightly tighter vertical spacing
    let totalWidth = gridW * charWidth;
    let totalHeight = gridH * charHeight;
    let offsetX = (width - totalWidth) / 2;
    let offsetY = (height - 60 - totalHeight) / 2 + charHeight;
    
    let currentColor = getColorForValue(lowSmoothed);
    fill(currentColor);
    noStroke();
    
    for (let y = 0; y < gridH; y++) {
        let line = "";
        
        for (let x = 0; x < gridW; x++) {
            let nx = (x / gridW) * 60;
            let ny = (y / gridH) * 35;
            
            // Get pattern value (with transition)
            let value;
            if (transitioning) {
                let v1 = getPatternValue(nx, ny, time, currentPattern);
                let v2 = getPatternValue(nx, ny, time, previousPattern);
                value = lerp(v2, v1, transitionProgress);
            } else {
                value = getPatternValue(nx, ny, time, currentPattern);
            }
            
            // Mouse interaction
            if (mouseIsDown) {
                let mx = (mousePosX - offsetX) / charWidth;
                let my = (mousePosY - offsetY) / charHeight;
                let dx = x - mx;
                let dy = y - my;
                let dist = sqrt(dx * dx + dy * dy);
                let mouseInfluence = exp(-dist * 0.08) * sin(time * 3);
                value += mouseInfluence * 0.9;
            }
            
            // Audio reactivity - low frequencies (adjusted for new scale)
            value *= 1.0 + lowSmoothed * audioSensitivity * 0.0025;
            
            // Mid frequencies - radial effect (adjusted for new scale)
            let cx = gridW / 2.0;
            let cy = gridH / 2.0;
            let distFromCenter = sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
            value += sin(distFromCenter * 0.25 - time * 4) * midSmoothed * audioSensitivity * 0.0018;
            
            // High frequencies - noise (adjusted for new scale)
            if (highSmoothed > 0.2) {
                value += (random() * 0.4 - 0.2) * (highSmoothed * 0.001) * audioSensitivity;
            }
            
            // Beat pulse
            if (beatIntensity > 0.1) {
                let beatPulse = sin(distFromCenter * 0.3 - beatIntensity * 10) * beatIntensity;
                value += beatPulse * 0.5;
            }
            
            line += getAsciiChar(value);
        }
        
        text(line, offsetX, offsetY + y * charHeight);
    }
}

function drawStartScreen() {
    fill(80);
    textAlign(CENTER, CENTER);
    textSize(16);
    text("Click anywhere to start", width / 2, height / 2 - 40);
    textSize(13);
    text("Press O to load audio file • Microphone active by default", width / 2, height / 2);
    text("Press D for debug • Space to change patterns", width / 2, height / 2 + 30);
    textSize(11);
    textAlign(LEFT, TOP);
}

function drawDropZone() {
    noFill();
    stroke(180, 178, 170);
    strokeWeight(2);
    rectMode(CENTER);
    rect(width / 2, height / 2 - 30, 400, 170);
    rectMode(CORNER);
    strokeWeight(1);
    
    fill(120, 118, 110);
    textAlign(CENTER, CENTER);
    text("Drag & Drop Audio File Here", width / 2, height / 2 - 50);
    text("or click to select file", width / 2, height / 2 - 30);
    text("", width / 2, height / 2 - 10);
    text("Microphone active", width / 2, height / 2 + 10);
    textAlign(LEFT, TOP);
}

function drawTransportBar() {
    let barY = height - 50;
    
    fill(220, 218, 210);
    noStroke();
    rect(0, barY, width, 50);
    
    fill(80);
    let trackDisplay = trackLoaded ? currentTrackName : "Microphone mode - Press O to load file";
    text(trackDisplay, 20, barY + 18);
    
    if (trackLoaded && soundFile) {
        let progress = soundFile.currentTime() / soundFile.duration();
        let progressBarW = width - 190;
        
        fill(200, 198, 190);
        rect(20, barY + 28, progressBarW, 6);
        
        fill(100);
        rect(20, barY + 28, progressBarW * progress, 6);
        
        let currentSec = soundFile.currentTime();
        let totalSec = soundFile.duration();
        
        text(formatTime(currentSec) + " / " + formatTime(totalSec), width - 150, barY + 20);
        text(isPlaying ? "[Playing]" : "[Paused]", width - 150, barY + 38);
    }
}

function drawDebug() {
    fill(backgroundColor);
    noStroke();
    rect(10, 10, 220, 180);
    
    fill(80);
    text("Pattern: " + patternNames[currentPattern], 20, 25);
    text("RMS: " + audioRMS.toFixed(1), 20, 40);
    text("Low (raw): " + audioLowFreq.toFixed(1), 20, 55);
    text("Mid (raw): " + audioMidFreq.toFixed(1), 20, 70);
    text("High (raw): " + audioHighFreq.toFixed(1), 20, 85);
    text("Low (smooth): " + lowSmoothed.toFixed(1), 20, 100);
    text("Mid (smooth): " + midSmoothed.toFixed(1), 20, 115);
    text("High (smooth): " + highSmoothed.toFixed(1), 20, 130);
    text("Sensitivity: " + audioSensitivity.toFixed(1), 20, 145);
    text("FPS: " + frameRate().toFixed(0), 20, 160);
    
    // Frequency bars (adjusted for new scale)
    fill(180, 60, 60);
    rect(20, 165, min(180, lowSmoothed * 1.8), 4);
    fill(60, 150, 80);
    rect(20, 171, min(180, midSmoothed * 2.0), 4);
    fill(60, 120, 180);
    rect(20, 177, min(180, highSmoothed * 2.5), 4);
}

function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) seconds = 0;
    let mins = floor(seconds / 60);
    let secs = floor(seconds % 60);
    return mins + ":" + (secs < 10 ? "0" : "") + secs;
}

function getColorForValue(audioLevel) {
    if (colorMode === 0) {
        let brightness = map(audioLevel, 0, 50, 51, 30);
        return color(brightness);
    }
    return color(colorPalettes[colorMode]);
}

// ===== PATTERN FUNCTIONS =====

function getPatternValue(x, y, t, patternIndex) {
    switch (patternIndex) {
        case 0: return patternBalance(x, y, t);
        case 1: return patternDuality(x, y, t);
        case 2: return patternFlow(x, y, t);
        case 3: return patternChaos(x, y, t);
        case 4: return patternSpiral(x, y, t);
        case 5: return patternWave(x, y, t);
        case 6: return patternPulse(x, y, t);
        case 7: return patternVortex(x, y, t);
        default: return patternBalance(x, y, t);
    }
}

function patternBalance(x, y, t) {
    let cx = 30, cy = 17.5;
    let dx = x - cx;
    let dy = y - cy;
    let dist = sqrt(dx * dx + dy * dy);
    return sin(dx * 0.3 + t * 0.5) * cos(dy * 0.3 + t * 0.3) * sin(dist * 0.1 - t * 0.4);
}

function patternDuality(x, y, t) {
    let cx = 30;
    let left = x < cx ? sin(x * 0.2 + t * 0.3) : 0;
    let right = x >= cx ? cos(x * 0.2 - t * 0.3) : 0;
    return left + right + sin(y * 0.3 + t * 0.2);
}

function patternFlow(x, y, t) {
    let angle = atan2(y - 17.5, x - 30);
    let dist = sqrt((x - 30) * (x - 30) + (y - 17.5) * (y - 17.5));
    return sin(angle * 3 + t * 0.4) * cos(dist * 0.1 - t * 0.3);
}

function patternChaos(x, y, t) {
    let noise1 = sin(x * 0.5 + t) * cos(y * 0.3 - t);
    let noise2 = sin(y * 0.4 + t * 0.5) * cos(x * 0.2 + t * 0.7);
    let noise3 = sin((x + y) * 0.2 + t * 0.8);
    return noise1 * 0.3 + noise2 * 0.3 + noise3 * 0.4;
}

function patternSpiral(x, y, t) {
    let cx = 30, cy = 17.5;
    let dx = x - cx;
    let dy = y - cy;
    let dist = sqrt(dx * dx + dy * dy);
    let angle = atan2(dy, dx);
    let spiral = sin(angle * 4 + dist * 0.3 - t * 2);
    let pulse = sin(dist * 0.2 - t * 1.5) * cos(t * 0.5);
    return spiral * 0.6 + pulse * 0.4;
}

function patternWave(x, y, t) {
    let wave1 = sin(x * 0.15 + t * 0.8) * cos(y * 0.1);
    let wave2 = sin(y * 0.2 - t * 0.6) * cos(x * 0.08);
    let wave3 = sin((x + y) * 0.1 + t * 0.4);
    return wave1 * 0.4 + wave2 * 0.3 + wave3 * 0.3;
}

function patternPulse(x, y, t) {
    let cx = 30, cy = 17.5;
    let dist = sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
    let ring1 = sin(dist * 0.4 - t * 3);
    let ring2 = sin(dist * 0.3 - t * 2 + PI);
    let ring3 = sin(dist * 0.2 - t * 1.5 + HALF_PI);
    let falloff = exp(-dist * 0.03);
    return (ring1 * 0.4 + ring2 * 0.3 + ring3 * 0.3) * (0.5 + falloff * 0.5);
}

function patternVortex(x, y, t) {
    let cx = 30, cy = 17.5;
    let dx = x - cx;
    let dy = y - cy;
    let dist = sqrt(dx * dx + dy * dy);
    let angle = atan2(dy, dx);
    let rotSpeed = 1.0 / (1.0 + dist * 0.05);
    let rotatedAngle = angle + t * rotSpeed * 2;
    let arms = sin(rotatedAngle * 3 + dist * 0.2);
    let twist = cos(rotatedAngle * 5 - dist * 0.15 + t);
    let center = exp(-dist * 0.08);
    return arms * 0.5 + twist * 0.3 + center * 0.2;
}

function getAsciiChar(v) {
    if (v > 0.8) return '@';
    else if (v > 0.6) return '%';
    else if (v > 0.4) return '#';
    else if (v > 0.2) return '*';
    else if (v > 0.0) return '+';
    else if (v > -0.2) return '=';
    else if (v > -0.4) return '-';
    else if (v > -0.6) return ':';
    else if (v > -0.8) return '.';
    else return ' ';
}

// ===== EVENT HANDLERS =====

function mousePressed() {
    if (!audioStarted) {
        startAudio();
        return;
    }
    
    mouseIsDown = true;
    mousePosX = mouseX;
    mousePosY = mouseY;
    
    // Click on progress bar
    if (trackLoaded && soundFile && mouseY > height - 50) {
        let progressBarW = width - 190;
        if (mouseX >= 20 && mouseX <= 20 + progressBarW) {
            let newPos = (mouseX - 20) / progressBarW;
            soundFile.jump(newPos * soundFile.duration());
        }
    }
}

function mouseReleased() {
    mouseIsDown = false;
}

function mouseMoved() {
    mousePosX = mouseX;
    mousePosY = mouseY;
}

function mouseDragged() {
    mousePosX = mouseX;
    mousePosY = mouseY;
}

function keyPressed() {
    if (!audioStarted) {
        startAudio();
        return;
    }
    
    // Space or number keys - change pattern
    if (key === ' ') {
        previousPattern = currentPattern;
        currentPattern = (currentPattern + 1) % numPatterns;
        transitioning = true;
        transitionProgress = 0;
    } else if (key >= '1' && key <= '8') {
        previousPattern = currentPattern;
        currentPattern = parseInt(key) - 1;
        transitioning = true;
        transitionProgress = 0;
    }
    // O - Open file dialog
    else if (key === 'o' || key === 'O') {
        let input = createFileInput(handleFile);
        input.style('display', 'none');
        input.elt.click();
    }
    // P - Play/Pause
    else if (key === 'p' || key === 'P') {
        if (trackLoaded && soundFile) {
            if (isPlaying) {
                soundFile.pause();
                isPlaying = false;
            } else {
                soundFile.play();
                isPlaying = true;
            }
        }
    }
    // S - Stop and restart
    else if (key === 's' || key === 'S') {
        if (trackLoaded && soundFile) {
            soundFile.stop();
            soundFile.play();
            isPlaying = true;
        }
    }
    // Arrow keys - seek
    else if (keyCode === LEFT_ARROW) {
        if (trackLoaded && soundFile) {
            let newTime = max(0, soundFile.currentTime() - 2);
            soundFile.jump(newTime);
        }
    } else if (keyCode === RIGHT_ARROW) {
        if (trackLoaded && soundFile) {
            let newTime = min(soundFile.duration(), soundFile.currentTime() + 2);
            soundFile.jump(newTime);
        }
    }
    // F - Fullscreen
    else if (key === 'f' || key === 'F') {
        let fs = fullscreen();
        fullscreen(!fs);
    }
    // D - Debug toggle
    else if (key === 'd' || key === 'D') {
        showDebug = !showDebug;
    }
    // C - Color mode
    else if (key === 'c' || key === 'C') {
        colorMode = (colorMode + 1) % 5;
    }
    // +/= - Increase sensitivity
    else if (key === '+' || key === '=') {
        audioSensitivity = min(3.0, audioSensitivity + 0.1);
    }
    // - - Decrease sensitivity
    else if (key === '-' || key === '_') {
        audioSensitivity = max(0.1, audioSensitivity - 0.1);
    }
    // R - Reset
    else if (key === 'r' || key === 'R') {
        audioSensitivity = 1.5;
        colorMode = 0;
        currentPattern = 0;
    }
}

function handleFile(file) {
    if (file.type === 'audio') {
        loadAudioFile(file);
    } else {
        console.error("Not an audio file");
    }
}

// Drag and drop
function dragOver() {
    // Allow drop
}

function drop(file) {
    if (!audioStarted) {
        startAudio();
    }
    
    if (file.type === 'audio') {
        loadAudioFile(file);
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}