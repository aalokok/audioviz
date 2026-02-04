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
