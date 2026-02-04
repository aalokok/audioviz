// ===== AUDIO ANALYSIS AND BEAT DETECTION =====

function startAudio() {
    if (STATE.audioStarted) return;
    
    userStartAudio();
    STATE.mic = new p5.AudioIn();
    STATE.mic.start();
    
    STATE.fft = new p5.FFT(CONFIG.fftSmoothing, CONFIG.fftBins);
    STATE.fft.setInput(STATE.mic);
    
    STATE.audioStarted = true;
    console.log("Audio started - Microphone active");
}

function loadAudioFile(file) {
    if (!STATE.audioStarted) {
        userStartAudio();
        STATE.audioStarted = true;
    }
    
    if (STATE.soundFile) {
        STATE.soundFile.stop();
    }
    
    STATE.soundFile = loadSound(file, () => {
        STATE.trackLoaded = true;
        STATE.currentTrackName = file.name;
        
        if (!STATE.fft) STATE.fft = new p5.FFT(CONFIG.fftSmoothing, CONFIG.fftBins);
        STATE.fft.setInput(STATE.soundFile);
        STATE.usingMic = false;
        
        STATE.soundFile.setVolume(1.0);
        STATE.soundFile.loop();
        STATE.isPlaying = true;
        
        console.log("Loaded:", STATE.currentTrackName);
    }, (err) => {
        console.error("Error loading audio:", err);
        STATE.currentTrackName = "Error loading file";
    });
}

function analyzeAudio() {
    if (!STATE.fft) return;
    
    let spectrum = STATE.fft.analyze();
    let waveform = STATE.fft.waveform();
    
    // RMS calculation
    let rmsSum = 0;
    for (let i = 0; i < waveform.length; i++) {
        rmsSum += waveform[i] * waveform[i];
    }
    STATE.audioRMS = sqrt(rmsSum / waveform.length) * 10;
    
    // Frequency band analysis
    let lowSum = 0, midSum = 0, highSum = 0;
    
    // Low: bins 1-7 (bass)
    for (let i = 1; i < 8 && i < spectrum.length; i++) {
        lowSum += spectrum[i];
    }
    STATE.audioLowFreq = (lowSum / 7.0) / 10.0;
    
    // Mid: bins 8-29
    for (let i = 8; i < 30 && i < spectrum.length; i++) {
        midSum += spectrum[i];
    }
    STATE.audioMidFreq = (midSum / 22.0) / 15.0;
    
    // High: bins 30-79 (treble)
    for (let i = 30; i < 80 && i < spectrum.length; i++) {
        highSum += spectrum[i];
    }
    STATE.audioHighFreq = (highSum / 50.0) / 20.0;
    
    // Smooth all values
    STATE.audioSmoothed = lerp(STATE.audioSmoothed, STATE.audioRMS, CONFIG.smoothingFactor);
    STATE.lowSmoothed = lerp(STATE.lowSmoothed, STATE.audioLowFreq, CONFIG.smoothingFactor * 0.8);
    STATE.midSmoothed = lerp(STATE.midSmoothed, STATE.audioMidFreq, CONFIG.smoothingFactor);
    STATE.highSmoothed = lerp(STATE.highSmoothed, STATE.audioHighFreq, CONFIG.smoothingFactor * 1.2);
    
    // Peak tracking
    if (STATE.audioRMS > STATE.audioPeak) STATE.audioPeak = STATE.audioRMS;
    STATE.audioPeak *= 0.999;
    
    // Beat intensity decay
    STATE.beatIntensity *= 0.96;
}

function detectBeat() {
    let currentTime = millis() / 1000;
    
    // Detect kicks (low frequencies)
    let lowDelta = STATE.lowSmoothed - STATE.lastLow;
    let kickThreshold = 0.3 / STATE.beatSensitivity;
    let kickLevel = 3.0 / STATE.beatSensitivity;
    
    if (lowDelta > kickThreshold && STATE.lowSmoothed > kickLevel && (currentTime - STATE.lastBeatTime) > 0.1) {
        STATE.kickDetected = true;
        STATE.beatDetected = true;
        STATE.beatIntensity = min(1.0, STATE.lowSmoothed * 0.05);
        STATE.lastBeatTime = currentTime;
        
        // Transition to next pattern on kick
        if (STATE.audioReactiveBlend && !STATE.transitioning && (currentTime - STATE.lastPatternSwitchTime) > STATE.patternLockDuration) {
            STATE.previousPattern = STATE.currentPattern;
            STATE.currentPattern = (STATE.currentPattern + 1) % CONFIG.numPatterns;
            STATE.transitioning = true;
            STATE.transitionProgress = 0;
            STATE.lastPatternSwitchTime = currentTime;
            console.log("🥁 KICK! → Transitioning to:", CONFIG.patternNames[STATE.currentPattern]);
        }
    } else {
        STATE.kickDetected = false;
    }
    
    // Detect snares (mid frequencies)
    let midDelta = STATE.midSmoothed - STATE.lastMid;
    let snareThreshold = 0.2 / STATE.beatSensitivity;
    let snareLevel = 2.0 / STATE.beatSensitivity;
    
    if (midDelta > snareThreshold && STATE.midSmoothed > snareLevel && (currentTime - STATE.lastBeatTime) > 0.08) {
        STATE.snareDetected = true;
        STATE.beatDetected = true;
        STATE.beatIntensity = max(STATE.beatIntensity, STATE.midSmoothed * 0.08);
        
        // Transition to different pattern on snare
        if (STATE.audioReactiveBlend && !STATE.transitioning && (currentTime - STATE.lastPatternSwitchTime) > STATE.patternLockDuration) {
            STATE.previousPattern = STATE.currentPattern;
            STATE.currentPattern = (STATE.currentPattern + 3) % CONFIG.numPatterns;
            STATE.transitioning = true;
            STATE.transitionProgress = 0;
            STATE.lastPatternSwitchTime = currentTime;
            console.log("🥁 SNARE! → Transitioning to:", CONFIG.patternNames[STATE.currentPattern]);
        }
    } else {
        STATE.snareDetected = false;
    }
    
    // Detect hi-hats (high frequencies)
    let highDelta = STATE.highSmoothed - STATE.lastHigh;
    let hihatThreshold = 0.15 / STATE.beatSensitivity;
    let hihatLevel = 1.5 / STATE.beatSensitivity;
    
    if (highDelta > hihatThreshold && STATE.highSmoothed > hihatLevel && (currentTime - STATE.lastBeatTime) > 0.05) {
        STATE.hihatDetected = true;
        STATE.beatIntensity = max(STATE.beatIntensity, STATE.highSmoothed * 0.1);
    } else {
        STATE.hihatDetected = false;
    }
    
    // Decay beat intensity
    if (!STATE.beatDetected) {
        STATE.beatDetected = false;
    }
    
    STATE.lastLow = STATE.lowSmoothed;
    STATE.lastMid = STATE.midSmoothed;
    STATE.lastHigh = STATE.highSmoothed;
}
