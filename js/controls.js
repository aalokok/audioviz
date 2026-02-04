// ===== INPUT CONTROLS =====

function mousePressed() {
    if (!STATE.audioStarted) {
        startAudio();
        return;
    }
    
    STATE.mouseIsDown = true;
    STATE.mousePosX = mouseX;
    STATE.mousePosY = mouseY;
    
    // Click on progress bar
    if (STATE.trackLoaded && STATE.soundFile && mouseY > height - CONFIG.transportBarHeight) {
        let progressBarW = width - 190;
        if (mouseX >= 20 && mouseX <= 20 + progressBarW) {
            let newPos = (mouseX - 20) / progressBarW;
            STATE.soundFile.jump(newPos * STATE.soundFile.duration());
        }
    }
}

function mouseReleased() {
    STATE.mouseIsDown = false;
}

function mouseMoved() {
    STATE.mousePosX = mouseX;
    STATE.mousePosY = mouseY;
}

function mouseDragged() {
    STATE.mousePosX = mouseX;
    STATE.mousePosY = mouseY;
}

function keyPressed() {
    if (!STATE.audioStarted) {
        startAudio();
        return;
    }
    
    // Space or number keys - change pattern
    if (key === ' ') {
        if (!STATE.audioReactiveBlend) {
            STATE.previousPattern = STATE.currentPattern;
            STATE.currentPattern = (STATE.currentPattern + 1) % CONFIG.numPatterns;
            STATE.transitioning = true;
            STATE.transitionProgress = 0;
        }
    } else if (key >= '1' && key <= '8') {
        STATE.audioReactiveBlend = false;
        STATE.previousPattern = STATE.currentPattern;
        STATE.currentPattern = parseInt(key) - 1;
        STATE.transitioning = true;
        STATE.transitionProgress = 0;
    }
    // O - Open file dialog
    else if (key === 'o' || key === 'O') {
        let input = createFileInput(handleFile);
        input.style('display', 'none');
        input.elt.click();
    }
    // P - Play/Pause
    else if (key === 'p' || key === 'P') {
        if (STATE.trackLoaded && STATE.soundFile) {
            if (STATE.isPlaying) {
                STATE.soundFile.pause();
                STATE.isPlaying = false;
            } else {
                STATE.soundFile.play();
                STATE.isPlaying = true;
            }
        }
    }
    // S - Stop and restart
    else if (key === 's' || key === 'S') {
        if (STATE.trackLoaded && STATE.soundFile) {
            STATE.soundFile.stop();
            STATE.soundFile.play();
            STATE.isPlaying = true;
        }
    }
    // Arrow keys - seek
    else if (keyCode === LEFT_ARROW) {
        if (STATE.trackLoaded && STATE.soundFile) {
            let newTime = max(0, STATE.soundFile.currentTime() - 2);
            STATE.soundFile.jump(newTime);
        }
    } else if (keyCode === RIGHT_ARROW) {
        if (STATE.trackLoaded && STATE.soundFile) {
            let newTime = min(STATE.soundFile.duration(), STATE.soundFile.currentTime() + 2);
            STATE.soundFile.jump(newTime);
        }
    }
    // F - Fullscreen
    else if (key === 'f' || key === 'F') {
        let fs = fullscreen();
        fullscreen(!fs);
    }
    // D - Debug toggle
    else if (key === 'd' || key === 'D') {
        STATE.showDebug = !STATE.showDebug;
    }
    // M - Toggle dark mode
    else if (key === 'm' || key === 'M') {
        STATE.darkMode = !STATE.darkMode;
        updateColorMode();
        console.log("Dark mode:", STATE.darkMode ? "ON" : "OFF");
    }
    // L - Toggle console logging
    else if (key === 'l' || key === 'L') {
        STATE.consoleLogging = !STATE.consoleLogging;
        console.log("Console logging:", STATE.consoleLogging ? "ON" : "OFF");
    }
    // C - Color mode
    else if (key === 'c' || key === 'C') {
        STATE.colorMode = (STATE.colorMode + 1) % 5;
    }
    // G - Toggle freeze glitch
    else if (key === 'g' || key === 'G') {
        STATE.freezeGlitch = !STATE.freezeGlitch;
        if (!STATE.freezeGlitch) {
            background(STATE.backgroundColor);
        }
        console.log("Freeze glitch:", STATE.freezeGlitch ? "ON" : "OFF");
    }
    // A - Toggle audio-reactive blend mode
    else if (key === 'a' || key === 'A') {
        STATE.audioReactiveBlend = !STATE.audioReactiveBlend;
        console.log("Audio-reactive blend:", STATE.audioReactiveBlend ? "ON" : "OFF");
    }
    // +/= - Increase audio sensitivity
    else if (key === '+' || key === '=') {
        STATE.audioSensitivity = min(3.0, STATE.audioSensitivity + 0.1);
        console.log("Audio sensitivity:", STATE.audioSensitivity.toFixed(2));
    }
    // - - Decrease audio sensitivity
    else if (key === '-' || key === '_') {
        STATE.audioSensitivity = max(0.1, STATE.audioSensitivity - 0.1);
        console.log("Audio sensitivity:", STATE.audioSensitivity.toFixed(2));
    }
    // ] - Increase beat sensitivity
    else if (key === ']') {
        if (keyIsDown(SHIFT)) {
            STATE.glitchIntensity = min(1.0, STATE.glitchIntensity + 0.05);
            console.log("Glitch intensity:", STATE.glitchIntensity.toFixed(2));
        } else {
            STATE.beatSensitivity = min(3.0, STATE.beatSensitivity + 0.2);
            console.log("Beat sensitivity:", STATE.beatSensitivity.toFixed(2), "(more sensitive)");
        }
    }
    // [ - Decrease beat sensitivity
    else if (key === '[') {
        if (keyIsDown(SHIFT)) {
            STATE.glitchIntensity = max(0.0, STATE.glitchIntensity - 0.05);
            console.log("Glitch intensity:", STATE.glitchIntensity.toFixed(2));
        } else {
            STATE.beatSensitivity = max(0.3, STATE.beatSensitivity - 0.2);
            console.log("Beat sensitivity:", STATE.beatSensitivity.toFixed(2), "(less sensitive)");
        }
    }
    // T - Faster/slower transitions
    else if (key === 't' || key === 'T') {
        if (key === 'T') {
            STATE.transitionSpeed = max(0.01, STATE.transitionSpeed - 0.01);
            console.log("Transition speed:", STATE.transitionSpeed.toFixed(2), "(slower)");
        } else {
            STATE.transitionSpeed = min(0.2, STATE.transitionSpeed + 0.01);
            console.log("Transition speed:", STATE.transitionSpeed.toFixed(2), "(faster)");
        }
    }
    // R - Reset
    else if (key === 'r' || key === 'R') {
        STATE.audioSensitivity = 0.5;
        STATE.beatSensitivity = 1.0;
        STATE.transitionSpeed = 0.05;
        STATE.colorMode = 0;
        STATE.currentPattern = 0;
        STATE.audioReactiveBlend = true;
        console.log("Reset to defaults");
    }
}

function handleFile(file) {
    if (file.type === 'audio') {
        loadAudioFile(file);
    } else {
        console.error("Not an audio file");
    }
}

function dragOver() {
    // Allow drop
}

function drop(file) {
    if (!STATE.audioStarted) {
        startAudio();
    }
    
    if (file.type === 'audio') {
        loadAudioFile(file);
    }
}
