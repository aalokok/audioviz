// ===== GLITCH EFFECTS =====

function drawFreezeGlitch() {
    // Audio-reactive fade
    let fadeAmount = 15 + (STATE.lowSmoothed * STATE.audioSensitivity * 0.5);
    fadeAmount = constrain(fadeAmount, 10, 60);
    
    push();
    let bgColor = color(STATE.backgroundColor);
    bgColor.setAlpha(fadeAmount);
    fill(bgColor);
    noStroke();
    rect(0, 0, width, height);
    pop();
    
    // Audio-reactive glitch intensity
    let glitchAmt = STATE.glitchIntensity + (STATE.beatIntensity * 0.5) + (STATE.lowSmoothed * STATE.audioSensitivity * 0.002);
    
    // More blocks on high energy
    let numBlocksBase = map(STATE.lowSmoothed + STATE.midSmoothed, 0, 50, 2, 8);
    
    // Random glitch blocks
    if (random() < glitchAmt) {
        let numBlocks = floor(random(numBlocksBase * 0.5, numBlocksBase));
        for (let i = 0; i < numBlocks; i++) {
            let blockW = random(20, 150 + STATE.lowSmoothed * 2);
            let blockH = random(20, 100 + STATE.midSmoothed * 2);
            let blockX = random(width - blockW);
            let blockY = random(height - CONFIG.transportBarHeight - blockH);
            
            let displace = 30 + STATE.beatIntensity * 50;
            let offsetX = random(-displace, displace);
            let offsetY = random(-displace, displace);
            let srcX = constrain(blockX + offsetX, 0, width - blockW);
            let srcY = constrain(blockY + offsetY, 0, height - blockH);
            
            copy(srcX, srcY, blockW, blockH, blockX, blockY, blockW, blockH);
        }
    }
    
    // Horizontal scanline glitches on beats
    if (STATE.beatDetected && random() < 0.6) {
        let numScans = floor(random(1, 4));
        for (let i = 0; i < numScans; i++) {
            let scanY = random(height - CONFIG.transportBarHeight);
            let scanH = random(1, 5 + STATE.beatIntensity * 3);
            let offsetX = random(-30, 30) * (1 + STATE.beatIntensity);
            copy(0, scanY, width, scanH, offsetX, scanY, width, scanH);
        }
    }
}
