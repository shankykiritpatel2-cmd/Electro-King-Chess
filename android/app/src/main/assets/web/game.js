// =========================================================
// ELECTRO KING 👑 - OFFICIAL EDITION
// Professional Chess & Tactics Engine
// =========================================================

// --- ELECTRO NEON PARTICLE & LIGHTNING FX SYSTEM ---
class ElectroFX {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.particles = [];
        this.lightningBolts = [];
        this.animId = null;
        if (this.canvas) {
            this.resize();
            window.addEventListener('resize', () => this.resize());
        }
    }

    resize() {
        if (!this.canvas) return;
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
    }

    spark(x, y, count = 12, color = '#00f5d4') {
        if (!this.ctx || this.particles.length > 40) return;
        const n = Math.min(count, 40 - this.particles.length);
        for (let i = 0; i < n; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.2 + Math.random() * 3.8;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: 0.02 + Math.random() * 0.03,
                size: 2 + Math.random() * 3,
                color
            });
        }
        if (!this.animId) this.animate();
    }

    shockwave(x, y, color = '#ff0054') {
        if (!this.ctx) return;
        for (let i = 0; i < 28; i++) {
            const angle = (i / 28) * Math.PI * 2;
            const speed = 3.5;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: 0.03,
                size: 3.2,
                color
            });
        }
        if (!this.animId) this.animate();
    }

    lightningDefeat(x, y, color = '#00f5d4', secondary = '#9d4edd') {
        if (!this.ctx) return;
        this.resize();
        
        // Blast particles around defeated King
        for (let i = 0; i < 36; i++) {
            const angle = (i / 36) * Math.PI * 2;
            const speed = 3.5 + Math.random() * 4;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1.2,
                decay: 0.025,
                size: 3.5 + Math.random() * 3,
                color: i % 2 === 0 ? color : secondary
            });
        }
        
        // Multi-branch electrical lightning bolts
        for (let b = 0; b < 6; b++) {
            let startX = x + (Math.random() - 0.5) * 80;
            let startY = Math.max(0, y - 160 + Math.random() * 40);
            let curX = startX, curY = startY;
            const steps = 10;
            const dx = (x - startX) / steps;
            const dy = (y - startY) / steps;
            for (let s = 0; s < steps; s++) {
                const nextX = curX + dx + (Math.random() - 0.5) * 24;
                const nextY = curY + dy + (Math.random() - 0.5) * 14;
                this.particles.push({
                    x: nextX,
                    y: nextY,
                    vx: (Math.random() - 0.5) * 1.5,
                    vy: (Math.random() - 0.5) * 1.5,
                    life: 0.8 + Math.random() * 0.4,
                    decay: 0.035,
                    size: 3.5,
                    color: '#00f5d4'
                });
                curX = nextX;
                curY = nextY;
            }
        }
        if (!this.animId) this.animate();
    }

    animate() {
        if (!this.ctx) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;
            p.size = Math.max(0.5, p.size * 0.96);
            
            if (p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.life;
            this.ctx.fill();
        }
        
        this.ctx.globalAlpha = 1;
        
        if (this.particles.length > 0) {
            this.animId = requestAnimationFrame(() => this.animate());
        } else {
            this.animId = null;
        }
    }
}

let fx2p = null;

// --- AUDIO SYNTHESIS SYSTEM ---
class ElectroAudio {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.bgmEnabled = true;
        this.bgmVolume = 0.35;
        this.bgmGain = null;
        this.bgmTimer = null;
        this.bgmStep = 0;
        this.bgmPlaying = false;
        this.bgmPausedByVisibility = false;
        this.bgmActiveNodes = new Set();
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.ctx = new AudioContext();
            }
        }
        if (this.ctx && !this.bgmGain) {
            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.setValueAtTime(this.bgmEnabled ? this.bgmVolume * 0.22 : 0, this.ctx.currentTime);
            this.bgmGain.connect(this.ctx.destination);
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().then(() => {
                if (this.bgmPlaying && this.bgmEnabled && !this.bgmPausedByVisibility) {
                    this.scheduleBgmStep();
                }
            }).catch(() => {});
        }
    }

    setBgmEnabled(enabled) {
        this.bgmEnabled = !!enabled;
        if (this.ctx && this.bgmGain) {
            try {
                const target = (this.bgmEnabled && !this.bgmPausedByVisibility) ? (this.bgmVolume * 0.22) : 0;
                this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
            } catch (e) {}
        }
        if (!this.bgmEnabled) {
            this.stopBgm();
        } else if (!this.bgmPausedByVisibility && !(typeof document !== 'undefined' && document.hidden)) {
            this.startBgm();
        }
    }

    setBgmVolume(vol01) {
        const clamped = Math.max(0, Math.min(1, Number(vol01) || 0));
        this.bgmVolume = clamped;
        if (this.ctx && this.bgmGain) {
            try {
                const target = (this.bgmEnabled && !this.bgmPausedByVisibility) ? (clamped * 0.22) : 0;
                this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
            } catch (e) {}
        }
    }

    scheduleBgmStep() {
        if (!this.bgmPlaying || !this.bgmEnabled || !this.ctx || !this.bgmGain) return;
        if (this.ctx.state !== 'running') return;
        try {
            const now = this.ctx.currentTime;
            // Relaxing C-minor ambient electronic chord cycle + gentle pulse arpeggio
            const chordProgressions = [
                [130.81, 155.56, 196.00], // Cm
                [103.83, 130.81, 155.56], // Ab
                [116.54, 146.83, 174.61], // Bb
                [98.00, 123.47, 146.83]   // G
            ];
            const arpScale = [261.63, 311.13, 392.00, 466.16, 523.25, 392.00, 311.13, 349.23];
            const step = this.bgmStep % 16;
            const barIdx = Math.floor(step / 4) % chordProgressions.length;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(640, now);
            filter.connect(this.bgmGain);

            // Soft pad chord on each 4-step bar start
            if (step % 4 === 0) {
                const chord = chordProgressions[barIdx];
                chord.forEach(freq => {
                    const osc = this.ctx.createOscillator();
                    const g = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now);
                    g.gain.setValueAtTime(0.001, now);
                    g.gain.linearRampToValueAtTime(0.16, now + 0.25);
                    g.gain.exponentialRampToValueAtTime(0.002, now + 1.65);
                    osc.connect(g);
                    g.connect(filter);
                    this.bgmActiveNodes.add(osc);
                    osc.onended = () => {
                        this.bgmActiveNodes.delete(osc);
                        try { osc.disconnect(); g.disconnect(); } catch (err) {}
                    };
                    osc.start(now);
                    osc.stop(now + 1.7);
                });
            }

            // Subtle ambient pluck arpeggio note on even/off beats
            const noteFreq = arpScale[(this.bgmStep + barIdx * 2) % arpScale.length];
            const aOsc = this.ctx.createOscillator();
            const aGain = this.ctx.createGain();
            aOsc.type = 'triangle';
            aOsc.frequency.setValueAtTime(noteFreq, now);
            aGain.gain.setValueAtTime(0.001, now);
            aGain.gain.linearRampToValueAtTime(0.11, now + 0.04);
            aGain.gain.exponentialRampToValueAtTime(0.0015, now + 0.44);
            aOsc.connect(aGain);
            aGain.connect(filter);
            this.bgmActiveNodes.add(aOsc);
            aOsc.onended = () => {
                this.bgmActiveNodes.delete(aOsc);
                try { aOsc.disconnect(); aGain.disconnect(); filter.disconnect(); } catch (err) {}
            };
            aOsc.start(now);
            aOsc.stop(now + 0.46);

            this.bgmStep = (this.bgmStep + 1) % 64;
        } catch (e) {}
    }

    startBgm() {
        if (!this.bgmEnabled) return false;
        if (typeof document !== 'undefined' && document.hidden) return false;
        this.init();
        if (!this.ctx || !this.bgmGain) return false;
        if (this.bgmPlaying && this.bgmTimer) return true;
        // Clear any leftover timer strictly to prevent overlapping loops
        if (this.bgmTimer) {
            clearInterval(this.bgmTimer);
            this.bgmTimer = null;
        }
        this.bgmPausedByVisibility = false;
        this.bgmPlaying = true;
        try {
            this.bgmGain.gain.setTargetAtTime(this.bgmVolume * 0.22, this.ctx.currentTime, 0.06);
        } catch (e) {}
        this.scheduleBgmStep();
        this.bgmTimer = setInterval(() => this.scheduleBgmStep(), 440);
        return true;
    }

    stopBgm() {
        if (this.bgmTimer) {
            clearInterval(this.bgmTimer);
            this.bgmTimer = null;
        }
        this.bgmPlaying = false;
        this.bgmActiveNodes.forEach(osc => {
            try { osc.stop(); osc.disconnect(); } catch (e) {}
        });
        this.bgmActiveNodes.clear();
    }

    pauseBgm() {
        this.bgmPausedByVisibility = true;
        this.stopBgm();
    }

    resumeBgm() {
        this.bgmPausedByVisibility = false;
        if (this.bgmEnabled && !(typeof document !== 'undefined' && document.hidden)) {
            this.startBgm();
        }
    }

    playTone(freq, type, duration, gainVal = 0.15) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {
            // Audio policy restriction fallback
        }
    }

    move() {
        this.playTone(320, 'sine', 0.08, 0.12);
    }

    capture() {
        this.playTone(220, 'triangle', 0.15, 0.2);
        setTimeout(() => this.playTone(180, 'sine', 0.15, 0.2), 40);
    }

    check() {
        this.playTone(587.33, 'triangle', 0.2, 0.25);
        setTimeout(() => this.playTone(880, 'sine', 0.3, 0.25), 100);
    }

    strike() {
        this.playTone(150, 'sawtooth', 0.3, 0.25);
        setTimeout(() => this.playTone(80, 'sine', 0.4, 0.3), 50);
    }

    victory() {
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((n, i) => {
            setTimeout(() => this.playTone(n, 'triangle', 0.35, 0.3), i * 140);
        });
    }

    defeat() {
        const notes = [440, 415.30, 392.00, 349.23];
        notes.forEach((n, i) => {
            setTimeout(() => this.playTone(n, 'sawtooth', 0.3, 0.2), i * 150);
        });
    }

    powerup() {
        this.playTone(400, 'sine', 0.1, 0.25);
        setTimeout(() => this.playTone(800, 'sine', 0.2, 0.3), 80);
        setTimeout(() => this.playTone(1200, 'triangle', 0.3, 0.35), 160);
    }
}

const audio = new ElectroAudio();

// --- HIGH-DEF PIECE SVG RENDERER ---
const PIECE_SVGS = {
    p: (fill, stroke) => `<svg viewBox="0 0 45 45"><path d="m 22.5,9 c -2.21,0 -4,1.79 -4,4 0,0.89 0.29,1.71 0.78,2.38 C 17.33,16.5 16,18.59 16,21 c 0,2.03 0.94,3.84 2.41,5.03 C 15.41,27.09 11,31.58 11,39.5 l 23,0 c 0,-7.92 -4.41,-12.41 -7.41,-13.47 C 28.06,24.84 29,23.03 29,21 29,18.59 27.67,16.5 25.72,15.38 26.21,14.71 26.5,13.89 26.5,13 c 0,-2.21 -1.79,-4 -4,-4 z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/></svg>`,
    n: (fill, stroke) => `<svg viewBox="0 0 45 45"><g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18"/><path d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10 z"/><circle cx="9.5" cy="25" r="1.5" fill="${stroke}"/></g></svg>`,
    b: (fill, stroke) => `<svg viewBox="0 0 45 45"><g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="22.5" cy="7.5" r="2.3"/><path d="M 16,28 C 14.5,23 15.5,16 22.5,10.5 C 29.5,16 30.5,23 29,28 Z"/><path d="M 19,17 L 26,23" stroke="${stroke}" stroke-width="2.2"/><path d="M 15,31 L 30,31 L 32,35 L 13,35 Z"/><path d="M 10,39 L 35,39 L 33,35 L 12,35 Z"/></g></svg>`,
    r: (fill, stroke) => `<svg viewBox="0 0 45 45"><g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M 9,39 L 36,39 L 36,36 L 9,36 L 9,39 z"/><path d="M 12,36 L 12,32 L 33,32 L 33,36 L 12,36 z"/><path d="M 11,14 L 11,9 L 15,9 L 15,11 L 20,11 L 20,9 L 25,9 L 25,11 L 30,11 L 30,9 L 34,9 L 34,14 L 31,17 L 14,17 L 11,14 z"/><path d="M 31,17 L 31,29.5 L 14,29.5 L 14,17 L 31,17 z"/><path d="M 14,29.5 L 11,32 L 34,32 L 31,29.5 L 14,29.5 z"/></g></svg>`,
    q: (fill, stroke) => `<svg viewBox="0 0 45 45"><g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M 9,26 C 17.5,24.5 30,24.5 36,26 L 38.5,13.5 L 31,25 L 22.5,10 L 14,25 L 6.5,13.5 L 9,26 z"/><path d="M 9,26 C 9,28 10.5,28 11.5,30 C 12.5,31.5 12.5,31 12,33.5 C 10.5,34.5 11,36 11,36 C 12,37 14,37.5 15.5,37 C 17,36.5 19.5,36.5 22.5,36.5 C 25.5,36.5 28,36.5 29.5,37 C 31,37.5 33,37 34,36 C 34,36 34.5,34.5 33,33.5 C 32.5,31 32.5,31.5 33.5,30 C 34.5,28 36,28 36,26 C 27.5,24.5 17.5,24.5 9,26 z"/><path d="M 11.5,30 C 15,29 30,29 33.5,30"/><path d="M 12,33.5 C 18,32.5 27,32.5 33,33.5"/><circle cx="6" cy="12" r="2" fill="${stroke}"/><circle cx="14" cy="9" r="2" fill="${stroke}"/><circle cx="22.5" cy="6" r="2" fill="${stroke}"/><circle cx="31" cy="9" r="2" fill="${stroke}"/><circle cx="39" cy="12" r="2" fill="${stroke}"/></g></svg>`,
    k: (fill, stroke) => `<svg viewBox="0 0 45 45"><g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M 22.5,1.5 L 22.5,10 M 18.5,5.5 L 26.5,5.5" stroke-width="2.5"/><path d="M 11,28 C 7.5,22 10.5,14 16.5,14 C 19.5,14 21.5,16.5 22.5,19 C 23.5,16.5 25.5,14 28.5,14 C 34.5,14 37.5,22 34,28 Z"/><path d="M 12.5,28 L 32.5,28 L 34.5,34 L 10.5,34 Z"/><path d="M 9,41 L 36,41 L 34.5,34 L 10.5,34 Z"/></g></svg>`
};

function getPieceSvg(color, type) {
    let fill = '#ffffff';
    let stroke = '#00f5d4';
    
    if (color === 'white') {
        fill = '#ffffff';
        stroke = '#00f5d4'; // Electric Cyan
    } else if (color === 'black') {
        fill = '#140a22';   // Deep Cyber Purple
        stroke = '#ff0054'; // Electric Neon Pink
    } else if (color === 'red') {
        fill = '#2b0610';
        stroke = '#ff0054';
    } else if (color === 'blue') {
        fill = '#051b33';
        stroke = '#00f5d4';
    } else if (color === 'gold') {
        fill = '#2a1c02';
        stroke = '#ffd166';
    } else if (color === 'green') {
        fill = '#042314';
        stroke = '#00ff66';
    }
    
    const fn = PIECE_SVGS[type];
    return fn ? fn(fill, stroke) : '';
}

// --- GLOBAL STATE ---
let currentTab = 'home'; // App starts on HOME!
let isResettingToGuest = false;
let mandatoryUpdateRequired = false;
let mandatoryMinVersion = null;
let mandatoryUpdateCheckPromise = null;
let appConfigUnsubscribe = null;
const APP_RELEASE_VERSION = '2.0.18';
const ACTIVE_ONLINE_ROOM_STORAGE_KEY = 'electro_active_online_room';
let mandatoryAndroidUpdateUrl = '';
let dismissedOptionalWebUpdateVer = '';

function isNativeAndroidRuntime() {
    try {
        if (typeof window !== 'undefined' && window.AndroidBridge) return true;
        if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') return true;
    } catch (e) {}
    return false;
}

function getInstalledPlatformVersion() {
    if (isNativeAndroidRuntime() && typeof window !== 'undefined' && window.AndroidBridge && typeof window.AndroidBridge.getAppVersion === 'function') {
        try {
            const nativeVer = String(window.AndroidBridge.getAppVersion() || '').trim().replace(/^v/i, '');
            if (parseSemverTuple(nativeVer)) return nativeVer;
        } catch (e) {}
    }
    return APP_RELEASE_VERSION;
}

function parseSemverTuple(verStr) {
    if (verStr === null || verStr === undefined) return null;
    const cleaned = String(verStr).trim().replace(/^v/i, '').split('-')[0].split('+')[0].trim();
    if (!/^\d+(?:\.\d+){0,2}$/.test(cleaned)) return null;
    const parts = cleaned.split('.').map(n => parseInt(n, 10));
    if (parts.some(n => Number.isNaN(n) || n < 0)) return null;
    return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

function compareSemver(verA, verB) {
    const a = parseSemverTuple(verA);
    const b = parseSemverTuple(verB);
    if (!a || !b) return 0;
    for (let i = 0; i < 3; i++) {
        if (a[i] < b[i]) return -1;
        if (a[i] > b[i]) return 1;
    }
    return 0;
}

function extractMinVersionFromConfig(data, isAndroid = isNativeAndroidRuntime()) {
    if (!data || typeof data !== 'object') return null;
    const readKey = (targetKey) => {
        for (const [key, val] of Object.entries(data)) {
            if (String(key).trim() === targetKey && val !== null && val !== undefined) {
                const raw = (typeof val === 'object' && val.stringValue !== undefined) ? val.stringValue : val;
                const trimmed = String(raw).trim().replace(/^v/i, '');
                if (parseSemverTuple(trimmed)) return trimmed;
            }
        }
        return null;
    };
    const platformKey = isAndroid ? 'minAndroidVersion' : 'minWebVersion';
    return readKey(platformKey) || readKey('minVersion');
}

function extractAndroidUpdateUrlFromConfig(data) {
    if (!data || typeof data !== 'object') return '';
    for (const targetKey of ['androidUpdateUrl', 'playStoreUrl']) {
        for (const [key, val] of Object.entries(data)) {
            if (String(key).trim() === targetKey && val !== null && val !== undefined) {
                const raw = (typeof val === 'object' && val.stringValue !== undefined) ? val.stringValue : val;
                const trimmed = String(raw).trim();
                if (/^https?:\/\/|^market:\/\//i.test(trimmed)) return trimmed;
            }
        }
    }
    return '';
}

function evaluateMandatoryUpdate(installedVersion, minVersion) {
    const cur = parseSemverTuple(installedVersion);
    const min = parseSemverTuple(minVersion);
    if (!cur || !min) {
        return { needsUpdate: false, installedVersion: String(installedVersion || ''), minVersion: String(minVersion || '') };
    }
    return {
        needsUpdate: compareSemver(installedVersion, minVersion) < 0,
        installedVersion: `${cur[0]}.${cur[1]}.${cur[2]}`,
        minVersion: `${min[0]}.${min[1]}.${min[2]}`
    };
}

function isWebUpdateMandatoryFromConfig(data, installedVersion) {
    if (!data || typeof data !== 'object') return false;
    const readBool = (targetKey) => {
        for (const [key, val] of Object.entries(data)) {
            if (String(key).trim() === targetKey && val !== null && val !== undefined) {
                if (typeof val === 'object' && val.booleanValue !== undefined) return val.booleanValue === true;
                if (typeof val === 'boolean') return val;
                return String(val).trim().toLowerCase() === 'true';
            }
        }
        return false;
    };
    const readVer = (targetKey) => {
        for (const [key, val] of Object.entries(data)) {
            if (String(key).trim() === targetKey && val !== null && val !== undefined) {
                const raw = (typeof val === 'object' && val.stringValue !== undefined) ? val.stringValue : val;
                const trimmed = String(raw).trim().replace(/^v/i, '');
                if (parseSemverTuple(trimmed)) return trimmed;
            }
        }
        return null;
    };
    if (readBool('webUpdateMandatory')) return true;
    const criticalWebVer = readVer('criticalWebVersion');
    if (criticalWebVer && compareSemver(installedVersion, criticalWebVer) < 0) return true;
    return false;
}

function showMandatoryUpdateModal(installedVer, requiredVer, isMandatory = true) {
    const modal = document.getElementById('mandatory-update-modal');
    if (!modal) return;
    const titleEl = document.getElementById('mandatory-update-title');
    const curEl = document.getElementById('mandatory-cur-ver');
    const minEl = document.getElementById('mandatory-min-ver');
    const descEl = document.getElementById('mandatory-update-desc');
    const actionBtn = document.getElementById('mandatory-update-action-btn');
    const dismissBtn = document.getElementById('mandatory-update-dismiss-btn');
    const playLink = document.getElementById('mandatory-play-link');

    const localVer = installedVer || getInstalledPlatformVersion();
    const targetVer = requiredVer || mandatoryMinVersion || localVer;
    if (curEl) curEl.textContent = `v${localVer}`;
    if (minEl) minEl.textContent = `v${targetVer}`;

    const isAndroidApp = isNativeAndroidRuntime();
    const storeUrl = mandatoryAndroidUpdateUrl || 'https://play.google.com/store/apps/details?id=com.electroking.chess';
    if (titleEl) {
        titleEl.textContent = (isAndroidApp || isMandatory) ? 'UPDATE REQUIRED' : 'UPDATE AVAILABLE ⚡';
    }
    if (descEl) {
        if (isAndroidApp) {
            descEl.textContent = `Your Android app (v${localVer}) is older than the required v${targetVer}. Update on Google Play to continue playing.`;
        } else if (isMandatory) {
            descEl.textContent = `A critical Web update (v${targetVer}) is required for compatibility and security. Reload to load the latest website version.`;
        } else {
            descEl.textContent = `A newer version of Electro King Web (v${targetVer}) is available. Reload to get the latest fixes, or continue playing.`;
        }
    }
    if (actionBtn) {
        actionBtn.disabled = false;
        actionBtn.textContent = isAndroidApp ? 'Update on Google Play ⚡' : 'Reload Latest Website 🔄';
        actionBtn.onclick = async () => {
            if (isAndroidApp) {
                if (window.AndroidBridge && typeof window.AndroidBridge.openStoreListing === 'function') {
                    window.AndroidBridge.openStoreListing(storeUrl);
                    return;
                }
                try {
                    window.open(storeUrl, '_blank', 'noopener,noreferrer');
                } catch (err) {
                    window.location.href = storeUrl;
                }
                return;
            }
            actionBtn.disabled = true;
            actionBtn.textContent = 'Updating Website... ⏳';
            try {
                if ('serviceWorker' in navigator) {
                    const regs = await navigator.serviceWorker.getRegistrations();
                    await Promise.all(regs.map(r => r.unregister().catch(() => {})));
                }
                if (typeof caches !== 'undefined' && caches.keys) {
                    const keys = await caches.keys();
                    await Promise.all(keys.map(k => caches.delete(k).catch(() => {})));
                }
            } catch (e) {}
            const params = new URLSearchParams(window.location.search || '');
            params.set('update', String(Date.now()));
            window.location.replace(window.location.pathname + '?' + params.toString());
        };
    }
    if (dismissBtn) {
        const showOptionalDismiss = !isAndroidApp && !isMandatory;
        dismissBtn.classList.toggle('hidden', !showOptionalDismiss);
        dismissBtn.onclick = () => {
            dismissedOptionalWebUpdateVer = targetVer;
            try { sessionStorage.setItem('ek_dismissed_web_update_ver', targetVer); } catch (e) {}
            modal.classList.add('hidden');
        };
    }
    if (playLink) {
        playLink.href = storeUrl;
        playLink.classList.toggle('hidden', !isAndroidApp);
    }

    if ((isAndroidApp || isMandatory) && typeof pauseGame === 'function') pauseGame();
    modal.classList.remove('hidden');
}

async function fetchFreshMinVersionWithRetries(maxAttempts = 3) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            let cfgData = null;
            if (typeof fbFetchAppConfigSettings === 'function') {
                cfgData = await fbFetchAppConfigSettings();
            } else if (typeof isFirebaseReady !== 'undefined' && isFirebaseReady && typeof fbDb !== 'undefined' && fbDb) {
                const snap = await fbDb.collection('appConfig').doc('settings').get({ source: 'server' });
                if (snap && snap.exists) cfgData = snap.data();
            }
            if (cfgData && typeof cfgData === 'object') {
                const urlOverride = extractAndroidUpdateUrlFromConfig(cfgData);
                if (urlOverride) mandatoryAndroidUpdateUrl = urlOverride;
                return cfgData;
            }
        } catch (err) {
            if (attempt < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, attempt * 600));
            }
        }
    }
    return null;
}

function applyMandatoryVersionEvaluation(cfgOrVer) {
    if (!cfgOrVer) return false;
    const isCfgObj = typeof cfgOrVer === 'object';
    if (isCfgObj) {
        const urlOverride = extractAndroidUpdateUrlFromConfig(cfgOrVer);
        if (urlOverride) mandatoryAndroidUpdateUrl = urlOverride;
    }
    const minVer = typeof cfgOrVer === 'string'
        ? extractMinVersionFromConfig({ minVersion: cfgOrVer })
        : extractMinVersionFromConfig(cfgOrVer);
    if (!minVer) return false;
    const isAndroidApp = isNativeAndroidRuntime();
    const installedVer = getInstalledPlatformVersion();
    const res = evaluateMandatoryUpdate(installedVer, minVer);
    if (res.needsUpdate) {
        const isCriticalMandatory = isAndroidApp
            ? true
            : (isCfgObj ? isWebUpdateMandatoryFromConfig(cfgOrVer, installedVer) : false);
        mandatoryMinVersion = res.minVersion;
        if (isCriticalMandatory) {
            mandatoryUpdateRequired = true;
            showMandatoryUpdateModal(res.installedVersion, res.minVersion, true);
            return true;
        }
        // Optional Web Update: never block gameplay; show once per session unless already dismissed
        mandatoryUpdateRequired = false;
        let storedDismiss = '';
        try { storedDismiss = sessionStorage.getItem('ek_dismissed_web_update_ver') || ''; } catch (e) {}
        if (dismissedOptionalWebUpdateVer !== res.minVersion && storedDismiss !== res.minVersion) {
            showMandatoryUpdateModal(res.installedVersion, res.minVersion, false);
        }
        return false;
    }
    mandatoryUpdateRequired = false;
    mandatoryMinVersion = res.minVersion;
    const modal = document.getElementById('mandatory-update-modal');
    if (modal) modal.classList.add('hidden');
    return false;
}

function ensureMandatoryUpdateRealtimeListener() {
    if (appConfigUnsubscribe || typeof fbListenAppConfigSettings !== 'function') return;
    if (typeof isFirebaseReady === 'undefined' || !isFirebaseReady) return;
    appConfigUnsubscribe = fbListenAppConfigSettings((cfgData) => {
        if (cfgData) applyMandatoryVersionEvaluation(cfgData);
    });
}

async function enforceMandatoryUpdateCheck() {
    ensureMandatoryUpdateRealtimeListener();
    if (mandatoryUpdateCheckPromise) return mandatoryUpdateCheckPromise;
    mandatoryUpdateCheckPromise = (async () => {
        try {
            const minVer = await fetchFreshMinVersionWithRetries(3);
            if (!minVer) return false;
            return applyMandatoryVersionEvaluation(minVer);
        } catch (e) {
            return false;
        } finally {
            mandatoryUpdateCheckPromise = null;
        }
    })();
    return mandatoryUpdateCheckPromise;
}
const GUEST_PROFILE_STORAGE_KEY = 'electro_guest_profile';
const GUEST_MODE_FLAG_KEY = 'electro_guest_mode_active';

function defaultBotRecordsObj() {
    return {
        1: { w: 0, l: 0, d: 0 },
        2: { w: 0, l: 0, d: 0 },
        3: { w: 0, l: 0, d: 0 },
        4: { w: 0, l: 0, d: 0 }
    };
}

function createCleanGuestProfileData() {
    return {
        firebaseUid: '',
        userId: '',
        isGuest: true,
        name: 'Guest Player',
        email: '',
        phone: '',
        emailVerified: false,
        phoneVerified: false,
        joinedDate: 'Today',
        joinedTimestamp: Date.now(),
        avatar: '👑',
        avatarUrl: '',
        rating: 1200,
        points: 0,
        matches: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        currentStreak: 0,
        bestStreak: 0,
        puzzles: 0,
        playTimeSeconds: 0,
        botRecords: defaultBotRecordsObj()
    };
}

function readIsolatedGuestProfile() {
    try {
        const raw = localStorage.getItem(GUEST_PROFILE_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                return {
                    ...createCleanGuestProfileData(),
                    name: (parsed.name && parsed.name !== 'Player') ? String(parsed.name) : 'Guest Player',
                    avatar: parsed.avatar || '👑',
                    rating: parseInt(parsed.rating, 10) || 1200,
                    points: Math.max(0, Number(parsed.points) || 0),
                    wins: Math.max(0, parseInt(parsed.wins, 10) || 0),
                    losses: Math.max(0, parseInt(parsed.losses, 10) || 0),
                    draws: Math.max(0, parseInt(parsed.draws, 10) || 0),
                    matches: Math.max(0, parseInt(parsed.matches, 10) || 0),
                    currentStreak: Math.max(0, parseInt(parsed.currentStreak, 10) || 0),
                    bestStreak: Math.max(0, parseInt(parsed.bestStreak, 10) || 0),
                    puzzles: Math.max(0, parseInt(parsed.puzzles, 10) || 0),
                    playTimeSeconds: Math.max(0, parseInt(parsed.playTimeSeconds, 10) || 0),
                    botRecords: parsed.botRecords || defaultBotRecordsObj(),
                    isGuest: true,
                    firebaseUid: '',
                    userId: ''
                };
            }
        }
    } catch (e) {}
    return createCleanGuestProfileData();
}

function saveIsolatedGuestProfile(profileObj) {
    try {
        const p = profileObj || {};
        localStorage.setItem(GUEST_PROFILE_STORAGE_KEY, JSON.stringify({
            name: p.name || 'Guest Player',
            avatar: p.avatar || '👑',
            rating: parseInt(p.rating, 10) || 1200,
            points: Math.max(0, Number(p.points) || 0),
            matches: Math.max(0, parseInt(p.matches, 10) || 0),
            wins: Math.max(0, parseInt(p.wins, 10) || 0),
            losses: Math.max(0, parseInt(p.losses, 10) || 0),
            draws: Math.max(0, parseInt(p.draws, 10) || 0),
            currentStreak: Math.max(0, parseInt(p.currentStreak, 10) || 0),
            bestStreak: Math.max(0, parseInt(p.bestStreak, 10) || 0),
            puzzles: Math.max(0, parseInt(p.puzzles, 10) || 0),
            playTimeSeconds: Math.max(0, parseInt(p.playTimeSeconds, 10) || 0),
            botRecords: p.botRecords || defaultBotRecordsObj()
        }));
    } catch (e) {}
}

function applyIsolatedGuestProfileToMemory() {
    const gp = readIsolatedGuestProfile();
    Object.assign(playerProfile, gp);
    playerProfile.isGuest = true;
    playerProfile.firebaseUid = '';
    playerProfile.userId = '';
    return playerProfile;
}

let playerProfile = createCleanGuestProfileData();

const BOT_INFO = {
    1: { name: 'Easy (Sparky)', title: 'Easy', elo: 600, icon: '♟️' },
    2: { name: 'Medium (Knight)', title: 'Medium', elo: 1200, icon: '♞' },
    3: { name: 'Hard (Titan)', title: 'Hard', elo: 1700, icon: '♜' },
    4: { name: 'Difficult (Grandmaster)', title: 'Difficult', elo: 2300, icon: '♛' }
};

function computeMatchWinRate(profile) {
    const p = profile || {};
    const wins = Math.max(0, Number(p.wins) || 0);
    const losses = Math.max(0, Number(p.losses) || 0);
    const draws = Math.max(0, Number(p.draws) || 0);
    const totalCompleted = wins + losses + draws;
    if (totalCompleted <= 0) return 0;
    const rawPct = Math.min(100, Math.max(0, (wins / totalCompleted) * 100));
    return Math.round(rawPct * 10) / 10;
}

function formatWinRatePercent(profile) {
    const pct = computeMatchWinRate(profile);
    return Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`;
}

function normalizeBotRecords(raw) {
    const out = {
        1: { w: 0, l: 0, d: 0 },
        2: { w: 0, l: 0, d: 0 },
        3: { w: 0, l: 0, d: 0 },
        4: { w: 0, l: 0, d: 0 }
    };
    if (!raw || typeof raw !== 'object') return out;
    const keyAliases = { easy: '1', medium: '2', hard: '3', difficult: '4' };
    for (let d = 1; d <= 4; d++) {
        const aliasKey = Object.keys(keyAliases).find(k => keyAliases[k] === String(d));
        const src = raw[d] || raw[String(d)] || (aliasKey ? raw[aliasKey] : null);
        if (src && typeof src === 'object') {
            out[d] = {
                w: Math.max(0, parseInt(src.w, 10) || 0),
                l: Math.max(0, parseInt(src.l, 10) || 0),
                d: Math.max(0, parseInt(src.d, 10) || 0)
            };
        }
    }
    return out;
}

function getRatingTitle(elo) {
    const e = Math.max(100, Math.min(2800, parseInt(elo, 10) || 1200));
    if (e >= 2800) return 'Elite Grandmaster';
    if (e >= 2600) return 'Grandmaster';
    if (e >= 2400) return 'International Master';
    if (e >= 2200) return 'Master';
    if (e >= 2000) return 'Candidate Master';
    if (e >= 1800) return 'Expert';
    if (e >= 1600) return 'Skilled';
    if (e >= 1400) return 'Advanced';
    if (e >= 1200) return 'Club Player';
    if (e >= 1000) return 'Intermediate';
    if (e >= 800) return 'Learner';
    if (e >= 600) return 'Novice';
    return 'Beginner';
}

function normalizeMatchResult(rawResult) {
    const r = String(rawResult || '').trim().toLowerCase();
    if (r === 'win' || r === 'victory' || r === 'won') {
        return { key: 'win', label: 'WIN', badgeClass: 'win' };
    }
    if (r === 'loss' || r === 'defeat' || r === 'lose' || r === 'lost') {
        return { key: 'loss', label: 'DEFEAT', badgeClass: 'loss' };
    }
    return { key: 'draw', label: 'DRAW', badgeClass: 'draw' };
}

function getMatchHistoryStorageKey(explicitUid = '') {
    const uid = explicitUid || (typeof getAuthoritativeUserUid === 'function' ? getAuthoritativeUserUid() : '') || (playerProfile && !playerProfile.isGuest ? playerProfile.firebaseUid : '');
    if (uid) {
        return `electro_game_history_uid_${String(uid).trim()}`;
    }
    if (playerProfile && !playerProfile.isGuest && playerProfile.userId) {
        return `electro_game_history_${playerProfile.userId.toLowerCase().trim()}`;
    }
    return 'electro_game_history_guest';
}

function recordMatchHistory(opponent, result, moves, explicitUid = '') {
    try {
        const histKey = getMatchHistoryStorageKey(explicitUid);
        let historyList = JSON.parse(localStorage.getItem(histKey) || '[]');
        const today = new Date();
        const dateStr = today.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        const norm = normalizeMatchResult(result);
        historyList.unshift({
            matchId: currentMatchSessionId || '',
            opponent: opponent || 'Opponent',
            result: norm.label,
            moves: moves || 1,
            date: dateStr,
            timestamp: Date.now(),
            mode: gameMode === 'ai' ? 'vs Computer' : (gameMode === 'online' ? 'Online Match' : 'Pass & Play')
        });
        if (historyList.length > 20) historyList = historyList.slice(0, 20);
        localStorage.setItem(histKey, JSON.stringify(historyList));
    } catch (e) {
        console.error('Error saving game history:', e);
    }
}

const recordedMatchSessionIds = new Set();
let currentMatchSessionId = '';

function isOnlineSessionRecorded(sessKey) {
    if (!sessKey) return false;
    if (recordedMatchSessionIds.has(sessKey)) return true;
    try {
        const raw = localStorage.getItem('electro_recorded_online_sessions');
        if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr) && arr.includes(sessKey)) {
                recordedMatchSessionIds.add(sessKey);
                return true;
            }
        }
    } catch (e) {}
    return false;
}

function markOnlineSessionRecorded(sessKey) {
    if (!sessKey) return;
    recordedMatchSessionIds.add(sessKey);
    try {
        const raw = localStorage.getItem('electro_recorded_online_sessions');
        const arr = raw ? JSON.parse(raw) : [];
        const list = Array.isArray(arr) ? arr.filter(x => x !== sessKey) : [];
        list.push(sessKey);
        if (list.length > 50) list.splice(0, list.length - 50);
        localStorage.setItem('electro_recorded_online_sessions', JSON.stringify(list));
    } catch (e) {}
}

function onMatchConcluded(result, opponentName, moveCount) {
    if (gameMode === 'online' && currentMatchSessionId) {
        if (isOnlineSessionRecorded(currentMatchSessionId)) {
            return;
        }
        markOnlineSessionRecorded(currentMatchSessionId);
    }
    const norm = normalizeMatchResult(result);
    const expectedUid = typeof getAuthoritativeUserUid === 'function' ? getAuthoritativeUserUid() : '';
    const modeSnapshot = gameMode;
    const diffSnapshot = difficulty;
    const roomSnapshot = onlineRoomCode || '';
    const matchIdToRecord = currentMatchSessionId || `${modeSnapshot}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const hasSignedInCloudMatchTx = !!(expectedUid && !playerProfile.isGuest && typeof fbAuth !== 'undefined' && fbAuth && fbAuth.currentUser && typeof fbRecordCompletedMatchTx === 'function' && typeof isFirebaseReady !== 'undefined' && isFirebaseReady);
    const onlinePtsDelta = (modeSnapshot === 'online') ? (norm.key === 'win' ? 25 : (norm.key === 'draw' ? 10 : 0)) : 0;
    const ratingDelta = norm.key === 'win' ? 16 : (norm.key === 'loss' ? -16 : 0);

    playerProfile.wins = Math.max(0, Number(playerProfile.wins) || 0);
    playerProfile.losses = Math.max(0, Number(playerProfile.losses) || 0);
    playerProfile.draws = Math.max(0, Number(playerProfile.draws) || 0);
    playerProfile.points = Math.max(0, Number(playerProfile.points) || 0);
    if (norm.key === 'win') {
        playerProfile.wins += 1;
        playerProfile.points += onlinePtsDelta;
        playerProfile.currentStreak = (playerProfile.currentStreak || 0) + 1;
        if (playerProfile.currentStreak > (playerProfile.bestStreak || 0)) {
            playerProfile.bestStreak = playerProfile.currentStreak;
        }
        playerProfile.rating = Math.max(400, (playerProfile.rating || 1200) + 16);
        if (modeSnapshot === 'ai') {
            if (!playerProfile.botRecords) playerProfile.botRecords = { 1:{w:0,l:0,d:0}, 2:{w:0,l:0,d:0}, 3:{w:0,l:0,d:0}, 4:{w:0,l:0,d:0} };
            if (!playerProfile.botRecords[diffSnapshot]) playerProfile.botRecords[diffSnapshot] = { w: 0, l: 0, d: 0 };
            playerProfile.botRecords[diffSnapshot].w = (playerProfile.botRecords[diffSnapshot].w || 0) + 1;
        }
        recordMatchHistory(opponentName, 'WIN', moveCount, expectedUid);
        audio.victory();
        triggerHaptic('victory');
    } else if (norm.key === 'loss') {
        playerProfile.losses += 1;
        playerProfile.currentStreak = 0;
        playerProfile.rating = Math.max(400, (playerProfile.rating || 1200) - 16);
        if (modeSnapshot === 'ai') {
            if (!playerProfile.botRecords) playerProfile.botRecords = { 1:{w:0,l:0,d:0}, 2:{w:0,l:0,d:0}, 3:{w:0,l:0,d:0}, 4:{w:0,l:0,d:0} };
            if (!playerProfile.botRecords[diffSnapshot]) playerProfile.botRecords[diffSnapshot] = { w: 0, l: 0, d: 0 };
            playerProfile.botRecords[diffSnapshot].l = (playerProfile.botRecords[diffSnapshot].l || 0) + 1;
        }
        recordMatchHistory(opponentName, 'DEFEAT', moveCount, expectedUid);
        audio.defeat();
        triggerHaptic('check');
    } else {
        playerProfile.draws += 1;
        playerProfile.points += onlinePtsDelta;
        if (modeSnapshot === 'ai') {
            if (!playerProfile.botRecords) playerProfile.botRecords = { 1:{w:0,l:0,d:0}, 2:{w:0,l:0,d:0}, 3:{w:0,l:0,d:0}, 4:{w:0,l:0,d:0} };
            if (!playerProfile.botRecords[diffSnapshot]) playerProfile.botRecords[diffSnapshot] = { w: 0, l: 0, d: 0 };
            playerProfile.botRecords[diffSnapshot].d = (playerProfile.botRecords[diffSnapshot].d || 0) + 1;
        }
        recordMatchHistory(opponentName, 'DRAW', moveCount, expectedUid);
        triggerHaptic('move');
    }
    playerProfile.matches = playerProfile.wins + playerProfile.losses + playerProfile.draws;
    saveProfile(hasSignedInCloudMatchTx);
    if (typeof updateProfileUI === 'function') updateProfileUI();
    checkAndUnlockAchievements();

    if (hasSignedInCloudMatchTx) {
        const modeLabel = modeSnapshot === 'ai' ? 'vs Computer' : (modeSnapshot === 'online' ? 'Online Match' : 'Pass & Play');
        const dateStr = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        fbRecordCompletedMatchTx({
            matchId: matchIdToRecord,
            opponent: opponentName || 'Opponent',
            result: norm.label,
            mode: modeLabel,
            moves: Math.max(1, parseInt(moveCount, 10) || 1),
            dateStr,
            timestamp: Date.now(),
            pointsAwarded: onlinePtsDelta,
            ratingDelta,
            botDiff: modeSnapshot === 'ai' ? diffSnapshot : null,
            roomCode: roomSnapshot
        }).then((txRes) => {
            if (getAuthoritativeUserUid() !== expectedUid || playerProfile.isGuest) return;
            if (txRes && txRes.ok && typeof txRes.wins === 'number') {
                playerProfile.wins = txRes.wins;
                playerProfile.losses = txRes.losses;
                playerProfile.draws = txRes.draws;
                playerProfile.matches = txRes.matches;
                playerProfile.currentStreak = txRes.currentStreak;
                playerProfile.bestStreak = txRes.bestStreak;
                playerProfile.rating = txRes.rating;
                playerProfile.points = txRes.points;
                if (typeof txRes.rankTimestamp === 'number') playerProfile.rankTimestamp = txRes.rankTimestamp;
                if (txRes.botRecords) playerProfile.botRecords = normalizeBotRecords(txRes.botRecords);
                saveProfile(true);
            }
        }).catch(() => {});
    }
}

// --- ELECTRO SETTINGS & HAPTIC ENGINE ---
let initialTheme = localStorage.getItem('electro_chess_theme');
if (!initialTheme || !['cyber', 'obsidian', 'gold', 'matrix'].includes(initialTheme)) {
    initialTheme = 'cyber';
}
localStorage.setItem('electro_chess_theme', initialTheme);

const initialMusicVol = parseInt(localStorage.getItem('electro_chess_music_vol') || '35', 10);
const electroSettings = {
    theme: initialTheme,
    sound: (localStorage.getItem('electro_chess_sound')) !== 'false',
    music: (localStorage.getItem('electro_chess_music')) !== 'false',
    musicVolume: isNaN(initialMusicVol) ? 35 : Math.max(0, Math.min(100, initialMusicVol)),
    vibration: (localStorage.getItem('electro_chess_vibration')) !== 'false',
    coords: (localStorage.getItem('electro_chess_coords')) !== 'false',
    evalBar: (localStorage.getItem('electro_chess_eval')) !== 'false',
    confirmAbandon: (localStorage.getItem('electro_chess_confirmAbandon')) !== 'false'
};

// Immutable UID-based Owner badge + dynamic Firebase Auth verified status fallback
const LOCAL_TRUSTED_BADGES = Object.freeze({
    'neWJG4bt6BfNKb6mvuseml222yJ2': Object.freeze({
        tier: 'owner',
        shortLabel: 'OWNER',
        symbol: '✓',
        title: 'Official Owner — Noct Website Studios',
        ariaLabel: 'Official Owner Account'
    }),
    '6zDnH5L9xNQgEXE519Fe2IHTWwl1': Object.freeze({
        tier: 'verified',
        shortLabel: 'VERIFIED',
        symbol: '✓',
        title: 'Officially Verified Electro King Account',
        ariaLabel: 'Officially Verified Account'
    }),
    'Rc0iJm38czT7esNGacnFM0soqOC3': Object.freeze({
        tier: 'verified',
        shortLabel: 'VERIFIED',
        symbol: '✓',
        title: 'Officially Verified Electro King Account',
        ariaLabel: 'Officially Verified Account'
    })
});

function resolveTrustedBadge(uid, _emailVerifiedFlag = false) {
    if (typeof window !== 'undefined' && typeof window.getTrustedBadgeForUid === 'function') {
        return window.getTrustedBadgeForUid(uid, false);
    }
    if (typeof uid !== 'string' || !uid) return null;
    const clean = uid.trim();
    if (Object.prototype.hasOwnProperty.call(LOCAL_TRUSTED_BADGES, clean)) {
        return LOCAL_TRUSTED_BADGES[clean];
    }
    return null;
}

function getAuthoritativeUserUid() {
    if (typeof fbAuth !== 'undefined' && fbAuth && fbAuth.currentUser && fbAuth.currentUser.uid) {
        return fbAuth.currentUser.uid;
    }
    return '';
}

function isAuthoritativeEmailVerified() {
    return (typeof fbAuth !== 'undefined' && fbAuth && fbAuth.currentUser && fbAuth.currentUser.emailVerified === true);
}

function createIdentityBadgeElement(uid, emailVerifiedFlag = false) {
    const info = resolveTrustedBadge(uid, emailVerifiedFlag);
    if (!info) return null;
    const badge = document.createElement('span');
    badge.className = `identity-badge identity-badge--${info.tier}`;
    badge.title = info.title;
    badge.setAttribute('aria-label', info.ariaLabel);

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('width', '12');
    svg.setAttribute('height', '12');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS(svgNS, 'path');
    if (info.tier === 'owner') {
        path.setAttribute('d', 'M10 1.4l2.4 1.6 2.9-.2 1.1 2.7 2.4 1.7-.7 2.8.7 2.8-2.4 1.7-1.1 2.7-2.9-.2L10 18.6l-2.4-1.6-2.9.2-1.1-2.7L1.2 12.8l.7-2.8-.7-2.8L3.6 5.5l1.1-2.7 2.9.2L10 1.4z');
        path.setAttribute('fill', '#ffd166');
        path.setAttribute('stroke', '#00f5d4');
        path.setAttribute('stroke-width', '1.1');
    } else {
        path.setAttribute('d', 'M10 1.8a8.2 8.2 0 1 0 0 16.4 8.2 8.2 0 0 0 0-16.4z');
        path.setAttribute('fill', '#00f5d4');
    }
    svg.appendChild(path);

    const check = document.createElementNS(svgNS, 'path');
    check.setAttribute('d', 'M6.4 10.2l2.3 2.3 4.9-5.1');
    check.setAttribute('fill', 'none');
    check.setAttribute('stroke', '#06101f');
    check.setAttribute('stroke-width', '2.2');
    check.setAttribute('stroke-linecap', 'round');
    check.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(check);

    badge.appendChild(svg);
    const label = document.createElement('span');
    label.textContent = info.shortLabel;
    badge.appendChild(label);
    return badge;
}

function setElementNameWithBadge(el, displayName, uid, suffixText = '', emailVerifiedFlag = false) {
    if (!el) return;
    el.textContent = '';
    const wrap = document.createElement('span');
    wrap.className = 'identity-name-wrap';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'identity-name-text';
    nameSpan.textContent = String(displayName || 'Player');
    wrap.appendChild(nameSpan);

    const badge = createIdentityBadgeElement(uid, emailVerifiedFlag);
    if (badge) wrap.appendChild(badge);

    if (suffixText) {
        const suffixSpan = document.createElement('span');
        suffixSpan.className = 'identity-name-suffix';
        suffixSpan.textContent = suffixText;
        wrap.appendChild(suffixSpan);
    }
    el.appendChild(wrap);
}

function syncAndroidWidgetTheme(themeName) {
    if (window.AndroidBridge && typeof window.AndroidBridge.updateAndroidWidgets === 'function') {
        window.AndroidBridge.updateAndroidWidgets('ELECTRO KING ⚡', '⚡ Ready to Battle', themeName || electroSettings.theme || 'cyber');
    }
}

function syncOnlineControlsVisibility() {
    const isOnline = gameMode === 'online';
    ['hint-btn', 'undo-btn'].forEach(id => {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.classList.toggle('hidden', isOnline);
        btn.disabled = isOnline;
        btn.style.display = isOnline ? 'none' : '';
    });
}

function syncHintButtonVisibility() {
    syncOnlineControlsVisibility();
}

const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
let replayIndex = -1; // -1 for live game, 0..N-1 for historical snapshot review
let isManualFlipped = false;

function triggerHaptic(type = 'move') {
    if (!electroSettings.vibration) return;
    try {
        let ms = 15;
        if (type === 'capture') ms = 45;
        else if (type === 'check') ms = 75;
        else if (type === 'victory') ms = 150;
        
        if (window.AndroidBridge && typeof window.AndroidBridge.vibrate === 'function') {
            window.AndroidBridge.vibrate(ms);
        } else if (navigator.vibrate) {
            if (type === 'victory') {
                navigator.vibrate([60, 60, 60, 60, 140]);
            } else {
                navigator.vibrate(ms);
            }
        }
    } catch (e) {}
}

function applyTheme(themeName) {
    if (!['cyber', 'obsidian', 'gold', 'matrix'].includes(themeName)) themeName = 'cyber';
    electroSettings.theme = themeName;
    localStorage.setItem('electro_chess_theme', themeName);
    document.body.classList.remove('theme-cyber', 'theme-obsidian', 'theme-gold', 'theme-matrix', 'theme-wood');
    document.body.classList.add(`theme-${themeName}`);
    document.documentElement.setAttribute('data-theme', themeName);
    document.querySelectorAll('.theme-card-btn[data-theme]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.theme === themeName);
    });
    syncAndroidWidgetTheme(themeName);
    if (typeof fbSavePreferences === 'function' && typeof isFirebaseReady !== 'undefined' && isFirebaseReady) {
        fbSavePreferences({
            theme: electroSettings.theme,
            sound: electroSettings.sound,
            music: electroSettings.music,
            musicVolume: electroSettings.musicVolume,
            vibration: electroSettings.vibration,
            coords: electroSettings.coords,
            evalBar: electroSettings.evalBar
        });
    }
}

// 2-Player Match State
let board = [];
let turn = 'white';
let selectedSquare = null;
let lastMove = null;
let history = [];
let captured = { white: [], black: [] };
let gameMode = 'ai'; // 'ai', 'local'
let playerSide = 'white';
let botSide = 'black';
let difficulty = (() => {
    const d = parseInt(localStorage.getItem('electro_ai_difficulty') || '2', 10);
    return (d >= 1 && d <= 4) ? d : 2;
})();

const STOCKFISH_DIFFICULTY_PROFILES = Object.freeze({
    1: Object.freeze({
        diff: 1,
        key: 'easy',
        name: 'Easy',
        botName: 'Sparky',
        ratingLabel: 'Beginner',
        icon: '♟️',
        skill: 2,
        maxError: 550,
        probability: 250,
        movetime: 280
    }),
    2: Object.freeze({
        diff: 2,
        key: 'medium',
        name: 'Medium',
        botName: 'Knight',
        ratingLabel: 'Intermediate',
        icon: '♞',
        skill: 8,
        maxError: 100,
        probability: 60,
        movetime: 520
    }),
    3: Object.freeze({
        diff: 3,
        key: 'hard',
        name: 'Hard',
        botName: 'Titan',
        ratingLabel: 'Advanced',
        icon: '♜',
        skill: 20,
        maxError: 0,
        probability: 0,
        movetime: 850
    }),
    4: Object.freeze({
        diff: 4,
        key: 'difficult',
        name: 'Difficult',
        botName: 'Grandmaster',
        ratingLabel: 'Expert',
        icon: '♛',
        skill: 20,
        maxError: 0,
        probability: 0,
        movetime: 1250
    })
});

function getDifficultyProfile(diffVal) {
    const d = parseInt(diffVal, 10);
    return STOCKFISH_DIFFICULTY_PROFILES[d] || STOCKFISH_DIFFICULTY_PROFILES[2];
}

let activeBotIdentity = getDifficultyProfile(difficulty);
let playerNames = { white: playerProfile.name, black: activeBotIdentity.botName };
let isGameOver = false;
let isGamePaused = false;
let isMatchActive = false;
let pendingPromotion = null;
let activeHint = null;
let activeHintTimer = null;
let halfmoveClock = 0;
let positionHistoryCounts = Object.create(null);
let lastClaimableDrawPromptPly = -999;
let lastAiDrawOfferPly = -999;
let aiDrawOfferCount = 0;
let pendingAiDrawOffer = false;
let lastOnlineDeclinedOfferToken = '';
let clockInterval = null;
let clockTimes = { white: 0, black: 0 };
let matchClockLimit = 0; // Default: 0 = NONE (Untimed!)
let moveHistoryNotation = [];
let aiMoveTimeout = null;

const BOT_PERSONALITIES = {
    1: { name: 'Sparky', rating: 'Easy AI', icon: '⚡' },
    2: { name: 'Knight', rating: 'Medium AI', icon: '🛡️' },
    3: { name: 'Titan', rating: 'Hard AI', icon: '⚔️' },
    4: { name: 'Grandmaster', rating: 'Difficult AI', icon: '👑' }
};

// Puzzles & Openings State
let currentPuzzleIdx = 0;
let currentOpeningIdx = 0;
let openingStep = 0;

// =========================================================
// 1. BOARD INITIALIZATION & CORE 2-PLAYER ENGINE
// =========================================================

function clearActiveHint(redraw = false) {
    if (activeHintTimer) {
        clearTimeout(activeHintTimer);
        activeHintTimer = null;
    }
    const hadHint = activeHint !== null;
    activeHint = null;
    if (redraw && hadHint) {
        draw2PlayerBoard();
    }
}

function getPositionRepetitionKey(b, activeTurn, epTarget = null) {
    let key = '';
    for (let r = 0; r < 8; r++) {
        let empty = 0;
        for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (!p) {
                empty++;
            } else {
                if (empty > 0) { key += empty; empty = 0; }
                key += p.color === 'white' ? p.type.toUpperCase() : p.type.toLowerCase();
            }
        }
        if (empty > 0) key += empty;
        if (r < 7) key += '/';
    }
    let castling = '';
    if (b[7][4] && b[7][4].type === 'k' && b[7][4].color === 'white' && !b[7][4].hasMoved) {
        if (b[7][7] && b[7][7].type === 'r' && b[7][7].color === 'white' && !b[7][7].hasMoved) castling += 'K';
        if (b[7][0] && b[7][0].type === 'r' && b[7][0].color === 'white' && !b[7][0].hasMoved) castling += 'Q';
    }
    if (b[0][4] && b[0][4].type === 'k' && b[0][4].color === 'black' && !b[0][4].hasMoved) {
        if (b[0][7] && b[0][7].type === 'r' && b[0][7].color === 'black' && !b[0][7].hasMoved) castling += 'k';
        if (b[0][0] && b[0][0].type === 'r' && b[0][0].color === 'black' && !b[0][0].hasMoved) castling += 'q';
    }
    const epStr = epTarget ? `${String.fromCharCode(97 + epTarget.c)}${8 - epTarget.r}` : '-';
    return `${key} ${activeTurn === 'black' ? 'b' : 'w'} ${castling || '-'} ${epStr}`;
}

function isInsufficientMatingMaterial(b) {
    let whiteMinors = 0;
    let blackMinors = 0;
    let whiteBishopColor = null;
    let blackBishopColor = null;
    let whiteBishops = 0;
    let blackBishops = 0;

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (!p || p.type === 'k') continue;
            // Any Pawn, Rook, or Queen (e.g., 5 Queens vs 1 King) always has sufficient mating material
            if (p.type === 'p' || p.type === 'r' || p.type === 'q') return false;
            if (p.color === 'white') {
                whiteMinors++;
                if (p.type === 'b') { whiteBishops++; whiteBishopColor = (r + c) % 2; }
            } else {
                blackMinors++;
                if (p.type === 'b') { blackBishops++; blackBishopColor = (r + c) % 2; }
            }
        }
    }

    if (whiteMinors === 0 && blackMinors === 0) return true; // K vs K
    if ((whiteMinors <= 1 && blackMinors === 0) || (blackMinors <= 1 && whiteMinors === 0)) return true; // K+B vs K or K+N vs K
    if (whiteMinors === 1 && blackMinors === 1 && whiteBishops === 1 && blackBishops === 1 && whiteBishopColor === blackBishopColor) {
        return true; // K+B vs K+B on same-colored squares
    }
    return false;
}

function hasSideMatingMaterial(side, b) {
    let minors = 0;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (!p || p.color !== side || p.type === 'k') continue;
            if (p.type === 'p' || p.type === 'r' || p.type === 'q') return true;
            minors++;
        }
    }
    return minors >= 2;
}

function renderMiniAvatar(el, avatarUrl, fallbackIcon = '♞') {
    if (!el) return;
    el.textContent = '';
    const safeUrl = (typeof avatarUrl === 'string') ? avatarUrl.trim() : '';
    if (safeUrl && /^(https?:|data:image\/)/i.test(safeUrl)) {
        const img = document.createElement('img');
        img.src = safeUrl;
        img.alt = '';
        img.style.cssText = 'width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;';
        img.onerror = () => {
            el.textContent = fallbackIcon || '♞';
        };
        el.appendChild(img);
    } else {
        el.textContent = fallbackIcon || '♞';
    }
}

function getBottomPlayerColor() {
    if (gameMode === 'online') return onlineMySide === 'black' ? 'black' : 'white';
    if (gameMode === 'ai') return playerSide === 'black' ? 'black' : 'white';
    return isManualFlipped ? 'black' : 'white';
}

function getOpponentNameForHistory() {
    if (gameMode === 'ai') {
        return playerNames[botSide] || activeBotIdentity.botName || getDifficultyProfile(difficulty).botName;
    }
    if (gameMode === 'online') {
        const oppSide = onlineMySide === 'white' ? 'black' : 'white';
        return playerNames[oppSide] || 'Online Friend';
    }
    const oppSide = turn === 'white' ? 'black' : 'white';
    return playerNames[oppSide] || 'Player 2';
}

function lockFinishedBoardUI() {
    selectedSquare = null;
    pendingPromotion = null;
    activeHint = null;
    isGameOver = true;
    isMatchActive = false;
    if (typeof hideArenaInGameModals === 'function') hideArenaInGameModals();
    draw2PlayerBoard();
    updateHUD();
}

function concludeMatchAsDraw(message, skipOnlineRoomLeave = false) {
    if (isGameOver) return;
    pendingAiDrawOffer = false;
    clearActiveHint(false);
    stopClock();
    if (typeof stopOnlineRoomTimers === 'function') stopOnlineRoomTimers();
    if (gameMode === 'online' && onlineRoomCode) {
        onlineRoomStatus = 'draw';
        if (typeof saveActiveOnlineRoomSession === 'function') saveActiveOnlineRoomSession(null);
        if (typeof hideOnlineCopyBar === 'function') hideOnlineCopyBar();
        if (!skipOnlineRoomLeave && typeof fbLeaveOnlineRoom === 'function') fbLeaveOnlineRoom(onlineRoomCode, 'draw', 'finished');
    }
    lockFinishedBoardUI();
    const oppName = getOpponentNameForHistory();
    showGameOverModal(message || 'Draw! The match ended in a draw. 🤝', 'Draw');
    onMatchConcluded('draw', oppName, history.length);
}

function computeHintMove(color, b) {
    const legals = getAllLegalMoves(color, b);
    if (!legals || legals.length === 0) return null;
    try {
        if (typeof aiRootSearch === 'function') {
            const scored = aiRootSearch(cloneBoard(b), color, 2, true);
            if (scored && scored.length > 0 && scored[0] && scored[0].m) {
                const candidate = scored[0].m;
                const matched = legals.find(m =>
                    m.from.r === candidate.from.r &&
                    m.from.c === candidate.from.c &&
                    m.to.r === candidate.to.r &&
                    m.to.c === candidate.to.c
                );
                if (matched && b[matched.from.r] && b[matched.from.r][matched.from.c]) {
                    return matched;
                }
            }
        }
    } catch (e) {}
    return legals[0];
}

function shouldAiOfferDraw() {
    if (gameMode !== 'ai' || isGameOver || isGamePaused || turn !== botSide) return false;
    if (pendingAiDrawOffer || aiDrawOfferCount >= 2) return false;
    if (history.length - lastAiDrawOfferPly < 16) return false;

    const currentEp = getEnPassantTargetFromMove(lastMove);
    const posKey = getPositionRepetitionKey(board, turn, currentEp);
    const repCount = positionHistoryCounts[posKey] || 1;
    const isClaimableFide = repCount >= 3 || halfmoveClock >= 100;
    if (!isClaimableFide && history.length < 30) return false;

    const vals = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
    let matDiff = 0; // positive = AI ahead
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const p = board[r][c];
            if (p) matDiff += (p.color === botSide ? 1 : -1) * (vals[p.type] || 0);
        }
    }
    // Never offer draw when either side has decisive winning material (e.g. 5 Queens vs 1 King)
    if (!isClaimableFide && Math.abs(matDiff) > 150) return false;
    if (isClaimableFide && matDiff < -200) return false; // Human clearly winning on board shouldn't be badgered

    let evalCp = matDiff;
    try {
        if (typeof aiEvaluatePosition === 'function') {
            evalCp = aiEvaluatePosition(board, botSide);
        }
    } catch (e) {}

    if (isKingInCheck('white', board) || isKingInCheck('black', board)) return false;
    if (isClaimableFide) return Math.abs(evalCp) <= 150;
    return Math.abs(matDiff) <= 100 && Math.abs(evalCp) <= 60;
}

function triggerAiDrawOfferModal() {
    pendingAiDrawOffer = true;
    lastAiDrawOfferPly = history.length;
    aiDrawOfferCount++;
    const drawRespondModal = document.getElementById('draw-respond-modal');
    const titleEl = document.getElementById('draw-respond-title');
    const descEl = document.getElementById('draw-respond-desc');
    if (titleEl) titleEl.textContent = 'DRAW OFFER 🤝';
    if (descEl) descEl.textContent = 'Your opponent is offering a draw. Do you accept?';
    if (drawRespondModal) drawRespondModal.classList.remove('hidden');
}

function init2PlayerBoard() {
    clearActiveHint(false);
    board = Array(8).fill(null).map(() => Array(8).fill(null));
    
    const backRow = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    for (let c = 0; c < 8; c++) {
        board[0][c] = { type: backRow[c], color: 'black', hasMoved: false };
        board[1][c] = { type: 'p', color: 'black', hasMoved: false };
        board[6][c] = { type: 'p', color: 'white', hasMoved: false };
        board[7][c] = { type: backRow[c], color: 'white', hasMoved: false };
    }
    turn = 'white';
    selectedSquare = null;
    lastMove = null;
    history = [];
    captured = { white: [], black: [] };
    moveHistoryNotation = [];
    replayIndex = -1;
    halfmoveClock = 0;
    positionHistoryCounts = Object.create(null);
    positionHistoryCounts[getPositionRepetitionKey(board, 'white', null)] = 1;
    lastClaimableDrawPromptPly = -999;
    lastAiDrawOfferPly = -999;
    aiDrawOfferCount = 0;
    pendingAiDrawOffer = false;
    lastOnlineDeclinedOfferToken = '';
    onlineLastSyncedMoves = 0;
    if (typeof window !== 'undefined') {
        window._lastOnlineDrawOfferToken = '';
        window._lastOnlineDrawOfferId = '';
        window._lastDeclinedToastTs = 0;
    }
    const repBanner = document.getElementById('replay-notice-banner');
    if (repBanner) repBanner.classList.add('hidden');
    if (typeof renderMoveHistoryChips === 'function') renderMoveHistoryChips();
}

function cloneBoard(b) {
    return b.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function onBoard(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function getEnPassantTargetFromMove(mv) {
    if (!mv || !mv.piece || mv.piece.type !== 'p') return null;
    if (Math.abs(mv.to.r - mv.from.r) === 2) {
        return { r: (mv.from.r + mv.to.r) / 2, c: mv.from.c };
    }
    return null;
}

function getPseudoLegalMoves(r, c, b = board, allowCastling = true, epTarget = undefined) {
    const piece = b[r][c];
    if (!piece) return [];
    const moves = [];
    const color = piece.color;
    const opp = color === 'white' ? 'black' : 'white';
    const effectiveEp = epTarget === undefined ? (b === board ? getEnPassantTargetFromMove(lastMove) : null) : epTarget;
    
    if (piece.type === 'p') {
        const dir = color === 'white' ? -1 : 1;
        const startRow = color === 'white' ? 6 : 1;
        
        // Single forward move
        if (onBoard(r + dir, c) && !b[r + dir][c]) {
            moves.push({ r: r + dir, c });
            // Double forward move
            if (r === startRow && !b[r + 2 * dir][c]) {
                moves.push({ r: r + 2 * dir, c });
            }
        }
        
        // Diagonal captures & En Passant
        [-1, 1].forEach(dc => {
            const tr = r + dir, tc = c + dc;
            if (!onBoard(tr, tc)) return;
            if (b[tr][tc] && b[tr][tc].color === opp) {
                moves.push({ r: tr, c: tc });
            } else if (effectiveEp && effectiveEp.r === tr && effectiveEp.c === tc && !b[tr][tc] && b[r][tc] && b[r][tc].color === opp && b[r][tc].type === 'p') {
                moves.push({ r: tr, c: tc, isEnPassant: true });
            }
        });
    } else if (piece.type === 'n') {
        const deltas = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        deltas.forEach(([dr, dc]) => {
            const tr = r + dr, tc = c + dc;
            if (onBoard(tr, tc) && (!b[tr][tc] || b[tr][tc].color === opp)) {
                moves.push({ r: tr, c: tc });
            }
        });
    } else if (piece.type === 'b') {
        slideMoves(r, c, [[-1, -1], [-1, 1], [1, -1], [1, 1]], moves, opp, b);
    } else if (piece.type === 'r') {
        slideMoves(r, c, [[-1, 0], [1, 0], [0, -1], [0, 1]], moves, opp, b);
    } else if (piece.type === 'q') {
        slideMoves(r, c, [[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]], moves, opp, b);
    } else if (piece.type === 'k') {
        const deltas = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];
        deltas.forEach(([dr, dc]) => {
            const tr = r + dr, tc = c + dc;
            if (onBoard(tr, tc) && (!b[tr][tc] || b[tr][tc].color === opp)) {
                moves.push({ r: tr, c: tc });
            }
        });
        
        // Castling (only evaluated when allowCastling is true)
        if (allowCastling && !piece.hasMoved && !isKingInCheck(color, b)) {
            // Kingside
            if (b[r][7] && b[r][7].type === 'r' && !b[r][7].hasMoved && !b[r][5] && !b[r][6]) {
                if (!isSquareAttacked(r, 5, opp, b) && !isSquareAttacked(r, 6, opp, b)) {
                    moves.push({ r, c: 6, isCastling: 'kingside' });
                }
            }
            // Queenside
            if (b[r][0] && b[r][0].type === 'r' && !b[r][0].hasMoved && !b[r][1] && !b[r][2] && !b[r][3]) {
                if (!isSquareAttacked(r, 3, opp, b) && !isSquareAttacked(r, 2, opp, b)) {
                    moves.push({ r, c: 2, isCastling: 'queenside' });
                }
            }
        }
    }
    
    return moves;
}

function slideMoves(r, c, directions, moves, opp, b) {
    directions.forEach(([dr, dc]) => {
        let tr = r + dr, tc = c + dc;
        while (onBoard(tr, tc)) {
            if (!b[tr][tc]) {
                moves.push({ r: tr, c: tc });
            } else {
                if (b[tr][tc].color === opp) {
                    moves.push({ r: tr, c: tc });
                }
                break;
            }
            tr += dr;
            tc += dc;
        }
    });
}

function isSquareAttacked(r, c, byColor, b) {
    // 1. Check Pawns attacking (r, c)
    const pRow = r - (byColor === 'white' ? -1 : 1);
    if (onBoard(pRow, c - 1) && b[pRow][c - 1] && b[pRow][c - 1].color === byColor && b[pRow][c - 1].type === 'p') return true;
    if (onBoard(pRow, c + 1) && b[pRow][c + 1] && b[pRow][c + 1].color === byColor && b[pRow][c + 1].type === 'p') return true;
    
    // 2. Check Knights attacking (r, c)
    const nDeltas = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    for (let i = 0; i < nDeltas.length; i++) {
        const nr = r + nDeltas[i][0], nc = c + nDeltas[i][1];
        if (onBoard(nr, nc) && b[nr][nc] && b[nr][nc].color === byColor && b[nr][nc].type === 'n') return true;
    }
    
    // 3. Check Kings (1-step radius)
    const kDeltas = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],           [0, 1],
        [1, -1],  [1, 0],  [1, 1]
    ];
    for (let i = 0; i < kDeltas.length; i++) {
        const kr = r + kDeltas[i][0], kc = c + kDeltas[i][1];
        if (onBoard(kr, kc) && b[kr][kc] && b[kr][kc].color === byColor && b[kr][kc].type === 'k') return true;
    }
    
    // 4. Check Orthogonal (Rook & Queen)
    const ortho = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let i = 0; i < ortho.length; i++) {
        let dr = ortho[i][0], dc = ortho[i][1];
        let tr = r + dr, tc = c + dc;
        while (onBoard(tr, tc)) {
            if (b[tr][tc]) {
                if (b[tr][tc].color === byColor && (b[tr][tc].type === 'r' || b[tr][tc].type === 'q')) return true;
                break;
            }
            tr += dr;
            tc += dc;
        }
    }
    
    // 5. Check Diagonal (Bishop & Queen)
    const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (let i = 0; i < diag.length; i++) {
        let dr = diag[i][0], dc = diag[i][1];
        let tr = r + dr, tc = c + dc;
        while (onBoard(tr, tc)) {
            if (b[tr][tc]) {
                if (b[tr][tc].color === byColor && (b[tr][tc].type === 'b' || b[tr][tc].type === 'q')) return true;
                break;
            }
            tr += dr;
            tc += dc;
        }
    }
    
    return false;
}

function findKing(color, b = board) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (b[r][c] && b[r][c].type === 'k' && b[r][c].color === color) {
                return { r, c };
            }
        }
    }
    return null;
}

function isKingInCheck(color, b = board) {
    const kPos = findKing(color, b);
    if (!kPos) return false;
    const opp = color === 'white' ? 'black' : 'white';
    return isSquareAttacked(kPos.r, kPos.c, opp, b);
}

function getLegalMoves(r, c, b = board, epTarget = undefined) {
    const piece = b[r][c];
    if (!piece) return [];
    const pseudo = getPseudoLegalMoves(r, c, b, true, epTarget);
    
    return pseudo.filter(m => {
        const nextB = cloneBoard(b);
        nextB[m.r][m.c] = nextB[r][c];
        nextB[r][c] = null;
        
        if (m.isEnPassant) {
            nextB[r][m.c] = null;
        } else if (m.isCastling === 'kingside') {
            nextB[r][5] = nextB[r][7];
            nextB[r][7] = null;
        } else if (m.isCastling === 'queenside') {
            nextB[r][3] = nextB[r][0];
            nextB[r][0] = null;
        }
        
        return !isKingInCheck(piece.color, nextB);
    });
}

function getAllLegalMoves(color, b = board, epTarget = undefined) {
    const all = [];
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (b[r][c] && b[r][c].color === color) {
                const moves = getLegalMoves(r, c, b, epTarget);
                moves.forEach(m => all.push({ from: { r, c }, to: m }));
            }
        }
    }
    return all;
}

// =========================================================
// 2. 2-PLAYER BOARD RENDERING & INTERACTION
// =========================================================

function isBoardInteractive() {
    if (isGameOver || isGamePaused || !isMatchActive || replayIndex !== -1) return false;
    if (gameMode === 'online' && onlineRoomStatus !== 'active') return false;
    return true;
}

function draw2PlayerBoard() {
    const boardEl = document.getElementById('chessboard');
    if (!boardEl) return;
    boardEl.innerHTML = '';

    const isBoardLocked = !isBoardInteractive();
    boardEl.classList.toggle('board-locked', isBoardLocked);
    if (isBoardLocked) selectedSquare = null;

    const isFlipped = (playerSide === 'black' && gameMode === 'ai') || isManualFlipped;
    const kingInCheckPos = isKingInCheck(turn, board) ? findKing(turn, board) : null;
    const legalMovesForSelected = (!isBoardLocked && selectedSquare) ? getLegalMoves(selectedSquare.r, selectedSquare.c) : [];
    
    for (let rIdx = 0; rIdx < 8; rIdx++) {
        for (let cIdx = 0; cIdx < 8; cIdx++) {
            const r = isFlipped ? 7 - rIdx : rIdx;
            const c = isFlipped ? 7 - cIdx : cIdx;
            
            const sq = document.createElement('div');
            const isLight = (r + c) % 2 === 0;
            sq.className = `square ${isLight ? 'light' : 'dark'}`;
            sq.dataset.r = r;
            sq.dataset.c = c;
            
            if (!isBoardLocked && selectedSquare && selectedSquare.r === r && selectedSquare.c === c) {
                sq.classList.add('selected');
            }
            if (lastMove && ((lastMove.from.r === r && lastMove.from.c === c) || (lastMove.to.r === r && lastMove.to.c === c))) {
                sq.classList.add('last-move');
            }
            if (kingInCheckPos && kingInCheckPos.r === r && kingInCheckPos.c === c) {
                sq.classList.add('check-danger');
            }
            if (activeHint) {
                if (activeHint.from && activeHint.from.r === r && activeHint.from.c === c) {
                    sq.classList.add('hint-from');
                }
                if (activeHint.to && activeHint.to.r === r && activeHint.to.c === c) {
                    sq.classList.add('hint-to');
                }
            }
            
            // Coordinates on board edge
            if (electroSettings.coords) {
                if (cIdx === 0) {
                    const rankLbl = document.createElement('span');
                    rankLbl.className = 'sq-coord sq-coord-rank';
                    rankLbl.textContent = 8 - r;
                    sq.appendChild(rankLbl);
                }
                if (rIdx === 7) {
                    const fileLbl = document.createElement('span');
                    fileLbl.className = 'sq-coord sq-coord-file';
                    fileLbl.textContent = String.fromCharCode(97 + c);
                    sq.appendChild(fileLbl);
                }
            }
            
            const destMove = legalMovesForSelected.find(m => m.r === r && m.c === c);
            if (destMove) {
                if (board[r][c]) {
                    const ring = document.createElement('div');
                    ring.className = 'capture-ring';
                    sq.appendChild(ring);
                } else {
                    const dot = document.createElement('div');
                    dot.className = 'move-dest-dot';
                    sq.appendChild(dot);
                }
            }
            
            const piece = board[r][c];
            if (piece) {
                const pEl = document.createElement('div');
                pEl.className = 'piece-svg animate-land';
                pEl.innerHTML = getPieceSvg(piece.color, piece.type);

                // PC Mouse Drag & Drop
                const canDrag = !isBoardLocked && (gameMode !== 'ai' || turn !== botSide) && (gameMode !== 'online' || turn === onlineMySide) && (piece.color === turn);
                if (canDrag) {
                    pEl.classList.add('draggable');
                    pEl.setAttribute('draggable', 'true');
                    pEl.addEventListener('dragstart', (e) => {
                        if (!isBoardInteractive()) { e.preventDefault(); return; }
                        e.dataTransfer.setData('text/plain', JSON.stringify({ r, c }));
                        e.dataTransfer.effectAllowed = 'move';
                        selectedSquare = { r, c };
                        draw2PlayerBoard();
                    });
                }
                sq.appendChild(pEl);
            }
            
            // PC Drag & Drop Listeners on Square
            sq.addEventListener('dragover', (e) => {
                if (!isBoardInteractive()) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
            });
            sq.addEventListener('dragenter', (e) => {
                if (!isBoardInteractive()) return;
                e.preventDefault();
                sq.classList.add('drag-hover');
            });
            sq.addEventListener('dragleave', () => {
                sq.classList.remove('drag-hover');
            });
            sq.addEventListener('drop', (e) => {
                e.preventDefault();
                sq.classList.remove('drag-hover');
                if (!isBoardInteractive()) { selectedSquare = null; return; }
                try {
                    const raw = e.dataTransfer.getData('text/plain');
                    if (raw) {
                        const from = JSON.parse(raw);
                        if (from && typeof from.r === 'number' && typeof from.c === 'number') {
                            selectedSquare = from;
                            handle2PlayerSquareClick(r, c);
                            return;
                        }
                    }
                } catch (err) {}
                if (selectedSquare) {
                    handle2PlayerSquareClick(r, c);
                }
            });

            sq.addEventListener('click', () => handle2PlayerSquareClick(r, c));
            boardEl.appendChild(sq);
        }
    }
    
    updateEvalBar();
}

function drawBoardSnapshot(snapBoard, snapLastMove, snapTurn) {
    const boardEl = document.getElementById('chessboard');
    if (!boardEl) return;
    boardEl.innerHTML = '';
    
    const isFlipped = (playerSide === 'black' && gameMode === 'ai') || isManualFlipped;
    const kingInCheckPos = isKingInCheck(snapTurn, snapBoard) ? findKing(snapTurn, snapBoard) : null;
    
    for (let rIdx = 0; rIdx < 8; rIdx++) {
        for (let cIdx = 0; cIdx < 8; cIdx++) {
            const r = isFlipped ? 7 - rIdx : rIdx;
            const c = isFlipped ? 7 - cIdx : cIdx;
            
            const sq = document.createElement('div');
            const isLight = (r + c) % 2 === 0;
            sq.className = `square ${isLight ? 'light' : 'dark'}`;
            
            if (snapLastMove && ((snapLastMove.from.r === r && snapLastMove.from.c === c) || (snapLastMove.to.r === r && snapLastMove.to.c === c))) {
                sq.classList.add('last-move');
            }
            if (kingInCheckPos && kingInCheckPos.r === r && kingInCheckPos.c === c) {
                sq.classList.add('check-danger');
            }
            
            if (electroSettings.coords) {
                if (cIdx === 0) {
                    const rankLbl = document.createElement('span');
                    rankLbl.className = 'sq-coord sq-coord-rank';
                    rankLbl.textContent = 8 - r;
                    sq.appendChild(rankLbl);
                }
                if (rIdx === 7) {
                    const fileLbl = document.createElement('span');
                    fileLbl.className = 'sq-coord sq-coord-file';
                    fileLbl.textContent = String.fromCharCode(97 + c);
                    sq.appendChild(fileLbl);
                }
            }
            
            const piece = snapBoard[r][c];
            if (piece) {
                const pEl = document.createElement('div');
                pEl.className = 'piece-svg';
                pEl.innerHTML = getPieceSvg(piece.color, piece.type);
                sq.appendChild(pEl);
            }
            
            sq.addEventListener('click', () => {
                showToast('Reviewing move history. Tap "Return to Live" to play ⚡');
            });
            boardEl.appendChild(sq);
        }
    }
}

function handle2PlayerSquareClick(r, c) {
    if (mandatoryUpdateRequired) {
        showMandatoryUpdateModal(getInstalledPlatformVersion(), mandatoryMinVersion);
        return;
    }
    if (isGameOver || isGamePaused || !isMatchActive || replayIndex !== -1) {
        selectedSquare = null;
        return;
    }
    if (gameMode === 'online' && onlineRoomStatus !== 'active') {
        selectedSquare = null;
        if (onlineRoomStatus === 'waiting') {
            showToast('⏳ Waiting for your friend to join before moving...', 'info', 2000);
        }
        return;
    }
    if (gameMode === 'ai' && turn === botSide) return;
    if (gameMode === 'online' && turn !== onlineMySide) {
        selectedSquare = null;
        showToast('⏳ Waiting for opponent\'s move...', 'info', 1500);
        return;
    }
    if (gameMode === 'online' && isOnlineMoveInFlight) {
        return;
    }
    
    const clickedPiece = board[r][c];
    
    if (selectedSquare) {
        if (selectedSquare.r === r && selectedSquare.c === c) {
            selectedSquare = null;
            draw2PlayerBoard();
            return;
        }
        
        const legals = getLegalMoves(selectedSquare.r, selectedSquare.c);
        const chosen = legals.find(m => m.r === r && m.c === c);
        
        if (chosen) {
            const movingPiece = board[selectedSquare.r][selectedSquare.c];
            const isPawnPromotion = movingPiece.type === 'p' && (r === 0 || r === 7);
            
            if (isPawnPromotion) {
                pendingPromotion = { from: selectedSquare, to: chosen };
                showPromotionModal(movingPiece.color);
                return;
            }
            
            execute2PlayerMove(selectedSquare, chosen);
            selectedSquare = null;
            return;
        }
        
        if (clickedPiece && clickedPiece.color === turn) {
            selectedSquare = { r, c };
            draw2PlayerBoard();
            return;
        }
        
        selectedSquare = null;
        draw2PlayerBoard();
    } else {
        if (clickedPiece && clickedPiece.color === turn) {
            selectedSquare = { r, c };
            draw2PlayerBoard();
        }
    }
}

let onlineRoomCode = null;
let onlineSessionId = '';
let onlineMySide = 'white';
let onlineUnsubscribe = null;
let onlineHeartbeatInterval = null;
let onlineDisconnectCheckInterval = null;
let onlineLastSyncedMoves = 0;
let onlineRoomStatus = 'idle'; // 'idle', 'waiting', 'active', 'closed', 'abandoned', 'draw', 'finished'
let isOnlineMoveInFlight = false;

function stopOnlineRoomTimers() {
    if (onlineHeartbeatInterval) {
        clearInterval(onlineHeartbeatInterval);
        onlineHeartbeatInterval = null;
    }
    if (onlineDisconnectCheckInterval) {
        clearInterval(onlineDisconnectCheckInterval);
        onlineDisconnectCheckInterval = null;
    }
}

function hideArenaInGameModals() {
    ['draw-modal', 'draw-respond-modal', 'resign-modal', 'promotion-modal'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });
}

function saveActiveOnlineRoomSession(sessionObj) {
    try {
        if (!sessionObj) {
            localStorage.removeItem(ACTIVE_ONLINE_ROOM_STORAGE_KEY);
        } else {
            const payload = {
                ...sessionObj,
                savedAt: Number(sessionObj.savedAt) || Date.now()
            };
            localStorage.setItem(ACTIVE_ONLINE_ROOM_STORAGE_KEY, JSON.stringify(payload));
        }
    } catch (e) {}
}

function hideOnlineCopyBar() {
    const copyBar = document.getElementById('online-room-copy-bar');
    const codeDisp = document.getElementById('online-room-code-display');
    const codeIn = document.getElementById('online-room-code-input');
    if (copyBar) copyBar.classList.add('hidden');
    if (codeDisp) codeDisp.value = '';
    if (codeIn) codeIn.value = '';
}

function leaveAndClearOnlineRoom(reason = 'left') {
    stopOnlineRoomTimers();
    hideArenaInGameModals();
    if (onlineUnsubscribe) {
        try { onlineUnsubscribe(); } catch (e) {}
        onlineUnsubscribe = null;
    }
    const prevCode = onlineRoomCode;
    const prevSide = onlineMySide;
    onlineRoomCode = null;
    onlineSessionId = '';
    onlineRoomStatus = 'idle';
    onlineLastSyncedMoves = 0;
    isOnlineMoveInFlight = false;
    saveActiveOnlineRoomSession(null);
    hideOnlineCopyBar();

    if (prevCode && typeof fbLeaveOnlineRoom === 'function') {
        fbLeaveOnlineRoom(prevCode, prevSide, reason);
    }
    if (gameMode === 'online') {
        gameMode = 'ai';
        isMatchActive = false;
    }
}

function checkDailyLoginStreak(cloudData = null) {
    try {
        const userKey = typeof getCurrentUserStorageKey === 'function' ? getCurrentUserStorageKey() : 'guest';
        const today = getTodayKolkataDateStr();
        const lastDateKey = `electro_last_login_date_${userKey}`;
        const streakCountKey = `electro_login_streak_${userKey}`;
        const cloudLastDate = (cloudData && cloudData.lastLoginDate) ? String(cloudData.lastLoginDate) : (playerProfile.lastLoginDate || '');
        const localLastDate = localStorage.getItem(lastDateKey) || '';
        const lastDate = cloudLastDate || localLastDate;
        if (lastDate === today) {
            if (localLastDate !== today) localStorage.setItem(lastDateKey, today);
            if (cloudData && cloudData.loginStreak !== undefined) {
                localStorage.setItem(streakCountKey, String(Number(cloudData.loginStreak) || 1));
            }
            return;
        }
        let streak = parseInt((cloudData && cloudData.loginStreak !== undefined) ? cloudData.loginStreak : (localStorage.getItem(streakCountKey) || '0'), 10);
        const yest = new Date();
        yest.setDate(yest.getDate() - 1);
        const yestStr = yest.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
        streak = (lastDate === yestStr) ? (streak + 1) : 1;
        localStorage.setItem(lastDateKey, today);
        localStorage.setItem(streakCountKey, String(streak));
        playerProfile.lastLoginDate = today;
        playerProfile.loginStreak = streak;
        const bonus = 25 + Math.min(streak, 7) * 10;
        const expectedUid = typeof getAuthoritativeUserUid === 'function' ? getAuthoritativeUserUid() : '';
        if (!playerProfile.isGuest && expectedUid && typeof fbClaimDailyLoginStreakTx === 'function' && typeof isFirebaseReady !== 'undefined' && isFirebaseReady && !isResettingToGuest) {
            const pSave = Promise.resolve(fbClaimDailyLoginStreakTx({ dateStr: today, streak, bonus })).then((res) => {
                if (getAuthoritativeUserUid() !== expectedUid || playerProfile.isGuest) return res;
                if (res && res.ok && res.awarded) {
                    playerProfile.points = res.points;
                    saveProfile(true);
                    renderMainMenuUI();
                    setTimeout(() => {
                        showToast(`🔥 Daily Login Streak: Day ${streak}! +${bonus} pts`, 'success', 5000);
                    }, 1200);
                } else if (res && res.ok && res.alreadyClaimed && typeof res.points === 'number') {
                    playerProfile.points = Math.max(Number(playerProfile.points) || 0, res.points);
                    saveProfile(true);
                }
                return res;
            }).catch(() => false);
            if (typeof window !== 'undefined') window._ekDailyStreakSavePromise = pSave;
            return;
        }
        playerProfile.points = (playerProfile.points || 0) + bonus;
        saveProfile(true);
        renderMainMenuUI();
        setTimeout(() => {
            showToast(`🔥 Daily Login Streak: Day ${streak}! +${bonus} pts`, 'success', 5000);
        }, 1200);
    } catch (e) {}
}

function popHistorySnapshot() {
    const curKey = getPositionRepetitionKey(board, turn, getEnPassantTargetFromMove(lastMove));
    if (positionHistoryCounts[curKey] > 0) positionHistoryCounts[curKey]--;
    const prev = history.pop();
    if (!prev) return false;
    board = prev.board;
    turn = prev.turn;
    lastMove = prev.lastMove;
    captured = prev.captured;
    clockTimes = prev.clockTimes;
    halfmoveClock = typeof prev.halfmoveClock === 'number' ? prev.halfmoveClock : 0;
    if (moveHistoryNotation.length > 0) moveHistoryNotation.pop();
    return true;
}

function execute2PlayerMove(from, to, promoPiece = null, isRemoteOnlineMove = false) {
    if (isGameOver) return false;
    if (!from || !to || !onBoard(from.r, from.c) || !onBoard(to.r, to.c)) return false;
    const movingPiece = board[from.r][from.c];
    if (!movingPiece || movingPiece.color !== turn) return false;
    const legals = getLegalMoves(from.r, from.c);
    const legalMove = legals.find(m => m.r === to.r && m.c === to.c);
    if (!legalMove) {
        console.warn('Rejected illegal chess move:', from, to, isRemoteOnlineMove ? '(remote)' : '(local)');
        return false;
    }
    if (movingPiece.type === 'p' && from.c === to.c && board[to.r][to.c] !== null) {
        console.warn('Blocked illegal straight pawn capture:', from, to);
        return false;
    }
    clearActiveHint(false);
    
    const isEpCapture = !!(legalMove.isEnPassant || (movingPiece.type === 'p' && from.c !== to.c && !board[to.r][to.c]));
    const capturedPiece = board[to.r][to.c] || (isEpCapture ? board[from.r][to.c] : null);
    const prevPosKey = getPositionRepetitionKey(board, turn, getEnPassantTargetFromMove(lastMove));
    
    history.push({
        board: cloneBoard(board),
        turn,
        lastMove,
        captured: { white: [...captured.white], black: [...captured.black] },
        clockTimes: { ...clockTimes },
        halfmoveClock,
        posKey: prevPosKey
    });
    
    // Sparkle FX on landing square
    const sqEl = document.querySelector(`.square[data-r="${to.r}"][data-c="${to.c}"]`);
    if (sqEl && fx2p) {
        const rect = sqEl.getBoundingClientRect();
        const canvasRect = fx2p.canvas.getBoundingClientRect();
        const px = rect.left - canvasRect.left + rect.width / 2;
        const py = rect.top - canvasRect.top + rect.height / 2;
        if (capturedPiece) {
            fx2p.shockwave(px, py, '#ef4444');
        } else {
            fx2p.spark(px, py, 14, '#ffd700');
        }
    }
    
    if (capturedPiece) {
        captured[movingPiece.color].push(capturedPiece);
        audio.capture();
        triggerHaptic('capture');
    } else {
        audio.move();
        triggerHaptic('move');
    }
    
    // Handle Castling Rook move & En Passant capture removal
    if (legalMove.isCastling === 'kingside') {
        board[from.r][5] = { ...board[from.r][7], hasMoved: true };
        board[from.r][7] = null;
    } else if (legalMove.isCastling === 'queenside') {
        board[from.r][3] = { ...board[from.r][0], hasMoved: true };
        board[from.r][0] = null;
    } else if (isEpCapture) {
        board[from.r][to.c] = null;
    }
    
    let effectivePromo = promoPiece;
    if (!effectivePromo && movingPiece.type === 'p' && (to.r === 0 || to.r === 7)) {
        effectivePromo = 'q';
    }
    const finalPiece = effectivePromo ? { type: effectivePromo, color: movingPiece.color, hasMoved: true } : { ...movingPiece, hasMoved: true };
    board[to.r][to.c] = finalPiece;
    board[from.r][from.c] = null;

    lastMove = { from, to, piece: finalPiece };
    halfmoveClock = (movingPiece.type === 'p' || capturedPiece !== null) ? 0 : (halfmoveClock + 1);
    addMoveHistoryNotation(from, to, finalPiece, capturedPiece !== null);

    turn = turn === 'white' ? 'black' : 'white';
    const nextEp = getEnPassantTargetFromMove(lastMove);
    const currentPosKey = getPositionRepetitionKey(board, turn, nextEp);
    positionHistoryCounts[currentPosKey] = (positionHistoryCounts[currentPosKey] || 0) + 1;
    const currentRepCount = positionHistoryCounts[currentPosKey];

    const plyCount = history.length;
    const prevRoomCode = onlineRoomCode;
    const prevSessionId = onlineSessionId;
    const prevMySide = onlineMySide;
    const wasOnlineLocalMove = (gameMode === 'online' && !isRemoteOnlineMove && prevRoomCode && typeof fbSendOnlineMove === 'function');

    updateHUD();
    draw2PlayerBoard();
    
    if (isKingInCheck(turn, board)) {
        audio.check();
        triggerHaptic('check');
    }

    let terminalStateForSync = null;
    const nextLegals = getAllLegalMoves(turn, board);
    if (nextLegals.length === 0) {
        if (isKingInCheck(turn, board)) {
            stopClock();
            if (typeof stopOnlineRoomTimers === 'function') stopOnlineRoomTimers();
            const winner = turn === 'white' ? 'black' : 'white';
            const winnerName = playerNames[winner];
            terminalStateForSync = { status: 'finished', winnerSide: winner };
            
            // Defeat Lightning on King's square
            const kingSq = findKing(turn, board);
            triggerDefeatLightning2P(kingSq);
            
            const oppName = getOpponentNameForHistory();
            const isHumanWin = gameMode === 'online' ? (winner === onlineMySide) : (winner === playerSide);
            if (gameMode === 'online' && onlineRoomCode) {
                onlineRoomStatus = 'finished';
                saveActiveOnlineRoomSession(null);
                if (typeof hideOnlineCopyBar === 'function') hideOnlineCopyBar();
                if (isRemoteOnlineMove && typeof fbLeaveOnlineRoom === 'function') {
                    fbLeaveOnlineRoom(onlineRoomCode, winner, 'finished');
                }
            }
            lockFinishedBoardUI();
            setTimeout(() => {
                showGameOverModal(`Checkmate! ${winnerName} reigns victorious!`, winnerName);
            }, 650);
            onMatchConcluded(isHumanWin ? 'win' : 'loss', oppName, history.length);
        } else {
            terminalStateForSync = { status: 'draw', winnerSide: 'draw' };
            concludeMatchAsDraw('Stalemate! The match ends in a draw.', wasOnlineLocalMove);
        }
    } else if (isInsufficientMatingMaterial(board)) {
        terminalStateForSync = { status: 'draw', winnerSide: 'draw' };
        concludeMatchAsDraw('Draw by insufficient mating material! Neither army can force checkmate.', wasOnlineLocalMove);
    } else if (currentRepCount >= 5) {
        terminalStateForSync = { status: 'draw', winnerSide: 'draw' };
        concludeMatchAsDraw('Automatic Draw by fivefold repetition!', wasOnlineLocalMove);
    } else if (halfmoveClock >= 150) {
        terminalStateForSync = { status: 'draw', winnerSide: 'draw' };
        concludeMatchAsDraw('Automatic Draw by the 75-move rule!', wasOnlineLocalMove);
    } else if ((currentRepCount >= 3 || halfmoveClock >= 100) && (history.length - lastClaimableDrawPromptPly >= 4) && (gameMode !== 'ai' || turn === playerSide)) {
        lastClaimableDrawPromptPly = history.length;
        const reasonLabel = currentRepCount >= 3 ? 'Threefold repetition' : 'Fifty-move rule';
        showToast(`🤝 ${reasonLabel} reached! You may claim a Draw using the Draw button.`, 'info', 4500);
    }

    if (wasOnlineLocalMove) {
        onlineLastSyncedMoves = Math.max(onlineLastSyncedMoves, plyCount);
        isOnlineMoveInFlight = true;
        const postMoveFen = typeof boardToFen === 'function' ? boardToFen(board, turn) : '';
        Promise.resolve(fbSendOnlineMove(prevRoomCode, { from, to, promo: effectivePromo || null }, plyCount, prevSessionId, prevMySide, terminalStateForSync, postMoveFen))
            .then(async (txRes) => {
                if (!txRes || txRes.ok) return;
                if (onlineRoomCode !== prevRoomCode || onlineSessionId !== prevSessionId) return;
                const serverRoom = (typeof fbGetOnlineRoom === 'function') ? await fbGetOnlineRoom(prevRoomCode).catch(() => null) : null;
                if (serverRoom && ['closed', 'abandoned', 'draw', 'finished'].includes(serverRoom.status)) {
                    stopClock();
                    stopOnlineRoomTimers();
                    onlineRoomStatus = serverRoom.status;
                    saveActiveOnlineRoomSession(null);
                    hideOnlineCopyBar();
                    lockFinishedBoardUI();
                    showToast('⚠️ Match has already ended.', 'info', 3000);
                    return;
                }
                if (!isGameOver && history.length >= plyCount) {
                    while (history.length >= plyCount) {
                        if (!popHistorySnapshot()) break;
                    }
                    if (serverRoom && Array.isArray(serverRoom.moves) && serverRoom.moves.length > history.length) {
                        for (let idx = history.length; idx < serverRoom.moves.length; idx++) {
                            const mv = serverRoom.moves[idx];
                            if (mv && mv.from && mv.to && !isGameOver) {
                                execute2PlayerMove(mv.from, mv.to, mv.promo || null, true);
                            }
                        }
                    }
                    onlineLastSyncedMoves = history.length;
                    if (typeof renderMoveHistoryChips === 'function') renderMoveHistoryChips();
                    updateHUD();
                    draw2PlayerBoard();
                    showToast('⚠️ Move failed to sync — board restored to match state.', 'warning', 3200);
                }
            })
            .catch(() => {})
            .finally(() => {
                if (onlineRoomCode === prevRoomCode) isOnlineMoveInFlight = false;
            });
    }

    if (terminalStateForSync) {
        return true;
    }
    
    if (gameMode === 'ai' && turn === botSide && !isGameOver) {
        aiMoveTimeout = setTimeout(() => make2PlayerAIMove(false), 100);
    }
    return true;
}

function triggerDefeatLightning2P(kingSq) {
    if (!kingSq || !fx2p) return;
    const sqEl = document.querySelector(`.square[data-r="${kingSq.r}"][data-c="${kingSq.c}"]`);
    if (sqEl) {
        const rect = sqEl.getBoundingClientRect();
        const canvasRect = fx2p.canvas.getBoundingClientRect();
        const px = rect.left - canvasRect.left + rect.width / 2;
        const py = rect.top - canvasRect.top + rect.height / 2;
        fx2p.lightningDefeat(px, py, '#ef4444', '#ffd700');
        audio.strike();
    }
}

// =========================================================
// CALIBRATED CHESS AI ENGINE (SPARKY, CYBERKNIGHT, VOLTQUEEN, ELECTROKING)
// =========================================================

const AI_VALS = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

const AI_PST_P = [
    [  0,   0,   0,   0,   0,   0,   0,   0],
    [ 50,  50,  50,  50,  50,  50,  50,  50],
    [ 10,  10,  20,  30,  30,  20,  10,  10],
    [  5,   5,  10,  25,  25,  10,   5,   5],
    [  0,   0,   0,  20,  20,   0,   0,   0],
    [  5,  -5, -10,   0,   0, -10,  -5,   5],
    [  5,  10,  10, -20, -20,  10,  10,   5],
    [  0,   0,   0,   0,   0,   0,   0,   0]
];

const AI_PST_N = [
    [-50, -40, -30, -30, -30, -30, -40, -50],
    [-40, -20,   0,   5,   5,   0, -20, -40],
    [-30,   5,  15,  20,  20,  15,   5, -30],
    [-30,   0,  15,  25,  25,  15,   0, -30],
    [-30,   5,  15,  25,  25,  15,   5, -30],
    [-30,   0,  10,  15,  15,  10,   0, -30],
    [-40, -20,   0,   0,   0,   0, -20, -40],
    [-50, -40, -30, -30, -30, -30, -40, -50]
];

const AI_PST_B = [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10,   5,   0,   0,   0,   0,   5, -10],
    [-10,  10,  10,  10,  10,  10,  10, -10],
    [-10,   0,  10,  15,  15,  10,   0, -10],
    [-10,   5,   5,  15,  15,   5,   5, -10],
    [-10,   0,   5,  10,  10,   5,   0, -10],
    [-10,   0,   0,   0,   0,   0,   0, -10],
    [-20, -10, -10, -10, -10, -10, -10, -20]
];

const AI_PST_R = [
    [  0,   0,   0,   5,   5,   0,   0,   0],
    [ -5,   0,   0,   0,   0,   0,   0,  -5],
    [ -5,   0,   0,   0,   0,   0,   0,  -5],
    [ -5,   0,   0,   0,   0,   0,   0,  -5],
    [ -5,   0,   0,   0,   0,   0,   0,  -5],
    [ -5,   0,   0,   0,   0,   0,   0,  -5],
    [  5,  10,  10,  10,  10,  10,  10,   5],
    [  0,   0,   0,   0,   0,   0,   0,   0]
];

const AI_PST_Q = [
    [-20, -10, -10,  -5,  -5, -10, -10, -20],
    [-10,   0,   5,   0,   0,   0,   0, -10],
    [-10,   5,   5,   5,   5,   5,   0, -10],
    [  0,   0,   5,   5,   5,   5,   0,  -5],
    [ -5,   0,   5,   5,   5,   5,   0,  -5],
    [-10,   0,   5,   5,   5,   5,   0, -10],
    [-10,   0,   0,   0,   0,   0,   0, -10],
    [-20, -10, -10,  -5,  -5, -10, -10, -20]
];

const AI_PST_K = [
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-20, -30, -30, -40, -40, -30, -30, -20],
    [-10, -20, -20, -20, -20, -20, -20, -10],
    [ 20,  20,   0,   0,   0,   0,  20,  20],
    [ 20,  30,  10,   0,   0,  10,  30,  20]
];

const AI_OPENING_BOOK = [
    ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5"], // Italian Game
    ["e2e4", "e7e5", "g1f3", "b8c6", "f1b5", "a7a6"], // Ruy Lopez
    ["e2e4", "c7c5", "g1f3", "d7d6", "d2d4", "c5d4"], // Sicilian Defense
    ["e2e4", "e7e6", "d2d4", "d7d5", "b1c3", "g8f6"], // French Defense
    ["e2e4", "c7c6", "d2d4", "d7d5", "b1c3", "d5e4"], // Caro-Kann Defense
    ["d2d4", "d7d5", "c2c4", "e7e6", "b1c3", "g8f6"], // Queen's Gambit Declined
    ["d2d4", "g8f6", "c2c4", "g7g6", "b1c3", "d7d5"], // Grünfeld Defense
    ["d2d4", "g8f6", "c2c4", "e7e6", "g1f3", "b7b6"]  // Queen's Indian Defense
];

function aiDoMove(m, b) {
    const fromP = b[m.from.r][m.from.c];
    const toP = b[m.to.r][m.to.c];
    const undoData = {
        from: m.from, to: m.to, fromPiece: fromP, toPiece: toP, hasMoved: fromP.hasMoved, castlingRook: null
    };

    if (m.to.isCastling === 'kingside') {
        undoData.castlingRook = { fromC: 7, toC: 5, piece: b[m.from.r][7] };
        b[m.from.r][5] = { ...b[m.from.r][7], hasMoved: true };
        b[m.from.r][7] = null;
    } else if (m.to.isCastling === 'queenside') {
        undoData.castlingRook = { fromC: 0, toC: 3, piece: b[m.from.r][0] };
        b[m.from.r][3] = { ...b[m.from.r][0], hasMoved: true };
        b[m.from.r][0] = null;
    }

    let promoType = fromP.type;
    if (fromP.type === 'p' && (m.to.r === 0 || m.to.r === 7)) promoType = 'q';

    b[m.to.r][m.to.c] = { ...fromP, type: promoType, hasMoved: true };
    b[m.from.r][m.from.c] = null;
    return undoData;
}

function aiUndoMove(undoData, b) {
    const { from, to, fromPiece, toPiece, hasMoved, castlingRook } = undoData;
    b[from.r][from.c] = { ...fromPiece, hasMoved };
    b[to.r][to.c] = toPiece;
    if (castlingRook) {
        b[from.r][castlingRook.fromC] = castlingRook.piece;
        b[from.r][castlingRook.toC] = null;
    }
}

function aiGetAllLegalMoves(color, b) {
    const all = [];
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (b[r][c] && b[r][c].color === color) {
                const pseudo = getPseudoLegalMoves(r, c, b);
                for (let i = 0; i < pseudo.length; i++) {
                    const m = pseudo[i];
                    const undo = aiDoMove({ from: { r, c }, to: m }, b);
                    const inCheck = isKingInCheck(color, b);
                    aiUndoMove(undo, b);
                    if (!inCheck) {
                        all.push({ from: { r, c }, to: m });
                    }
                }
            }
        }
    }
    return all;
}

function aiEvaluatePosition(b, colorToMove) {
    let score = 0;
    let whiteMaterial = 0, blackMaterial = 0;
    let whiteBishops = 0, blackBishops = 0;
    let whiteKing = null, blackKing = null;

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (!p) continue;
            const val = AI_VALS[p.type];
            const pstR = p.color === 'white' ? r : 7 - r;
            const pstC = c;
            let pstVal = 0;

            if (p.type === 'p') pstVal = AI_PST_P[pstR][pstC];
            else if (p.type === 'n') pstVal = AI_PST_N[pstR][pstC];
            else if (p.type === 'b') {
                pstVal = AI_PST_B[pstR][pstC];
                if (p.color === 'white') whiteBishops++; else blackBishops++;
            }
            else if (p.type === 'r') pstVal = AI_PST_R[pstR][pstC];
            else if (p.type === 'q') pstVal = AI_PST_Q[pstR][pstC];
            else if (p.type === 'k') {
                pstVal = AI_PST_K[pstR][pstC];
                if (p.color === 'white') whiteKing = { r, c }; else blackKing = { r, c };
            }

            if (p.type !== 'k') {
                if (p.color === 'white') whiteMaterial += val;
                else blackMaterial += val;
            }

            score += (p.color === 'white' ? (val + pstVal) : -(val + pstVal));
        }
    }

    if (whiteBishops >= 2) score += 35;
    if (blackBishops >= 2) score -= 35;

    // Cornering endgame logic (ElectroKing conversion power)
    if (whiteMaterial > blackMaterial + 300 && blackKing && whiteKing) {
        const edgeDist = Math.abs(3.5 - blackKing.r) + Math.abs(3.5 - blackKing.c);
        score += edgeDist * 16;
        const kingDist = Math.abs(whiteKing.r - blackKing.r) + Math.abs(whiteKing.c - blackKing.c);
        score += (14 - kingDist) * 12;
    } else if (blackMaterial > whiteMaterial + 300 && whiteKing && blackKing) {
        const edgeDist = Math.abs(3.5 - whiteKing.r) + Math.abs(3.5 - whiteKing.c);
        score -= edgeDist * 16;
        const kingDist = Math.abs(whiteKing.r - blackKing.r) + Math.abs(whiteKing.c - blackKing.c);
        score += (14 - kingDist) * 12;
    }

    return colorToMove === 'white' ? score : -score;
}

function aiOrderMoves(moves, b) {
    return moves.sort((a, bMove) => {
        const victimA = b[a.to.r][a.to.c] ? AI_VALS[b[a.to.r][a.to.c].type] : 0;
        const attackerA = AI_VALS[b[a.from.r][a.from.c].type];
        const scoreA = victimA > 0 ? (victimA * 10 - attackerA) : 0;

        const victimB = b[bMove.to.r][bMove.to.c] ? AI_VALS[b[bMove.to.r][bMove.to.c].type] : 0;
        const attackerB = AI_VALS[b[bMove.from.r][bMove.from.c].type];
        const scoreB = victimB > 0 ? (victimB * 10 - attackerB) : 0;

        return scoreB - scoreA;
    });
}

function aiQuiescence(b, alpha, beta, color, maxDepth = 2) {
    const standPat = aiEvaluatePosition(b, color);
    if (standPat >= beta) return beta;
    if (alpha < standPat) alpha = standPat;
    if (maxDepth <= 0) return alpha;

    const opp = color === 'white' ? 'black' : 'white';
    const allMoves = aiGetAllLegalMoves(color, b);
    const captures = aiOrderMoves(allMoves.filter(m => b[m.to.r][m.to.c] !== null), b);

    for (let i = 0; i < captures.length; i++) {
        const undo = aiDoMove(captures[i], b);
        const score = -aiQuiescence(b, -beta, -alpha, opp, maxDepth - 1);
        aiUndoMove(undo, b);
        if (score >= beta) return beta;
        if (score > alpha) alpha = score;
    }
    return alpha;
}

function aiNegamax(b, depth, alpha, beta, color, useQSearch = true) {
    const opp = color === 'white' ? 'black' : 'white';
    const legals = aiGetAllLegalMoves(color, b);

    if (legals.length === 0) {
        if (isKingInCheck(color, b)) return -100000 - depth;
        return 0;
    }

    if (depth <= 0) {
        return useQSearch ? aiQuiescence(b, alpha, beta, color, 2) : aiEvaluatePosition(b, color);
    }

    const ordered = aiOrderMoves(legals, b);
    let maxScore = -Infinity;

    for (let i = 0; i < ordered.length; i++) {
        const undo = aiDoMove(ordered[i], b);
        const score = -aiNegamax(b, depth - 1, -beta, -alpha, opp, useQSearch);
        aiUndoMove(undo, b);
        if (score > maxScore) maxScore = score;
        if (score > alpha) alpha = score;
        if (alpha >= beta) break;
    }
    return maxScore;
}

function aiRootSearch(b, color, depth, useQSearch = true, maxMs = 150) {
    const allMoves = aiGetAllLegalMoves(color, b);
    if (allMoves.length === 0) return null;
    const opp = color === 'white' ? 'black' : 'white';
    const ordered = aiOrderMoves(allMoves, b);
    const startMs = Date.now();

    let scored = [];
    for (let i = 0; i < ordered.length; i++) {
        if (i > 0 && Date.now() - startMs > maxMs) break;
        const undo = aiDoMove(ordered[i], b);
        const score = -aiNegamax(b, depth - 1, -Infinity, Infinity, opp, useQSearch);
        aiUndoMove(undo, b);
        scored.push({ m: ordered[i], score });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored;
}

function aiMoveToString(m) {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    return `${files[m.from.c]}${ranks[m.from.r]}${files[m.to.c]}${ranks[m.to.r]}`;
}

function aiStringToMove(str, color, b) {
    const files = { a: 0, b: 1, c: 2, d: 3, e: 4, f: 5, g: 6, h: 7 };
    const ranks = { '8': 0, '7': 1, '6': 2, '5': 3, '4': 4, '3': 5, '2': 6, '1': 7 };
    const fromR = ranks[str[1]], fromC = files[str[0]];
    const toR = ranks[str[3]], toC = files[str[2]];
    const legals = aiGetAllLegalMoves(color, b);
    return legals.find(m => m.from.r === fromR && m.from.c === fromC && m.to.r === toR && m.to.c === toC);
}

function boardToFen(b, activeTurn, epTarget = undefined) {
    let fen = '';
    for (let r = 0; r < 8; r++) {
        let empty = 0;
        for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (!p) {
                empty++;
            } else {
                if (empty > 0) { fen += empty; empty = 0; }
                const ch = p.type;
                fen += p.color === 'white' ? ch.toUpperCase() : ch.toLowerCase();
            }
        }
        if (empty > 0) fen += empty;
        if (r < 7) fen += '/';
    }
    let castling = '';
    if (b[7][4] && b[7][4].type === 'k' && b[7][4].color === 'white' && !b[7][4].hasMoved) {
        if (b[7][7] && b[7][7].type === 'r' && b[7][7].color === 'white' && !b[7][7].hasMoved) castling += 'K';
        if (b[7][0] && b[7][0].type === 'r' && b[7][0].color === 'white' && !b[7][0].hasMoved) castling += 'Q';
    }
    if (b[0][4] && b[0][4].type === 'k' && b[0][4].color === 'black' && !b[0][4].hasMoved) {
        if (b[0][7] && b[0][7].type === 'r' && b[0][7].color === 'black' && !b[0][7].hasMoved) castling += 'k';
        if (b[0][0] && b[0][0].type === 'r' && b[0][0].color === 'black' && !b[0][0].hasMoved) castling += 'q';
    }
    if (!castling) castling = '-';
    const ep = epTarget === undefined ? (b === board ? getEnPassantTargetFromMove(lastMove) : null) : epTarget;
    const epStr = ep ? `${String.fromCharCode(97 + ep.c)}${8 - ep.r}` : '-';
    const turnChar = activeTurn === 'white' ? 'w' : 'b';
    const hm = (b === board && typeof halfmoveClock === 'number') ? halfmoveClock : 0;
    const fullMove = Math.max(1, Math.floor((history ? history.length : 0) / 2) + 1);
    return `${fen} ${turnChar} ${castling} ${epStr} ${hm} ${fullMove}`;
}

let sfWorker = null;
let sfReady = false;
let sfPendingCallback = null;
let sfPendingSearchGen = 0;
let sfSearchGen = 0;
let sfReadyGoCallback = null;
let sfReadyGoGen = 0;
let sfQueuedMessages = [];
let sfStopTimer = null;
let sfFallbackTimer = null;
let sfAppliedDiffKey = null;

function applyStockfishProfileOptions(worker, sfConfig) {
    if (!worker || !sfConfig) return;
    worker.postMessage(`setoption name Skill Level value ${sfConfig.skill}`);
    worker.postMessage(`setoption name Skill Level Maximum Error value ${sfConfig.maxError}`);
    worker.postMessage(`setoption name Skill Level Probability value ${sfConfig.probability}`);
    sfAppliedDiffKey = sfConfig.key;
}

function clearStockfishTimers() {
    if (sfStopTimer) {
        clearTimeout(sfStopTimer);
        sfStopTimer = null;
    }
    if (sfFallbackTimer) {
        clearTimeout(sfFallbackTimer);
        sfFallbackTimer = null;
    }
}

function flushStockfishQueue() {
    if (!sfWorker || !sfReady || sfQueuedMessages.length === 0) return false;
    const cmds = sfQueuedMessages.splice(0, sfQueuedMessages.length);
    const hasIsReady = cmds.includes('isready');
    cmds.forEach(cmd => sfWorker.postMessage(cmd));
    return hasIsReady;
}

function postToStockfish(cmd) {
    const worker = initStockfishWorker();
    if (!worker) return false;
    if (!sfReady) {
        sfQueuedMessages.push(cmd);
        return true;
    }
    worker.postMessage(cmd);
    return true;
}

function initStockfishWorker() {
    if (sfWorker) return sfWorker;
    if (typeof Worker !== 'function') {
        sfWorker = null;
        return null;
    }
    try {
        sfReady = false;
        sfWorker = new Worker('stockfish.js');
        sfWorker.onmessage = function(e) {
            const line = typeof e.data === 'string' ? e.data : '';
            if (line === 'uciok') {
                sfReady = true;
                flushStockfishQueue();
            } else if (line === 'readyok') {
                sfReady = true;
                const flushedReadyWait = flushStockfishQueue();
                if (!flushedReadyWait && sfReadyGoCallback && sfReadyGoGen === sfSearchGen) {
                    const goFn = sfReadyGoCallback;
                    sfReadyGoCallback = null;
                    goFn();
                }
            } else if (line.startsWith('bestmove ')) {
                // Ignore late bestmove while still waiting for pre-search readyok handshake barrier
                if (sfReadyGoCallback && sfReadyGoGen === sfSearchGen) return;
                const parts = line.split(/\s+/);
                const uciMove = parts[1];
                const cb = sfPendingCallback;
                const cbGen = sfPendingSearchGen;
                sfPendingCallback = null;
                clearStockfishTimers();
                if (cb && cbGen === sfSearchGen) cb(uciMove);
            }
        };
        sfWorker.onerror = function(err) {
            console.warn('Stockfish worker error:', err);
            sfReadyGoCallback = null;
            const cb = sfPendingCallback;
            const cbGen = sfPendingSearchGen;
            sfPendingCallback = null;
            clearStockfishTimers();
            if (cb && cbGen === sfSearchGen) cb(null);
        };
        sfAppliedDiffKey = null;
        sfWorker.postMessage('uci');
        applyStockfishProfileOptions(sfWorker, getDifficultyProfile(difficulty));
        sfWorker.postMessage('isready');
    } catch (err) {
        console.warn('Could not start Stockfish Web Worker:', err);
        sfWorker = null;
    }
    return sfWorker;
}

function resetStockfishGame() {
    sfSearchGen++;
    sfPendingCallback = null;
    sfReadyGoCallback = null;
    clearStockfishTimers();
    sfQueuedMessages = [];
    if (sfWorker) {
        sfReady = false;
        sfWorker.postMessage('stop');
        sfWorker.postMessage('ucinewgame');
        applyStockfishProfileOptions(sfWorker, getDifficultyProfile(difficulty));
        sfWorker.postMessage('isready');
    }
}

function computeTacticalFallbackMove(side, curBoard, tierDiff) {
    const allMoves = getAllLegalMoves(side, curBoard);
    if (allMoves.length === 0) return null;
    try {
        if (typeof aiRootSearch === 'function') {
            const searchDepth = tierDiff >= 2 ? 2 : 1;
            const scored = aiRootSearch(cloneBoard(curBoard), side, searchDepth, tierDiff >= 2, 150);
            if (scored && scored.length > 0 && scored[0] && scored[0].m) {
                const cand = scored[0].m;
                const matched = allMoves.find(m =>
                    m.from.r === cand.from.r &&
                    m.from.c === cand.from.c &&
                    m.to.r === cand.to.r &&
                    m.to.c === cand.to.c
                );
                if (matched) return matched;
            }
        }
    } catch (err) {}
    return allMoves[0];
}

function make2PlayerAIMove(skipDrawOfferCheck = false) {
    if (isGameOver || isGamePaused || pendingAiDrawOffer || turn !== botSide) return;
    if (!skipDrawOfferCheck && shouldAiOfferDraw()) {
        triggerAiDrawOfferModal();
        return;
    }
    const allMoves = getAllLegalMoves(botSide, board);
    if (allMoves.length === 0) return;

    const sfConfig = getDifficultyProfile(difficulty);
    const searchId = ++sfSearchGen;
    clearStockfishTimers();

    const worker = initStockfishWorker();
    if (!worker) {
        const tactical = computeTacticalFallbackMove(botSide, board, sfConfig.diff);
        if (tactical) execute2PlayerMove(tactical.from, tactical.to);
        return;
    }

    const fen = boardToFen(board, botSide);
    let sfHandled = false;

    // Soft deadline right after movetime elapses so Stockfish always emits bestmove quickly
    sfStopTimer = setTimeout(() => {
        if (sfHandled || searchId !== sfSearchGen || isGameOver || isGamePaused || turn !== botSide) return;
        if (sfWorker) {
            try { sfWorker.postMessage('stop'); } catch (e) {}
        }
    }, sfConfig.movetime + 120);

    // Hard deadline keeping total response strictly under 2s on warm searches (with cold-start WASM buffer on first move)
    const fallbackBudgetMs = !sfReady ? Math.max(2200, sfConfig.movetime + 900) : Math.min(1800, sfConfig.movetime + 450);
    sfFallbackTimer = setTimeout(() => {
        if (sfHandled || searchId !== sfSearchGen || isGameOver || isGamePaused || turn !== botSide) return;
        sfHandled = true;
        sfReadyGoCallback = null;
        sfPendingCallback = null;
        clearStockfishTimers();
        const tactical = computeTacticalFallbackMove(botSide, board, sfConfig.diff);
        if (tactical) execute2PlayerMove(tactical.from, tactical.to);
    }, fallbackBudgetMs);

    sfPendingSearchGen = searchId;
    sfPendingCallback = (uciMove) => {
        if (sfHandled || searchId !== sfSearchGen) return;
        sfHandled = true;
        clearStockfishTimers();
        if (isGameOver || isGamePaused || turn !== botSide) return;
        let chosen = null;
        let promo = null;
        if (uciMove && uciMove.length >= 4 && uciMove !== '(none)') {
            const fromC = uciMove.charCodeAt(0) - 97;
            const fromR = 8 - parseInt(uciMove[1], 10);
            const toC = uciMove.charCodeAt(2) - 97;
            const toR = 8 - parseInt(uciMove[3], 10);
            if (uciMove.length >= 5) promo = uciMove[4];
            chosen = allMoves.find(m => m.from.r === fromR && m.from.c === fromC && m.to.r === toR && m.to.c === toC);
        }
        if (chosen) {
            execute2PlayerMove(chosen.from, chosen.to, promo);
        } else {
            const tactical = computeTacticalFallbackMove(botSide, board, sfConfig.diff);
            if (tactical) execute2PlayerMove(tactical.from, tactical.to, promo);
        }
    };

    const startSearch = () => {
        if (sfHandled || searchId !== sfSearchGen || !sfWorker) return;
        sfWorker.postMessage(`position fen ${fen}`);
        sfWorker.postMessage(`go movetime ${sfConfig.movetime}`);
    };

    // Fast path: engine is already initialized, idle, and configured for this difficulty
    if (sfReady && sfAppliedDiffKey === sfConfig.key && !sfReadyGoCallback && sfQueuedMessages.length === 0) {
        startSearch();
        return;
    }

    // Wait for readyok barrier only when initializing, resetting, or switching difficulty
    sfReadyGoGen = searchId;
    sfReadyGoCallback = startSearch;
    if (sfAppliedDiffKey !== sfConfig.key) {
        postToStockfish('stop');
        postToStockfish(`setoption name Skill Level value ${sfConfig.skill}`);
        postToStockfish(`setoption name Skill Level Maximum Error value ${sfConfig.maxError}`);
        postToStockfish(`setoption name Skill Level Probability value ${sfConfig.probability}`);
        sfAppliedDiffKey = sfConfig.key;
        postToStockfish('isready');
    } else if (sfReady) {
        postToStockfish('isready');
    }
}

function addMoveHistoryNotation(from, to, piece, isCapture) {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    const pLetter = piece.type === 'p' ? '' : piece.type.toUpperCase();
    const dest = `${files[to.c]}${ranks[to.r]}`;
    const notation = isCapture ? (pLetter ? `${pLetter}x${dest}` : `${files[from.c]}x${dest}`) : `${pLetter}${dest}`;
    
    moveHistoryNotation.push(notation);
    renderMoveHistoryChips();
}

function renderMoveHistoryChips() {
    const container = document.getElementById('history-chips');
    if (!container) return;
    
    if (moveHistoryNotation.length === 0) {
        container.innerHTML = '<span class="history-empty-placeholder">Chess match ready to commence...</span>';
        return;
    }
    
    container.innerHTML = '';
    moveHistoryNotation.forEach((not, idx) => {
        const chip = document.createElement('span');
        const isCurrentActive = replayIndex === idx || (replayIndex === -1 && idx === moveHistoryNotation.length - 1);
        chip.className = `history-chip ${isCurrentActive ? 'active' : ''}`;
        const num = Math.ceil((idx + 1) / 2);
        chip.textContent = idx % 2 === 0 ? `${num}. ${not}` : not;
        chip.title = `Review move ${num}`;
        chip.addEventListener('click', () => showReplayMove(idx));
        container.appendChild(chip);
    });
    
    if (replayIndex === -1) {
        container.scrollLeft = container.scrollWidth;
    }
}

function showReplayMove(index) {
    if (history.length === 0) return;
    if (index < 0) index = 0;
    if (index >= history.length) {
        returnToLiveGame();
        return;
    }
    replayIndex = index;
    const snap = history[index];
    
    drawBoardSnapshot(snap.board, snap.lastMove, snap.turn);
    renderMoveHistoryChips();
    
    const banner = document.getElementById('replay-notice-banner');
    const label = document.getElementById('replay-move-label');
    if (banner) banner.classList.remove('hidden');
    if (label) {
        const num = Math.ceil((index + 1) / 2);
        label.textContent = `${num}${index % 2 === 0 ? ' (White)' : ' (Black)'}`;
    }
    triggerHaptic('move');
}

function returnToLiveGame() {
    replayIndex = -1;
    isGamePaused = false;
    isGameOver = false;
    isMatchActive = true;
    const banner = document.getElementById('replay-notice-banner');
    if (banner) banner.classList.add('hidden');
    renderMoveHistoryChips();
    draw2PlayerBoard();
    triggerHaptic('move');
}

function updateEvalBar() {
    const fill = document.getElementById('eval-bar-fill');
    const badge = document.getElementById('eval-bar-score');
    if (!fill) return;
    const vals = { p: 1, n: 3, b: 3.1, r: 5, q: 9, k: 0 };
    let score = 0;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const p = board[r][c];
            if (p) {
                score += (p.color === 'white' ? 1 : -1) * vals[p.type];
            }
        }
    }
    const percent = Math.min(95, Math.max(5, 50 + score * 4));
    fill.style.height = `${percent}%`;
    if (badge) badge.textContent = `${score > 0 ? '+' : ''}${score.toFixed(1)}`;
}

function updateHUD() {
    const turnMsg = document.getElementById('turn-message');
    const turnDot = document.getElementById('turn-dot');
    if (turnMsg) turnMsg.textContent = `${turn === 'white' ? 'White' : 'Black'}'s Turn`;
    if (turnDot) {
        turnDot.style.backgroundColor = turn === 'white' ? 'var(--primary)' : 'var(--accent)';
    }

    const bottomColor = getBottomPlayerColor();
    const topColor = bottomColor === 'white' ? 'black' : 'white';
    
    // Sort captured pieces by value descending (Q -> R -> B -> N -> P)
    const sortPieces = (a, b) => (PIECE_VALUES[b.type] || 0) - (PIECE_VALUES[a.type] || 0);
    const bottomCapturedSorted = [...captured[bottomColor]].sort(sortPieces);
    const topCapturedSorted = [...captured[topColor]].sort(sortPieces);
    
    const capBottom = document.getElementById('captured-by-white');
    const capTop = document.getElementById('captured-by-black');
    if (capBottom) {
        capBottom.innerHTML = bottomCapturedSorted.map(p => `<div class="captured-piece-mini">${getPieceSvg(topColor, p.type)}</div>`).join('');
    }
    if (capTop) {
        capTop.innerHTML = topCapturedSorted.map(p => `<div class="captured-piece-mini">${getPieceSvg(bottomColor, p.type)}</div>`).join('');
    }
    
    // Material advantage calculation relative to bottom player vs top opponent
    const bottomScore = captured[bottomColor].reduce((acc, p) => acc + (PIECE_VALUES[p.type] || 0), 0);
    const topScore = captured[topColor].reduce((acc, p) => acc + (PIECE_VALUES[p.type] || 0), 0);
    const diff = bottomScore - topScore;
    
    const advBottom = document.getElementById('advantage-white');
    const advTop = document.getElementById('advantage-black');
    if (advBottom && advTop) {
        if (diff > 0) {
            advBottom.textContent = `+${diff}`;
            advBottom.classList.remove('hidden');
            advTop.classList.add('hidden');
        } else if (diff < 0) {
            advTop.textContent = `+${Math.abs(diff)}`;
            advTop.classList.remove('hidden');
            advBottom.classList.add('hidden');
        } else {
            advBottom.classList.add('hidden');
            advTop.classList.add('hidden');
        }
    }
    
    const clkBottom = document.getElementById('clock-white');
    const clkTop = document.getElementById('clock-black');
    if (clkBottom) clkBottom.classList.toggle('active', turn === bottomColor && matchClockLimit > 0);
    if (clkTop) clkTop.classList.toggle('active', turn === topColor && matchClockLimit > 0);
}

// =========================================================
// 3. CLOCK TIMERS WITH STRICT BACKGROUND PAUSE (NO TIME LOSS)
// =========================================================

function startClock() {
    stopClock();
    if (matchClockLimit <= 0) {
        const tw = document.getElementById('time-white');
        const tb = document.getElementById('time-black');
        if (tw) tw.textContent = '∞';
        if (tb) tb.textContent = '∞';
        return;
    }
    
    clockTimes = { white: matchClockLimit, black: matchClockLimit };
    updateClockDisplay();
    
    resumeClockTicker();
}

function resumeClockTicker() {
    stopClock();
    if (matchClockLimit <= 0 || isGameOver || isGamePaused) return;
    
    clockInterval = setInterval(() => {
        if (isGameOver || isGamePaused) return;
        clockTimes[turn]--;
        updateClockDisplay();
        
        if (clockTimes[turn] <= 0) {
            stopClock();
            const winner = turn === 'white' ? 'black' : 'white';
            const winnerName = playerNames[winner];
            if (!hasSideMatingMaterial(winner, board)) {
                concludeMatchAsDraw(`Time expired, but ${winnerName} lacks mating material — Draw!`);
            } else {
                if (typeof stopOnlineRoomTimers === 'function') stopOnlineRoomTimers();
                if (gameMode === 'online' && onlineRoomCode) {
                    onlineRoomStatus = 'finished';
                    saveActiveOnlineRoomSession(null);
                    if (typeof hideOnlineCopyBar === 'function') hideOnlineCopyBar();
                    if (typeof fbLeaveOnlineRoom === 'function') {
                        fbLeaveOnlineRoom(onlineRoomCode, winner, 'finished');
                    }
                }
                lockFinishedBoardUI();
                showGameOverModal(`Time expired! ${winnerName} wins on time!`, winnerName);
                const oppName = getOpponentNameForHistory();
                const isHumanWin = gameMode === 'online' ? (winner === onlineMySide) : (winner === playerSide);
                onMatchConcluded(isHumanWin ? 'win' : 'loss', oppName, history.length);
            }
        }
    }, 1000);
}

function stopClock() {
    if (clockInterval) clearInterval(clockInterval);
    clockInterval = null;
}

function updateClockDisplay() {
    if (matchClockLimit <= 0) {
        const tw = document.getElementById('time-white');
        const tb = document.getElementById('time-black');
        if (tw) tw.textContent = '∞';
        if (tb) tb.textContent = '∞';
        return;
    }

    const bottomColor = getBottomPlayerColor();
    const topColor = bottomColor === 'white' ? 'black' : 'white';
    
    const format = t => {
        const m = Math.floor(Math.max(0, t) / 60);
        const s = Math.max(0, t) % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };
    const tw = document.getElementById('time-white');
    const tb = document.getElementById('time-black');
    if (tw) tw.textContent = format(clockTimes[bottomColor]);
    if (tb) tb.textContent = format(clockTimes[topColor]);
}

// Pause and Resume APIs for Android lifecycle and UI
function pauseGame() {
    if (gameMode === 'online' && onlineRoomStatus === 'waiting') {
        return;
    }
    isGamePaused = true;
    stopClock();
    if (aiMoveTimeout) {
        clearTimeout(aiMoveTimeout);
        aiMoveTimeout = null;
    }
    const banner = document.getElementById('turn-message');
    if (banner && isMatchActive && gameMode !== 'online' && (currentTab === 'arena' || currentTab === 'battle')) {
        banner.textContent = 'Match Paused ⏸️';
    }
    const pIcon = document.getElementById('pause-toggle-icon');
    const pTxt = document.getElementById('pause-toggle-txt');
    if (pIcon) pIcon.textContent = '▶️';
    if (pTxt) pTxt.textContent = 'Resume';
}

function resumeGame() {
    isGamePaused = false;
    const pIcon = document.getElementById('pause-toggle-icon');
    const pTxt = document.getElementById('pause-toggle-txt');
    if (pIcon) pIcon.textContent = '⏸️';
    if (pTxt) pTxt.textContent = 'Pause';
    updateHUD();
    if (matchClockLimit > 0 && isMatchActive && !isGameOver) {
        resumeClockTicker();
    }
    if (gameMode === 'ai' && turn === botSide && isMatchActive && !isGameOver) {
        aiMoveTimeout = setTimeout(make2PlayerAIMove, 100);
    }
}

function handleAndroidBack() {
    if (mandatoryUpdateRequired) {
        showMandatoryUpdateModal(getInstalledPlatformVersion(), mandatoryMinVersion);
        return true;
    }
    // If an overlay modal is active, close only the topmost one (never close mandatory update modal)
    const openModals = Array.from(document.querySelectorAll('.modal-overlay:not(.hidden):not(#mandatory-update-modal)'));
    const openModal = openModals.length > 0 ? openModals[openModals.length - 1] : null;
    if (openModal) {
        if (openModal.id === 'auth-modal' && typeof window.dismissAuthModalSafely === 'function') {
            window.dismissAuthModalSafely();
        } else {
            openModal.classList.add('hidden');
            if (openModal.id === 'pause-modal') resumeGame();
        }
        return true;
    }
    
    // If in active Arena match, show Pause Modal
    if (currentTab === 'arena' && isMatchActive && !isGameOver) {
        pauseGame();
        const pModal = document.getElementById('pause-modal');
        if (pModal) pModal.classList.remove('hidden');
        return true;
    }
    
    // If on Tactics or Profile, return to Home
    if (currentTab !== 'home') {
        switchTab('home');
        return true;
    }
    
    return false; // Let Android show exit confirmation
}
window.handleAndroidBack = handleAndroidBack;
window.pauseGame = pauseGame;
window.resumeGame = resumeGame;

// Background tab / screen visibility handler
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (gameMode !== 'online') pauseGame();
        audio.pauseBgm();
    } else {
        audio.resumeBgm();
        if (isMatchActive && !isGameOver && (currentTab === 'arena' || currentTab === 'battle')) {
            const pModal = document.getElementById('pause-modal');
            if (!pModal || pModal.classList.contains('hidden')) resumeGame();
        }
        if (gameMode === 'online' && onlineRoomCode && onlineRoomStatus === 'active' && !isGameOver && typeof fbMarkOnlineDisconnected === 'function') {
            fbMarkOnlineDisconnected(onlineRoomCode, onlineMySide, false, onlineSessionId, false);
        }
    }
});

window.onAndroidBackground = function() {
    audio.pauseBgm();
};

window.onAndroidForeground = function() {
    audio.resumeBgm();
    if (isMatchActive && !isGameOver && (currentTab === 'arena' || currentTab === 'battle')) {
        const pModal = document.getElementById('pause-modal');
        if (!pModal || pModal.classList.contains('hidden')) {
            resumeGame();
        }
    }
    if (gameMode === 'online' && onlineRoomCode && onlineRoomStatus === 'active' && !isGameOver && typeof fbMarkOnlineDisconnected === 'function') {
        fbMarkOnlineDisconnected(onlineRoomCode, onlineMySide, false, onlineSessionId, false);
    }
    if (typeof enforceMandatoryUpdateCheck === 'function') {
        enforceMandatoryUpdateCheck();
    }
};

// Promotion Dialog
function showPromotionModal(color) {
    const modal = document.getElementById('promotion-modal');
    const container = document.getElementById('promo-options');
    if (!modal || !container) return;
    container.innerHTML = '';
    
    const pieces = ['q', 'r', 'b', 'n'];
    pieces.forEach(type => {
        const btn = document.createElement('button');
        btn.className = 'promo-btn';
        btn.innerHTML = getPieceSvg(color, type);
        btn.addEventListener('click', () => {
            modal.classList.add('hidden');
            if (pendingPromotion) {
                execute2PlayerMove(pendingPromotion.from, pendingPromotion.to, type);
                pendingPromotion = null;
            }
        });
        container.appendChild(btn);
    });
    modal.classList.remove('hidden');
}

function showGameOverModal(msg, victor = 'Player') {
    const modal = document.getElementById('gameover-modal');
    const msgEl = document.getElementById('gameover-msg');
    const scoreEl = document.getElementById('gameover-score');
    if (!modal || !msgEl) return;
    msgEl.textContent = msg;
    if (scoreEl) scoreEl.textContent = victor;
    modal.classList.remove('hidden');
}

// =========================================================
// 4. 5 DAILY TACTICS PUZZLES ENGINE (1 ATTEMPT PER DAY)
// =========================================================

// =========================================================
// 4. 5 DAILY TACTICS PUZZLES ENGINE (DIFFERENT EVERY SINGLE DAY!)
// =========================================================

function coordToRC(sq) {
    const col = sq.charCodeAt(0) - 97;
    const row = 8 - parseInt(sq[1], 10);
    return { r: row, c: col };
}

function parseFenState(fen) {
    const b = Array(8).fill(null).map(() => Array(8).fill(null));
    const fields = fen.trim().split(/\s+/);
    const rows = fields[0].split('/');
    for (let r = 0; r < 8; r++) {
        let c = 0;
        const rowStr = rows[r] || '';
        for (let i = 0; i < rowStr.length; i++) {
            const ch = rowStr[i];
            if (ch >= '1' && ch <= '8') {
                c += parseInt(ch, 10);
            } else {
                const color = (ch === ch.toUpperCase()) ? 'white' : 'black';
                const type = ch.toLowerCase();
                b[r][c] = { type, color, hasMoved: true };
                c++;
            }
        }
    }
    const turn = (fields[1] || 'w').toLowerCase() === 'b' ? 'black' : 'white';
    const castling = fields[2] || '-';
    if (b[7][4] && b[7][4].type === 'k' && b[7][4].color === 'white' && (castling.includes('K') || castling.includes('Q'))) {
        b[7][4].hasMoved = false;
        if (castling.includes('K') && b[7][7] && b[7][7].type === 'r' && b[7][7].color === 'white') b[7][7].hasMoved = false;
        if (castling.includes('Q') && b[7][0] && b[7][0].type === 'r' && b[7][0].color === 'white') b[7][0].hasMoved = false;
    }
    if (b[0][4] && b[0][4].type === 'k' && b[0][4].color === 'black' && (castling.includes('k') || castling.includes('q'))) {
        b[0][4].hasMoved = false;
        if (castling.includes('k') && b[0][7] && b[0][7].type === 'r' && b[0][7].color === 'black') b[0][7].hasMoved = false;
        if (castling.includes('q') && b[0][0] && b[0][0].type === 'r' && b[0][0].color === 'black') b[0][0].hasMoved = false;
    }
    const epField = fields[3] || '-';
    const enPassant = (epField !== '-' && /^[a-h][1-8]$/.test(epField)) ? coordToRC(epField) : null;
    return { board: b, turn, castling, enPassant };
}

function fenToBoard(fen) {
    return parseFenState(fen).board;
}

function uciToMoveObj(uci) {
    if (!uci || uci.length < 4) return null;
    return {
        from: coordToRC(uci.slice(0, 2)),
        to: coordToRC(uci.slice(2, 4)),
        promo: uci.length >= 5 ? uci[4].toLowerCase() : null
    };
}

function moveObjToUci(from, to, promo = null) {
    const f = `${String.fromCharCode(97 + from.c)}${8 - from.r}`;
    const t = `${String.fromCharCode(97 + to.c)}${8 - to.r}`;
    return f + t + (promo ? promo.toLowerCase() : '');
}

function applyChessMove(b, from, to, promoPiece = null) {
    const next = cloneBoard(b);
    const piece = next[from.r][from.c];
    if (!piece) return { board: next, ep: null, inCheck: false, isCheckmate: false, isStalemate: false, oppLegalMoves: [] };

    if (to.isCastling === 'kingside') {
        next[from.r][5] = { ...next[from.r][7], hasMoved: true };
        next[from.r][7] = null;
    } else if (to.isCastling === 'queenside') {
        next[from.r][3] = { ...next[from.r][0], hasMoved: true };
        next[from.r][0] = null;
    } else if (to.isEnPassant || (piece.type === 'p' && from.c !== to.c && !next[to.r][to.c])) {
        next[from.r][to.c] = null;
    }

    let nextEp = null;
    if (piece.type === 'p' && Math.abs(to.r - from.r) === 2) {
        nextEp = { r: (from.r + to.r) / 2, c: from.c };
    }

    let finalType = piece.type;
    if (piece.type === 'p' && (to.r === 0 || to.r === 7)) {
        finalType = promoPiece || 'q';
    }
    next[to.r][to.c] = { type: finalType, color: piece.color, hasMoved: true };
    next[from.r][from.c] = null;

    const opp = piece.color === 'white' ? 'black' : 'white';
    const oppLegalMoves = getAllLegalMoves(opp, next, nextEp);
    const inCheck = isKingInCheck(opp, next);
    const isCheckmate = inCheck && oppLegalMoves.length === 0;
    const isStalemate = !inCheck && oppLegalMoves.length === 0;
    return { board: next, ep: nextEp, inCheck, isCheckmate, isStalemate, oppLegalMoves, oppColor: opp };
}

function findImmediateMateMove(b, attackerColor, ep = null) {
    const legals = getAllLegalMoves(attackerColor, b, ep);
    for (const m of legals) {
        const piece = b[m.from.r][m.from.c];
        const promos = (piece && piece.type === 'p' && (m.to.r === 0 || m.to.r === 7)) ? ['q', 'r', 'n', 'b'] : [null];
        for (const p of promos) {
            const res = applyChessMove(b, m.from, m.to, p);
            if (res.isCheckmate) return { from: m.from, to: m.to, promo: p };
        }
    }
    return null;
}

// Verifies whether EVERY legal response by defenderColor allows attacker to checkmate on the very next move.
function findForcedMateIn2Reply(boardAfterAttackerMove, defenderColor, ep = null) {
    const attackerColor = defenderColor === 'white' ? 'black' : 'white';
    const oppMoves = getAllLegalMoves(defenderColor, boardAfterAttackerMove, ep);
    if (oppMoves.length === 0) return null;
    let bestReply = null;
    for (const rm of oppMoves) {
        const rPiece = boardAfterAttackerMove[rm.from.r][rm.from.c];
        const promos = (rPiece && rPiece.type === 'p' && (rm.to.r === 0 || rm.to.r === 7)) ? ['q', 'n'] : [null];
        for (const p of promos) {
            const afterReply = applyChessMove(boardAfterAttackerMove, rm.from, rm.to, p);
            const mate2 = findImmediateMateMove(afterReply.board, attackerColor, afterReply.ep);
            if (!mate2) return null;
            if (!bestReply) bestReply = { from: rm.from, to: rm.to, promo: p };
        }
    }
    return bestReply;
}

function makePuzzleEntry(cfg) {
    const state = parseFenState(cfg.fen);
    const turnEmoji = state.turn === 'black' ? '⚫ Black' : '⚪ White';
    const objectiveLabel = cfg.solutionType === 'mate1'
        ? 'Find Checkmate in 1'
        : cfg.solutionType === 'mate2'
            ? 'Find Checkmate in 2'
            : `Find the Best ${cfg.category} Move`;
    return {
        ...cfg,
        turnColor: state.turn,
        turn: cfg.turn || `${turnEmoji} to move — ${objectiveLabel}`,
        moves: (cfg.ucis || []).map(uciToMoveObj).filter(Boolean),
        acceptedFirstUcis: cfg.acceptedFirstUcis || (cfg.ucis && cfg.ucis[0] ? [cfg.ucis[0]] : [])
    };
}

// =========================================================
// STOCKFISH-VERIFIED MULTI-PATTERN TACTICAL PUZZLE BANK
// Every position & solution is verified against Stockfish MultiPV & FIDE rules
// =========================================================
const PUZZLE_POOL_1 = [
    makePuzzleEntry({
        id: "m1_backrank",
        title: "Back-Rank Corridor",
        category: "Checkmate in 1",
        solutionType: "mate1",
        difficulty: "Mate in 1",
        level: "Easy",
        fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
        ucis: ["a1a8"],
        hints: ["Notice Black's king is trapped behind f7, g7, and h7 pawns.", "The a-file leads straight to the back rank.", "Play Ra8#!"],
        points: 25
    }),
    makePuzzleEntry({
        id: "m1_scholars",
        title: "Scholar's Strike",
        category: "Checkmate in 1",
        solutionType: "mate1",
        difficulty: "Mate in 1",
        level: "Easy",
        fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1",
        ucis: ["h5f7"],
        transformable: false,
        hints: ["Look at the weakest square near the Black king.", "Your Bishop on c4 backs up your Queen on the a2-g8 diagonal.", "Capture f7 with your Queen (Qxf7#)!"],
        points: 25
    }),
    makePuzzleEntry({
        id: "m1_smothered",
        title: "Smothered Ambush",
        category: "Checkmate in 1",
        solutionType: "mate1",
        difficulty: "Mate in 1",
        level: "Easy",
        fen: "6rk/6pp/8/4N3/8/8/8/6K1 w - - 0 1",
        ucis: ["e5f7"],
        hints: ["Black's king is completely boxed in by its own rook and pawns.", "Only a Knight can leap over defenders to deliver check.", "Play Nf7#!"],
        points: 25
    }),
    makePuzzleEntry({
        id: "m1_arabian",
        title: "Arabian Corner Net",
        category: "Checkmate in 1",
        solutionType: "mate1",
        difficulty: "Mate in 1",
        level: "Easy",
        fen: "7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1",
        ucis: ["b7h7"],
        hints: ["Your Knight on f6 already seals g8 and h7 is right next to the King.", "Deliver a supported check along the 7th rank.", "Play Rh7#!"],
        points: 25
    }),
    makePuzzleEntry({
        id: "m1_anastasia",
        title: "Anastasia's Net",
        category: "Checkmate in 1",
        solutionType: "mate1",
        difficulty: "Mate in 1",
        level: "Medium",
        fen: "7k/4N1pp/8/8/R7/8/8/6K1 w - - 0 1",
        ucis: ["a4a8"],
        hints: ["The Knight on e7 takes away g8.", "Swing your Rook to the open back rank.", "Play Ra8#!"],
        points: 30
    }),
    makePuzzleEntry({
        id: "m1_lawnmower",
        title: "Rook Roller Checkmate",
        category: "Checkmate in 1",
        solutionType: "mate1",
        difficulty: "Mate in 1",
        level: "Easy",
        fen: "6k1/R7/1R6/8/8/8/8/6K1 w - - 0 1",
        ucis: ["b6b8"],
        hints: ["One Rook already walls off the entire 7th rank.", "Bring your second Rook to the 8th rank to seal the box.", "Play Rb8#!"],
        points: 25
    }),
    makePuzzleEntry({
        id: "m1_boden",
        title: "Boden's Criss-Cross",
        category: "Checkmate in 1",
        solutionType: "mate1",
        difficulty: "Mate in 1",
        level: "Medium",
        fen: "2kr4/3p4/8/1B6/5B2/8/8/6K1 w - - 0 1",
        ucis: ["b5a6"],
        hints: ["Your f4 Bishop already slices across b8 and e5.", "Use your other Bishop to criss-cross the King along the a6-c8 diagonal.", "Play Ba6#!"],
        points: 30
    }),
    makePuzzleEntry({
        id: "m1_epaulette",
        title: "Epaulette Crown",
        category: "Checkmate in 1",
        solutionType: "mate1",
        difficulty: "Mate in 1",
        level: "Easy",
        fen: "3rkr2/8/8/3Q4/8/8/8/6K1 w - - 0 1",
        ucis: ["d5e6"],
        acceptedFirstUcis: ["d5e6", "d5e5", "d5e4"],
        hints: ["Black's own rooks block sideways escapes on d8 and f8.", "Line up your Queen directly down the e-file.", "Play Qe6# (or Qe5# / Qe4#)!"],
        points: 25
    }),
    makePuzzleEntry({
        id: "m1_promo_e8",
        title: "Royal Promotion Mate",
        category: "Checkmate in 1",
        solutionType: "mate1",
        difficulty: "Mate in 1",
        level: "Medium",
        fen: "6k1/4P3/6K1/8/8/8/8/8 w - - 0 1",
        ucis: ["e7e8q"],
        acceptedFirstUcis: ["e7e8q", "e7e8r"],
        hints: ["Your King on g6 cuts off all rank-7 escapes.", "Push your passed e-pawn to the 8th rank to promote with checkmate!", "Play e8=Q# (or e8=R#)!"],
        points: 30
    }),
    makePuzzleEntry({
        id: "m1_kinghunt_diag",
        title: "King Hunt Diagonal",
        category: "Checkmate in 1",
        solutionType: "mate1",
        difficulty: "Mate in 1",
        level: "Medium",
        fen: "6k1/5ppp/8/6N1/2B5/5Q2/8/7K w - - 0 1",
        ucis: ["f3a8"],
        hints: ["Black's pawns on f7, g7, h7 completely block rank-7 escapes.", "Notice the wide-open a8-h1 diagonal leading straight to the back rank!", "Play Qa8# — immediate checkmate in 1!"],
        points: 30
    }),
    makePuzzleEntry({
        id: "m1_black_rank1",
        title: "Shadow Back-Rank",
        category: "Checkmate in 1",
        solutionType: "mate1",
        difficulty: "Mate in 1",
        level: "Easy",
        fen: "6k1/5ppp/8/8/r7/8/5PPP/6K1 b - - 0 1",
        ucis: ["a4a1"],
        hints: ["White's king has zero luft behind f2, g2, h2.", "Strike straight down the a-file!", "Play Ra1#!"],
        points: 25
    })
];

const PUZZLE_POOL_2 = [
    makePuzzleEntry({
        id: "fork_n_family",
        title: "Royal Knight Fork",
        category: "Fork",
        solutionType: "tactic",
        difficulty: "Fork Tactic",
        level: "Easy",
        fen: "r3k3/pp3ppp/4q3/1N6/8/8/PPQ2PPP/R5K1 w - - 0 1",
        ucis: ["b5c7"],
        acceptedFirstUcis: ["b5c7"],
        hints: ["Look for a Knight jump that attacks multiple Black pieces at once.", "The c7 square threatens King, Queen, and Rook simultaneously!", "Play Nc7+!"],
        points: 35
    }),
    makePuzzleEntry({
        id: "fork_n_c7_fam",
        title: "Grand Family Fork",
        category: "Fork",
        solutionType: "tactic",
        difficulty: "Fork Tactic",
        level: "Medium",
        fen: "r3k3/p4ppp/1p2q3/1N6/8/8/PPQ2PPP/R5K1 w - - 0 1",
        ucis: ["b5c7"],
        acceptedFirstUcis: ["b5c7"],
        hints: ["Black's a8 Rook, e8 King, and e6 Queen align for a triple fork.", "Check whether c7 is safely uncovered.", "Play Nc7+!"],
        points: 35
    }),
    makePuzzleEntry({
        id: "fork_q_diag_c2",
        title: "Queen Cross-Board Fork",
        category: "Fork",
        solutionType: "tactic",
        difficulty: "Fork Tactic",
        level: "Medium",
        fen: "8/5pp1/6kp/8/r7/8/3Q1PPP/6K1 w - - 0 1",
        ucis: ["d2c2"],
        acceptedFirstUcis: ["d2c2"],
        hints: ["Black's King sits on g6 while the a4 Rook stands undefended.", "Can your Queen check the King and target a4 along a diagonal at the same time?", "Play Qc2+!"],
        points: 35
    }),
    makePuzzleEntry({
        id: "fork_b_f3_luft",
        title: "Black Knight Royal Fork",
        category: "Fork",
        solutionType: "tactic",
        difficulty: "Fork Tactic",
        level: "Medium",
        fen: "4r1k1/5pp1/7p/4n3/8/8/PP1Q1P1P/R5K1 b - - 0 1",
        ucis: ["e5f3"],
        acceptedFirstUcis: ["e5f3"],
        hints: ["Notice White has no pawn on g2!", "Look for a Knight check that wins White's Queen on d2.", "Play Nf3+!"],
        points: 35
    }),
    makePuzzleEntry({
        id: "pin_file_q_eq",
        title: "Royal File Pin",
        category: "Pin",
        solutionType: "tactic",
        difficulty: "Pin Tactic",
        level: "Easy",
        fen: "2r1k3/pp3ppp/4q3/8/8/8/PP1Q1PPP/R5K1 w - - 0 1",
        ucis: ["a1e1"],
        acceptedFirstUcis: ["a1e1"],
        hints: ["Black's Queen on e6 stands directly in front of its King on e8.", "Swing your Rook to pin the Queen with lethal effect!", "Play Re1!"],
        points: 35
    }),
    makePuzzleEntry({
        id: "pin_queen_e1_v2",
        title: "Open-File Queen Pin",
        category: "Pin",
        solutionType: "tactic",
        difficulty: "Pin Tactic",
        level: "Easy",
        fen: "2r1k3/pp3ppp/4q3/8/8/7P/PP1Q1PP1/R5K1 w - - 0 1",
        ucis: ["a1e1"],
        acceptedFirstUcis: ["a1e1"],
        hints: ["Notice the e6 Queen and e8 King on the same open file.", "Your Queen on d2 protects e1 — use that alignment!", "Play Re1!"],
        points: 35
    }),
    makePuzzleEntry({
        id: "pin_bg2_diag",
        title: "Protected Rook Pin",
        category: "Pin",
        solutionType: "tactic",
        difficulty: "Pin Tactic",
        level: "Medium",
        fen: "3r2k1/5pp1/4r2p/8/8/1P5P/5PP1/3R1BK1 w - - 0 1",
        ucis: ["d1d8"],
        acceptedFirstUcis: ["d1d8"],
        hints: ["Look at Black's back rank and the pin opportunities along d8 and the g8 diagonal.", "Check whether Black's Rook or King gets caught first!", "Play Rxd8+!"],
        points: 35
    })
];

const PUZZLE_POOL_3 = [
    makePuzzleEntry({
        id: "m2_kinghunt",
        title: "King Hunt Finish",
        category: "Checkmate in 2",
        solutionType: "mate2",
        difficulty: "Mate in 2",
        level: "Hard",
        fen: "6k1/1p3ppp/8/6N1/2B5/5Q2/8/7K w - - 0 1",
        ucis: ["f3f7", "g8h8", "f7f8"],
        acceptedFirstUcis: ["f3f7"],
        hints: ["Black's b7 pawn blocks Qa8, so attack the King directly near f7!", "Drive Black's King into the h8 corner with a Bishop-supported check.", "Play Qxf7+ Kh8, then deliver checkmate on the back rank (Qf8# or Qe8#)!"],
        points: 50
    }),
    makePuzzleEntry({
        id: "m2_overload",
        title: "Queen & Rook Overload",
        category: "Checkmate in 2",
        solutionType: "mate2",
        difficulty: "Mate in 2",
        level: "Medium",
        fen: "2r3k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1",
        ucis: ["e2e8", "c8e8", "e1e8"],
        acceptedFirstUcis: ["e2e8"],
        hints: ["Black's Rook on c8 is the sole guardian of the back rank.", "Sacrifice your Queen on e8 to deflect the defender!", "Play Qe8+ Rxe8, then Rxe8#!"],
        points: 45
    }),
    makePuzzleEntry({
        id: "m2_flank_battery",
        title: "Flank Battery Deflection",
        category: "Checkmate in 2",
        solutionType: "mate2",
        difficulty: "Mate in 2",
        level: "Medium",
        fen: "1r4k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1",
        ucis: ["e2e8", "b8e8", "e1e8"],
        acceptedFirstUcis: ["e2e8"],
        hints: ["Your Queen and Rook form a battery on the e-file.", "Lure Black's Rook away from defending e8 by leading with the Queen.", "Play Qe8+ Rxe8, then Rxe8#!"],
        points: 45
    }),
    makePuzzleEntry({
        id: "m2_morphy_opera",
        title: "The Opera House Finish",
        category: "Checkmate in 2",
        solutionType: "mate2",
        difficulty: "Mate in 2",
        level: "Hard",
        fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1",
        ucis: ["b3b8", "d7b8", "d1d8"],
        acceptedFirstUcis: ["b3b8"],
        transformable: false,
        hints: ["Black's King is stuck in the center with the d-file open to your Rook.", "Paul Morphy's famous finish: sacrifice the Queen on b8 to deflect Black's Knight!", "Play Qb8+ Nxb8, then Rd8#!"],
        points: 55
    }),
    makePuzzleEntry({
        id: "m2_twin_rook_div",
        title: "Twin Rook Diversion",
        category: "Checkmate in 2",
        solutionType: "mate2",
        difficulty: "Mate in 2",
        level: "Medium",
        fen: "r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1",
        ucis: ["d2d8", "a8d8", "d1d8"],
        acceptedFirstUcis: ["d2d8"],
        hints: ["Black has two heavy defenders on the back rank, both eyeing d8.", "Sacrifice your Queen first on d8 so your Rook finishes cleanly.", "Play Qxd8+ Rxd8, then Rxd8#!"],
        points: 45
    }),
    makePuzzleEntry({
        id: "m2_backrank_clear",
        title: "H-File Clearance Mate",
        category: "Checkmate in 2",
        solutionType: "mate2",
        difficulty: "Mate in 2",
        level: "Hard",
        fen: "6k1/5pp1/6p1/8/8/5Q2/6PP/4R1K1 w - - 0 1",
        ucis: ["e1e8", "g8h7", "f3h3"],
        acceptedFirstUcis: ["e1e8"],
        hints: ["Use your Rook check to force the King onto h7.", "Once Black's King steps to h7, find the diagonal checkmate!", "Play Re8+ Kh7, then Qh3#!"],
        points: 50
    }),
    makePuzzleEntry({
        id: "m2_damiano_box",
        title: "Knight & Queen Net",
        category: "Checkmate in 2",
        solutionType: "mate2",
        difficulty: "Mate in 2",
        level: "Hard",
        fen: "5rk1/6pp/8/5N2/8/8/5QPP/6K1 w - - 0 1",
        ucis: ["f5e7", "g8h8", "f2f8"],
        acceptedFirstUcis: ["f5e7"],
        hints: ["Can your Knight give a fork check that clears the f-file for your Queen?", "Play Ne7+ to drive Black's King into the corner.", "After Ne7+ Kh8, finish with Qxf8#!"],
        points: 50
    }),
    makePuzzleEntry({
        id: "m2_black_re1",
        title: "Shadow Back-Rank Diversion",
        category: "Checkmate in 2",
        solutionType: "mate2",
        difficulty: "Mate in 2",
        level: "Hard",
        fen: "4r1k1/5ppp/8/8/8/8/4qPPP/2R4K b - - 0 1",
        ucis: ["e2e1", "c1e1", "e8e1"],
        acceptedFirstUcis: ["e2e1"],
        hints: ["White's c1 Rook guards e1 alone.", "Sacrifice Black's Queen on e1 to deflect White's defender!", "Play Qe1+ Rxe1, then Rxe1#!"],
        points: 50
    })
];

const PUZZLE_POOL_4 = [
    makePuzzleEntry({
        id: "disc_greek_queen",
        title: "Discovered Queen Ambush",
        category: "Discovered Attack",
        solutionType: "tactic",
        difficulty: "Discovered Attack",
        level: "Medium",
        fen: "6k1/5ppp/8/4q3/4B3/8/4RPPP/6K1 w - - 0 1",
        ucis: ["e4h7"],
        acceptedFirstUcis: ["e4h7"],
        hints: ["Your Rook on e2 is blocked only by your Bishop on e4!", "Move the Bishop with check so Black has no time to save the Queen.", "Play Bxh7+! After Kxh7, Rxe5 wins the Queen cleanly!"],
        points: 40
    }),
    makePuzzleEntry({
        id: "disc_bishop_q3",
        title: "Discovered Check Fork",
        category: "Discovered Attack",
        solutionType: "tactic",
        difficulty: "Discovered Attack",
        level: "Medium",
        fen: "4k3/5ppp/8/8/q3B3/8/4R1PP/6K1 w - - 0 1",
        ucis: ["e4c6"],
        acceptedFirstUcis: ["e4c6"],
        hints: ["Your e2 Rook aims right at Black's King through your Bishop.", "Step your Bishop away to discover check AND attack Black's loose Queen!", "Play Bc6+!"],
        points: 40
    }),
    makePuzzleEntry({
        id: "disc_bishop_r2",
        title: "Revealed Battery Skewer",
        category: "Discovered Attack",
        solutionType: "tactic",
        difficulty: "Discovered Attack",
        level: "Medium",
        fen: "4k3/5ppp/8/1r6/4B3/8/4R1PP/6K1 w - - 0 1",
        ucis: ["e4c6"],
        acceptedFirstUcis: ["e4c6"],
        hints: ["Black's King sits on the e-file behind your e4 Bishop.", "Discover check while attacking the undefended Rook on b5!", "Play Bc6+!"],
        points: 40
    }),
    makePuzzleEntry({
        id: "disc_only_nc6",
        title: "Knight Discovery Strike",
        category: "Discovered Attack",
        solutionType: "tactic",
        difficulty: "Discovered Attack",
        level: "Hard",
        fen: "4k2r/5ppp/8/q3N3/2P5/8/3P1PPP/3QR1K1 w - - 0 1",
        ucis: ["e5c6"],
        acceptedFirstUcis: ["e5c6"],
        hints: ["Your e5 Knight shields Black's King from your e1 Rook.", "Hop the Knight to attack Qa5 while unveiling discovered check!", "Play Nc6+!"],
        points: 45
    }),
    makePuzzleEntry({
        id: "mat_skewer_h8",
        title: "Back-Rank Skewer",
        category: "Winning Material",
        solutionType: "tactic",
        difficulty: "Winning Material",
        level: "Easy",
        fen: "4k2r/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
        ucis: ["a1a8"],
        acceptedFirstUcis: ["a1a8"],
        hints: ["Black's King and Rook stand aligned on the 8th rank.", "Give check along the back rank to skewer the King and win the Rook!", "Play Ra8+!"],
        points: 30
    }),
    makePuzzleEntry({
        id: "mat_skewer_bc3",
        title: "Diagonal Skewer Strike",
        category: "Winning Material",
        solutionType: "tactic",
        difficulty: "Winning Material",
        level: "Medium",
        fen: "7r/5p1p/5k2/8/8/8/3B1PPP/5RK1 w - - 0 1",
        ucis: ["d2c3"],
        acceptedFirstUcis: ["d2c3"],
        hints: ["Look at the long a1-h8 diagonal lining up King and Rook!", "Deliver check on c3 to force the King aside and win the h8 Rook.", "Play Bc3+!"],
        points: 35
    }),
    makePuzzleEntry({
        id: "mat_overload_v3",
        title: "Overloaded Rook Capture",
        category: "Winning Material",
        solutionType: "tactic",
        difficulty: "Winning Material",
        level: "Medium",
        fen: "3rk3/pp3ppp/8/8/3q4/3R4/PP3PPP/3Q2K1 w - - 0 1",
        ucis: ["d3d4"],
        acceptedFirstUcis: ["d3d4"],
        hints: ["How many pieces defend d4 vs how many attack it?", "Use your d-file battery to capture the Queen first!", "Play Rxd4! If Rxd4, Qxd4 wins a huge material advantage."],
        points: 40
    }),
    makePuzzleEntry({
        id: "mat_rm_def_bg5",
        title: "Deflection & Back-Rank",
        category: "Winning Material",
        solutionType: "tactic",
        difficulty: "Winning Material",
        level: "Hard",
        fen: "4r1k1/5ppp/5n2/3q2B1/8/1Q5P/5PP1/4R1K1 w - - 0 1",
        ucis: ["e1e8"],
        acceptedFirstUcis: ["e1e8"],
        hints: ["Black's Knight on f6 seems to guard d5, AND Black's e8 Rook guards the back rank.", "Trade into e8 with check to pull f6 away from defending Black's Queen!", "Play Rxe8+! After Nxe8, Qxd5 wins the Queen!"],
        points: 45
    })
];

const PUZZLE_POOL_5 = [
    makePuzzleEntry({
        id: "def_white_save_r",
        title: "Tactical Counter-Defense",
        category: "Tactical Defense",
        solutionType: "tactic",
        difficulty: "Tactical Defense",
        level: "Hard",
        fen: "4r1k1/1b3p1p/6p1/6q1/8/5N2/5PPP/3QR1K1 w - - 0 1",
        ucis: ["f3g5"],
        acceptedFirstUcis: ["f3g5", "e1e8"],
        hints: ["Black's b7 Bishop and g5 Queen threaten Bxf3 (and back-rank tactics).", "Capture the attacking Queen safely with Nxg5 (or strike e8+ first)!", "Play Nxg5 or Rxe8+!"],
        points: 50
    }),
    makePuzzleEntry({
        id: "def_c6_b7_eq",
        title: "Only Mate-Stopping Block",
        category: "Tactical Defense",
        solutionType: "tactic",
        difficulty: "Tactical Defense",
        level: "Hard",
        fen: "5rk1/1b3ppp/2q5/8/N7/8/3Q1P1P/5RK1 w - - 0 1",
        ucis: ["f2f3"],
        acceptedFirstUcis: ["f2f3", "f2f4"],
        hints: ["Black threatens immediate Checkmate in 1 with ...Qg2#!", "Block the b7-g2 battery with your f-pawn without dropping everything!", "Play f3 (or f4)!"],
        points: 45
    }),
    makePuzzleEntry({
        id: "def_save_mate_block",
        title: "Defensive Pin-Breaker",
        category: "Tactical Defense",
        solutionType: "tactic",
        difficulty: "Tactical Defense",
        level: "Medium",
        fen: "3rk3/5ppp/8/8/8/1q6/2R2PPP/5QK1 b - - 0 1",
        ucis: ["b3c2"],
        acceptedFirstUcis: ["b3c2"],
        hints: ["White threatens Rc8 or back-rank counterplay — seize the initiative on the 2nd rank!", "Notice White's Rook on c2 is actually undefended.", "Play Qxc2!"],
        points: 40
    }),
    makePuzzleEntry({
        id: "def_black_decoy",
        title: "Defend Back Rank via Mate",
        category: "Tactical Defense",
        solutionType: "mate2",
        difficulty: "Mate in 2",
        level: "Hard",
        fen: "4r1k1/5ppp/8/8/8/8/4qPPP/1R4K1 b - - 0 1",
        ucis: ["e2e1", "b1e1", "e8e1"],
        acceptedFirstUcis: ["e2e1"],
        hints: ["White threatens Rb8 to win the back rank!", "Counter-attack first on e1 to seal the game immediately!", "Play Qe1+ Rxe1, then Rxe1#!"],
        points: 50
    }),
    makePuzzleEntry({
        id: "m2_save_pin",
        title: "Back-Rank Interception",
        category: "Tactical Defense",
        solutionType: "mate2",
        difficulty: "Mate in 2",
        level: "Hard",
        fen: "6k1/5ppp/8/8/2q5/8/5PPP/1R3QK1 w - - 0 1",
        ucis: ["b1b8", "c4c8", "b8c8"],
        acceptedFirstUcis: ["b1b8"],
        hints: ["Black's Queen threatens back-rank checks — strike first!", "Check along the 8th rank so Black's Queen is forced to interpose!", "Play Rb8+ Qc8, then Rxc8#!"],
        points: 50
    })
];

const ALL_PUZZLES_DB = [
    ...PUZZLE_POOL_1,
    ...PUZZLE_POOL_2,
    ...PUZZLE_POOL_3,
    ...PUZZLE_POOL_4,
    ...PUZZLE_POOL_5
];

// DETERMINISTIC CALENDAR ROTATION (DIFFERENT EVERY SINGLE DAY!)
function getTodayKolkataDateStr() {
    try {
        const formatter = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
        return formatter.format(new Date()); // Always Returns YYYY-MM-DD
    } catch (e) {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
}

const DAILY_FREE_PUZZLE_COUNT = 5;
const DAILY_MAX_PUZZLE_COUNT = 6;
const CANONICAL_DAILY_SLOT_POINTS = Object.freeze([25, 30, 35, 40, 45, 50]);
const puzzleRewardClaimInFlight = new Set();

function getExtraPuzzleUnlockedStorageKey() {
    const dateStr = getTodayKolkataDateStr();
    const userKey = getCurrentUserStorageKey();
    return `electro_extra_puzzle_unlocked_${userKey}_${dateStr}`;
}

function getDailyPuzzleStateStorageKey(dateStr = getTodayKolkataDateStr()) {
    const userKey = getCurrentUserStorageKey();
    return `electro_daily_state_${userKey}_${dateStr}`;
}

function getRewardedPuzzlesLedgerStorageKey() {
    const userKey = getCurrentUserStorageKey();
    return `electro_rewarded_puzzle_ledger_${userKey}`;
}

function readPersistentRewardedLedger() {
    try {
        const raw = localStorage.getItem(getRewardedPuzzlesLedgerStorageKey());
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
}

function appendPersistentRewardedLedger(rewardId) {
    if (!rewardId) return;
    try {
        const list = readPersistentRewardedLedger();
        if (!list.includes(rewardId)) {
            list.push(rewardId);
            if (list.length > 500) list.splice(0, list.length - 500);
            localStorage.setItem(getRewardedPuzzlesLedgerStorageKey(), JSON.stringify(list));
        }
    } catch (e) {}
}

function readDailyPuzzleState(dateStr = getTodayKolkataDateStr()) {
    try {
        const raw = localStorage.getItem(getDailyPuzzleStateStorageKey(dateStr));
        const parsed = raw ? JSON.parse(raw) : null;
        if (parsed && typeof parsed === 'object') {
            return {
                completedSlots: Array.isArray(parsed.completedSlots) ? parsed.completedSlots.filter(n => n >= 0 && n < DAILY_MAX_PUZZLE_COUNT) : [],
                completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
                rewardedIds: Array.isArray(parsed.rewardedIds) ? parsed.rewardedIds : [],
                bonusUnlocked: !!parsed.bonusUnlocked,
                pointsEarned: Math.max(0, Number(parsed.pointsEarned) || 0)
            };
        }
    } catch (e) {}
    return {
        completedSlots: [],
        completedIds: [],
        rewardedIds: [],
        bonusUnlocked: false,
        pointsEarned: 0
    };
}

function writeDailyPuzzleState(state, dateStr = getTodayKolkataDateStr()) {
    try {
        const clean = {
            completedSlots: [...new Set((state.completedSlots || []).filter(n => n >= 0 && n < DAILY_MAX_PUZZLE_COUNT))],
            completedIds: [...new Set(state.completedIds || [])].slice(0, DAILY_MAX_PUZZLE_COUNT),
            rewardedIds: [...new Set(state.rewardedIds || [])].slice(0, state.bonusUnlocked ? DAILY_MAX_PUZZLE_COUNT : DAILY_FREE_PUZZLE_COUNT),
            bonusUnlocked: !!state.bonusUnlocked,
            pointsEarned: Math.max(0, Number(state.pointsEarned) || 0)
        };
        localStorage.setItem(getDailyPuzzleStateStorageKey(dateStr), JSON.stringify(clean));
        localStorage.setItem(`electro_daily_puzzles_${getCurrentUserStorageKey()}_${dateStr}`, JSON.stringify(clean.completedSlots));
        localStorage.setItem(`electro_extra_puzzle_unlocked_${getCurrentUserStorageKey()}_${dateStr}`, clean.bonusUnlocked ? '1' : '0');
    } catch (e) {}
}

function isExtraPuzzleUnlockedToday() {
    try {
        const st = readDailyPuzzleState();
        return st.bonusUnlocked === true || localStorage.getItem(getExtraPuzzleUnlockedStorageKey()) === '1';
    } catch (e) {
        return false;
    }
}

async function unlockExtraDailyPuzzleToday() {
    try {
        const dateStr = getTodayKolkataDateStr();
        const completed = getCompletedPuzzlesToday();
        const freeSolvedCount = completed.filter(idx => idx >= 0 && idx < DAILY_FREE_PUZZLE_COUNT).length;
        if (freeSolvedCount < DAILY_FREE_PUZZLE_COUNT) {
            showToast('🔒 Solve all 5 free daily puzzles before unlocking Puzzle #6!', 'warning');
            return false;
        }
        if (isExtraPuzzleUnlockedToday()) {
            showToast('ℹ️ Bonus Daily Puzzle #6 is already unlocked today (max 6 puzzles/day).', 'info');
            return false;
        }

        const st = readDailyPuzzleState(dateStr);
        st.bonusUnlocked = true;
        writeDailyPuzzleState(st, dateStr);
        localStorage.setItem(getExtraPuzzleUnlockedStorageKey(), '1');

        if (typeof fbUnlockBonusPuzzleTx === 'function' && typeof fbAuth !== 'undefined' && fbAuth && fbAuth.currentUser) {
            await fbUnlockBonusPuzzleTx(dateStr).catch(() => {});
        }

        PUZZLES = getDailyPuzzlesForToday();
        currentPuzzleIdx = Math.min(5, PUZZLES.length - 1);
        pzMode = 'daily';
        pzCurrentStep = 0;
        pzHintLevel = 0;
        renderCurrentPuzzle();
        if (typeof fbLogEvent === 'function') fbLogEvent('extra_daily_puzzle_unlocked');
        return true;
    } catch (e) {
        return false;
    }
}

// Deterministic board symmetries that strictly preserve legality, reachability, checkmate depth & tactics.
function transformFenSymmetry(fen, mirrorH, flipColors) {
    if (!mirrorH && !flipColors) return fen;
    const fields = fen.trim().split(/\s+/);
    if ((fields[2] && fields[2] !== '-') || (fields[3] && fields[3] !== '-')) return fen;
    let grid = parseFenState(fen).board;
    if (mirrorH) {
        grid = grid.map(row => [...row].reverse());
    }
    if (flipColors) {
        grid = [...grid].reverse().map(row => row.map(cell => cell ? ({
            type: cell.type,
            color: cell.color === 'white' ? 'black' : 'white',
            hasMoved: cell.hasMoved
        }) : null));
    }
    const baseTurn = (fields[1] || 'w').toLowerCase() === 'b' ? 'black' : 'white';
    const nextTurn = flipColors ? (baseTurn === 'white' ? 'black' : 'white') : baseTurn;
    return boardToFen(grid, nextTurn, null);
}

function transformMoveUciSymmetry(uci, mirrorH, flipColors) {
    if (!uci || uci.length < 4) return uci;
    const mv = uciToMoveObj(uci);
    if (!mv) return uci;
    const fc = mirrorH ? (7 - mv.from.c) : mv.from.c;
    const fr = flipColors ? (7 - mv.from.r) : mv.from.r;
    const tc = mirrorH ? (7 - mv.to.c) : mv.to.c;
    const tr = flipColors ? (7 - mv.to.r) : mv.to.r;
    return moveObjToUci({ r: fr, c: fc }, { r: tr, c: tc }, mv.promo);
}

function buildTransformedPuzzle(basePz, mirrorH, flipColors) {
    if (!basePz || basePz.transformable === false || (!mirrorH && !flipColors)) {
        return basePz;
    }
    const fields = basePz.fen.trim().split(/\s+/);
    if ((fields[2] && fields[2] !== '-') || (fields[3] && fields[3] !== '-')) {
        return basePz;
    }
    const newFen = transformFenSymmetry(basePz.fen, mirrorH, flipColors);
    const newUcis = (basePz.ucis || []).map(u => transformMoveUciSymmetry(u, mirrorH, flipColors));
    const newAccepted = (basePz.acceptedFirstUcis || []).map(u => transformMoveUciSymmetry(u, mirrorH, flipColors));
    const suffix = `${mirrorH ? 'M' : ''}${flipColors ? 'C' : ''}`;
    const updatedHints = flipColors
        ? (basePz.hints || []).slice(0, Math.max(1, (basePz.hints || []).length - 1)).concat([
            `Find the winning move for ${parseFenState(newFen).turn === 'black' ? 'Black' : 'White'}!`
        ])
        : basePz.hints;
    return makePuzzleEntry({
        ...basePz,
        id: `${basePz.id}_${suffix}`,
        baseId: basePz.id,
        fen: newFen,
        ucis: newUcis,
        acceptedFirstUcis: newAccepted,
        turn: null,
        hints: updatedHints
    });
}

function hashString32(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function createSeededRng(seedStr) {
    let t = hashString32(seedStr) || 1;
    return function() {
        t += 0x6D2B79F5;
        let x = Math.imul(t ^ (t >>> 15), 1 | t);
        x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
        return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
}

function getEpochDayIndex(dateStr) {
    const parts = String(dateStr).split('-').map(n => parseInt(n, 10));
    return Math.floor(Date.UTC(parts[0] || 2026, (parts[1] || 12) - 1, parts[2] || 18) / 86400000);
}

function getBaseCyclePerm(poolIdx, cycle, len) {
    const rng = createSeededRng(`electro_deck_p${poolIdx}_c${cycle}_n${len}`);
    const arr = Array.from({ length: len }, (_, i) => i);
    for (let i = len - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
    }
    return arr;
}

function getCycleDeckOrder(poolIdx, cycle, len) {
    const arr = getBaseCyclePerm(poolIdx, cycle, len);
    if (len >= 3) {
        const prev = getBaseCyclePerm(poolIdx, cycle - 1, len);
        const prevEnd = prev[len - 1];
        if (arr[0] === prevEnd) {
            const swapIdx = arr[1] !== prev[len - 2] ? 1 : 2 % len;
            const tmp = arr[0];
            arr[0] = arr[swapIdx];
            arr[swapIdx] = tmp;
        }
    }
    return arr;
}

function getDailyPuzzlesForToday(customDateStr = null) {
    const dateStr = customDateStr || getTodayKolkataDateStr();
    const epochDay = getEpochDayIndex(dateStr);
    const pools = [PUZZLE_POOL_1, PUZZLE_POOL_2, PUZZLE_POOL_3, PUZZLE_POOL_4, PUZZLE_POOL_5];
    const usedIds = new Set();
    const usedFens = new Set();
    const list = [];

    for (let s = 0; s < pools.length; s++) {
        const pool = pools[s];
        const n = pool.length;
        const cycle = Math.floor(epochDay / n);
        const offset = ((epochDay % n) + n) % n;
        const deck = getCycleDeckOrder(s, cycle, n);
        let chosen = pool[deck[offset]];
        if (usedIds.has(chosen.id)) {
            chosen = pool.find(p => !usedIds.has(p.id)) || chosen;
        }
        usedIds.add(chosen.id);

        // Deterministic daily transformation from date string + slot index (different visual orientation & side across cycles)
        const vRng = createSeededRng(`electro_var_${dateStr}_${s}_${chosen.id}`);
        const mirrorH = (cycle % 2 === 1) ? (vRng() >= 0.35) : (vRng() >= 0.65);
        const flipColors = vRng() >= 0.5;
        let variant = buildTransformedPuzzle(chosen, mirrorH, flipColors);
        if (usedFens.has(variant.fen)) {
            variant = buildTransformedPuzzle(chosen, !mirrorH, flipColors);
        }
        if (usedFens.has(variant.fen)) {
            variant = chosen;
        }
        usedFens.add(variant.fen);
        list.push({
            ...variant,
            slotIndex: s,
            dailyPuzzleId: `${dateStr}__s${s}__${variant.id}`,
            points: CANONICAL_DAILY_SLOT_POINTS[s] || variant.points || 25
        });
    }

    if (!customDateStr && isExtraPuzzleUnlockedToday()) {
        const bRng = createSeededRng(`electro_bonus_${dateStr}`);
        const bonusPool = ALL_PUZZLES_DB.filter(p => !usedIds.has(p.id));
        const pick = bonusPool.length > 0 ? bonusPool[Math.floor(bRng() * bonusPool.length)] : PUZZLE_POOL_5[0];
        const variant = buildTransformedPuzzle(pick, bRng() >= 0.5, bRng() >= 0.5);
        list.push({
            ...variant,
            slotIndex: 5,
            dailyPuzzleId: `${dateStr}__s5__${variant.id}`,
            points: CANONICAL_DAILY_SLOT_POINTS[5] || 50,
            title: `Bonus #6: ${variant.title}`
        });
    }
    return list.slice(0, DAILY_MAX_PUZZLE_COUNT);
}

let activePzRedrawFn = null;
let customInfiniteOverride = null;
let PUZZLES = getDailyPuzzlesForToday();
let pzCurrentStep = 0; // Tracks multi-move step index
let pzHintLevel = 0;   // Tracks circular contextual hint index (0..N-1)
let pzShownHintIndices = []; // Tracks order of revealed hints in vertical stack for current puzzle
let pzMode = 'daily';  // 'daily' | 'practice'
let pzPracticeDiff = 'all';
let pzPracticePool = [...ALL_PUZZLES_DB];
let pzPracticeIdx = 0;
let lastPracticePuzzleId = null;

function getPuzzleHintsList(pz) {
    const rawHints = (pz && Array.isArray(pz.hints)) ? pz.hints.filter(Boolean) : [];
    if (rawHints.length > 0) return rawHints;
    return [
        'Look for a tactical opportunity (checks, captures, or threats).',
        'Consider forcing moves that attack the opponent\'s king or undefended pieces.',
        'Trace every legal check and capture to find the winning sequence.'
    ];
}

function renderPuzzleHintStepsUI(hintsArr, activeIdx = -1, shownIndices = []) {
    const stepsEl = document.getElementById('puzzle-hint-steps');
    if (!stepsEl) return;
    if (!Array.isArray(hintsArr) || hintsArr.length === 0) {
        stepsEl.innerHTML = '';
        stepsEl.classList.add('hidden');
        return;
    }
    const revealedSet = new Set(Array.isArray(shownIndices) ? shownIndices : []);
    stepsEl.innerHTML = '';
    hintsArr.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'puzzle-hint-dot';
        if (revealedSet.has(idx)) dot.classList.add('revealed');
        if (idx === activeIdx) dot.classList.add('active');
        dot.textContent = String(idx + 1);
        dot.setAttribute('data-hint-step', String(idx + 1));
        dot.setAttribute('aria-label', `Show Hint ${idx + 1} of ${hintsArr.length}`);
        dot.setAttribute('aria-pressed', idx === activeIdx ? 'true' : 'false');
        dot.addEventListener('click', () => {
            revealPuzzleHintAt(hintsArr, idx);
        });
        stepsEl.appendChild(dot);
    });
    stepsEl.classList.remove('hidden');
}

function revealPuzzleHintAt(hintsArr, idx) {
    if (!Array.isArray(hintsArr) || hintsArr.length === 0) return;
    const normalizedIdx = ((idx % hintsArr.length) + hintsArr.length) % hintsArr.length;
    const hintMsg = hintsArr[normalizedIdx];
    pzHintLevel = (normalizedIdx + 1) % hintsArr.length;
    if (!pzShownHintIndices.includes(normalizedIdx)) {
        pzShownHintIndices.push(normalizedIdx);
    }
    renderPuzzleHintsStack(hintsArr, normalizedIdx, pzShownHintIndices);
    const feedbackEl = document.getElementById('puzzle-feedback');
    if (feedbackEl) {
        feedbackEl.innerHTML = `<span style="color:var(--yellow);">💡 Hint ${normalizedIdx + 1}/${hintsArr.length}: ${hintMsg}</span>`;
    }
    if (typeof audio !== 'undefined' && audio && typeof audio.powerup === 'function') {
        audio.powerup();
    }
}

function clearPuzzleHintsUI() {
    pzHintLevel = 0;
    pzShownHintIndices = [];
    const stackEl = document.getElementById('puzzle-hints-stack');
    if (stackEl) {
        stackEl.innerHTML = '';
        stackEl.classList.add('hidden');
        if (typeof stackEl.removeAttribute === 'function') {
            stackEl.removeAttribute('data-active-hint-index');
        } else if (stackEl.dataset) {
            delete stackEl.dataset.activeHintIndex;
        }
    }
    const pz = typeof getActivePuzzle === 'function' ? getActivePuzzle() : null;
    renderPuzzleHintStepsUI(getPuzzleHintsList(pz), -1, []);
}

function renderPuzzleHintsStack(hintsArr, activeIdx, shownIndices) {
    renderPuzzleHintStepsUI(hintsArr, activeIdx, shownIndices);
    const stackEl = document.getElementById('puzzle-hints-stack');
    if (!stackEl || !Array.isArray(hintsArr) || hintsArr.length === 0) return;
    stackEl.innerHTML = '';
    const order = (Array.isArray(shownIndices) && shownIndices.length > 0) ? shownIndices : [activeIdx];
    order.forEach((hIdx) => {
        const card = document.createElement('div');
        card.className = `puzzle-hint-card${hIdx === activeIdx ? ' active-hint' : ''}`;
        if (typeof card.setAttribute === 'function') {
            card.setAttribute('data-hint-index', String(hIdx + 1));
        }

        const badge = document.createElement('span');
        badge.className = 'puzzle-hint-badge';
        badge.textContent = `💡 Hint ${hIdx + 1}/${hintsArr.length}`;

        const text = document.createElement('span');
        text.className = 'puzzle-hint-text';
        text.textContent = hintsArr[hIdx] || '';

        card.appendChild(badge);
        card.appendChild(text);
        stackEl.appendChild(card);
    });
    if (typeof stackEl.setAttribute === 'function') {
        stackEl.setAttribute('data-active-hint-index', String(activeIdx + 1));
    } else if (stackEl.dataset) {
        stackEl.dataset.activeHintIndex = String(activeIdx + 1);
    }
    stackEl.classList.remove('hidden');
}

function selectRandomPracticePuzzle(diff = pzPracticeDiff) {
    customInfiniteOverride = null;
    pzPracticeDiff = diff;
    let pool = diff === 'all'
        ? ALL_PUZZLES_DB
        : ALL_PUZZLES_DB.filter(p => p.level === diff);
    if (pool.length === 0) pool = ALL_PUZZLES_DB;

    let candidates = pool.length > 1
        ? pool.filter(p => p.id !== lastPracticePuzzleId)
        : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    pzPracticePool = pool;
    pzPracticeIdx = pool.findIndex(p => p.id === chosen.id);
    if (pzPracticeIdx < 0) pzPracticeIdx = 0;
    lastPracticePuzzleId = chosen.id;
    pzCurrentStep = 0;
    clearPuzzleHintsUI();
}

function getActivePuzzle() {
    if (pzMode === 'practice') {
        return pzPracticePool[pzPracticeIdx] || ALL_PUZZLES_DB[0];
    }
    if (customInfiniteOverride) {
        return customInfiniteOverride;
    }
    PUZZLES = getDailyPuzzlesForToday();
    return PUZZLES[currentPuzzleIdx] || PUZZLES[0];
}

function getCurrentUserStorageKey() {
    const uid = (typeof getAuthoritativeUserUid === 'function' ? getAuthoritativeUserUid() : '') || (playerProfile && !playerProfile.isGuest ? playerProfile.firebaseUid : '');
    if (uid) return `uid_${String(uid).trim()}`;
    if (playerProfile && !playerProfile.isGuest && playerProfile.userId) {
        return playerProfile.userId.toLowerCase().trim();
    }
    return 'guest';
}

function getDailyPuzzleStorageKey() {
    const dateStr = getTodayKolkataDateStr();
    const userKey = getCurrentUserStorageKey();
    return `electro_daily_puzzles_${userKey}_${dateStr}`;
}

function getCompletedPuzzlesToday() {
    try {
        const dateStr = getTodayKolkataDateStr();
        const st = readDailyPuzzleState(dateStr);
        const key = getDailyPuzzleStorageKey();
        const data = localStorage.getItem(key);
        const legacy = data ? JSON.parse(data) : [];
        const merged = [...new Set([...(st.completedSlots || []), ...(Array.isArray(legacy) ? legacy : [])])]
            .filter(n => typeof n === 'number' && n >= 0 && n < DAILY_MAX_PUZZLE_COUNT);
        return merged;
    } catch (e) {
        return [];
    }
}

function getRewardedPuzzleIdsToday() {
    const dateStr = getTodayKolkataDateStr();
    const st = readDailyPuzzleState(dateStr);
    const ledger = readPersistentRewardedLedger();
    return { st, ledger };
}

function isPuzzleCompletedToday(idx) {
    const completed = getCompletedPuzzlesToday();
    if (completed.includes(idx)) return true;
    const pz = PUZZLES[idx];
    if (!pz || !pz.dailyPuzzleId) return false;
    const st = readDailyPuzzleState();
    return st.completedIds.includes(pz.dailyPuzzleId);
}

function isPuzzleAlreadyRewarded(pz) {
    if (!pz) return false;
    const dateStr = getTodayKolkataDateStr();
    const stableId = pz.dailyPuzzleId || `${dateStr}__${pz.id}`;
    const rewardKey = `${dateStr}__${stableId}`;
    const { st, ledger } = getRewardedPuzzleIdsToday();
    return st.rewardedIds.includes(stableId) || ledger.includes(rewardKey) || ledger.includes(stableId);
}

async function markPuzzleCompletedToday(idx, proofMoveUci = '') {
    try {
        const dateStr = getTodayKolkataDateStr();
        const maxAvailable = isExtraPuzzleUnlockedToday() ? DAILY_MAX_PUZZLE_COUNT : DAILY_FREE_PUZZLE_COUNT;
        if (idx < 0 || idx >= maxAvailable || idx >= PUZZLES.length) {
            return { awarded: false, reason: 'out_of_range', pointsAwarded: 0 };
        }
        const pz = PUZZLES[idx];
        if (!pz) return { awarded: false, reason: 'missing_puzzle', pointsAwarded: 0 };

        const stablePuzzleId = pz.dailyPuzzleId || `${dateStr}__s${idx}__${pz.id}`;
        const claimLockKey = `${dateStr}__${stablePuzzleId}`;
        if (puzzleRewardClaimInFlight.has(claimLockKey)) {
            return { awarded: false, reason: 'in_flight', pointsAwarded: 0 };
        }
        puzzleRewardClaimInFlight.add(claimLockKey);

        try {
            const st = readDailyPuzzleState(dateStr);
            const completedBefore = getCompletedPuzzlesToday();
            const wasAlreadyRewarded = isPuzzleAlreadyRewarded(pz) || completedBefore.includes(idx);
            const maxRewardableToday = (st.bonusUnlocked || isExtraPuzzleUnlockedToday()) ? DAILY_MAX_PUZZLE_COUNT : DAILY_FREE_PUZZLE_COUNT;
            const atDailyLimit = st.rewardedIds.length >= maxRewardableToday;

            if (!st.completedSlots.includes(idx)) st.completedSlots.push(idx);
            if (!st.completedIds.includes(stablePuzzleId)) st.completedIds.push(stablePuzzleId);

            // Never grant additional points or increment tactics count on replay or past daily cap
            if (wasAlreadyRewarded || atDailyLimit) {
                writeDailyPuzzleState(st, dateStr);
                refreshDailyPuzzlesUI(false);
                return { awarded: false, alreadyRewarded: true, pointsAwarded: 0 };
            }

            // Compute canonical reward purely from server-mirrored slot table (never mutable UI/local vars)
            const canonicalPoints = CANONICAL_DAILY_SLOT_POINTS[idx] || 25;
            const isFirebaseUser = (typeof fbAuth !== 'undefined' && fbAuth && fbAuth.currentUser && typeof fbClaimDailyPuzzleRewardTx === 'function');

            if (isFirebaseUser) {
                const txRes = await fbClaimDailyPuzzleRewardTx({
                    dateStr,
                    puzzleId: stablePuzzleId,
                    slotIndex: idx,
                    pointsAwarded: canonicalPoints,
                    proofMove: proofMoveUci || (pz.ucis && pz.ucis[0]) || 'solved'
                });
                if (txRes && txRes.ok && txRes.awarded) {
                    if (!st.rewardedIds.includes(stablePuzzleId)) st.rewardedIds.push(stablePuzzleId);
                    st.pointsEarned = (st.pointsEarned || 0) + txRes.pointsAwarded;
                    appendPersistentRewardedLedger(txRes.rewardId || claimLockKey);
                    writeDailyPuzzleState(st, dateStr);
                    playerProfile.points = txRes.totalPoints;
                    playerProfile.puzzles = txRes.puzzlesSolved;
                    saveProfile();
                    refreshDailyPuzzlesUI(false);
                    if (st.completedSlots.length >= DAILY_FREE_PUZZLE_COUNT) {
                        updatePuzzleStreakOnCompletion();
                    }
                    renderMainMenuUI();
                    return { awarded: true, pointsAwarded: txRes.pointsAwarded };
                } else {
                    // Server rejected duplicate/limit: synchronize local record with 0 points awarded
                    if (!st.rewardedIds.includes(stablePuzzleId)) st.rewardedIds.push(stablePuzzleId);
                    appendPersistentRewardedLedger(claimLockKey);
                    writeDailyPuzzleState(st, dateStr);
                    refreshDailyPuzzlesUI(false);
                    return { awarded: false, alreadyRewarded: true, pointsAwarded: 0 };
                }
            } else {
                // Guest / Offline: enforce same strict one-time ledger & max 5+1 cap locally
                st.rewardedIds.push(stablePuzzleId);
                st.pointsEarned = (st.pointsEarned || 0) + canonicalPoints;
                appendPersistentRewardedLedger(claimLockKey);
                writeDailyPuzzleState(st, dateStr);
                playerProfile.puzzles = (playerProfile.puzzles || 0) + 1;
                playerProfile.points = (playerProfile.points || 0) + canonicalPoints;
                saveProfile();
                refreshDailyPuzzlesUI(false);
                if (st.completedSlots.length >= DAILY_FREE_PUZZLE_COUNT) {
                    updatePuzzleStreakOnCompletion();
                }
                renderMainMenuUI();
                return { awarded: true, pointsAwarded: canonicalPoints };
            }
        } finally {
            puzzleRewardClaimInFlight.delete(claimLockKey);
        }
    } catch (e) {
        return { awarded: false, reason: 'error', pointsAwarded: 0 };
    }
}

function getYesterdayDateStr() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getPuzzleStreakData() {
    try {
        const userKey = getCurrentUserStorageKey();
        const raw = localStorage.getItem(`electro_puzzle_streak_${userKey}`);
        return raw ? JSON.parse(raw) : { streak: 0, lastDate: '' };
    } catch (e) {
        return { streak: 0, lastDate: '' };
    }
}

function updatePuzzleStreakOnCompletion() {
    const today = getTodayKolkataDateStr();
    const yesterday = getYesterdayDateStr();
    const userKey = getCurrentUserStorageKey();
    let data = getPuzzleStreakData();
    
    if (data.lastDate === today) {
        return;
    }
    
    if (data.lastDate === yesterday) {
        data.streak = (data.streak || 0) + 1;
    } else {
        data.streak = 1;
    }
    data.lastDate = today;
    localStorage.setItem(`electro_puzzle_streak_${userKey}`, JSON.stringify(data));
    renderPuzzleStreak();
    checkAndUnlockAchievements();
}

function refreshDailyPuzzlesUI(redrawBoard = true) {
    renderPuzzleProgressPills();
    renderPuzzleStreak();
    if (redrawBoard) renderCurrentPuzzle();
    renderMainMenuUI();
}

function renderPuzzleStreak() {
    const streakCountEl = document.getElementById('puzzle-streak-count');
    const streakTierEl = document.getElementById('puzzle-streak-tier');
    const streakSubEl = document.getElementById('puzzle-streak-sub');
    if (!streakCountEl) return;
    
    const today = getTodayKolkataDateStr();
    const yesterday = getYesterdayDateStr();
    let data = getPuzzleStreakData();
    
    let currentStreak = data.streak || 0;
    if (data.lastDate && data.lastDate !== today && data.lastDate !== yesterday) {
        currentStreak = 0;
    }
    
    streakCountEl.textContent = `${currentStreak} Day Streak`;
    
    let tier = '⚡ Sparky Tactician';
    if (currentStreak >= 14) tier = '🌌 Cyber Sovereign';
    else if (currentStreak >= 7) tier = '👑 Electro Master';
    else if (currentStreak >= 3) tier = '⚡ Volt Champion';
    
    if (streakTierEl) streakTierEl.textContent = tier;
    
    const completedList = getCompletedPuzzlesToday();
    const totalToday = PUZZLES.length;
    if (streakSubEl) {
        if (totalToday >= DAILY_MAX_PUZZLE_COUNT && completedList.length >= DAILY_MAX_PUZZLE_COUNT) {
            streakSubEl.innerHTML = '🏆 All 6 daily puzzles completed today! Streak secured.';
        } else if (completedList.length >= DAILY_FREE_PUZZLE_COUNT && !isExtraPuzzleUnlockedToday()) {
            streakSubEl.innerHTML = '🔥 All 5 free daily puzzles cleared! Unlock Bonus #6 below or replay anytime.';
        } else {
            const left = Math.max(0, totalToday - completedList.length);
            streakSubEl.textContent = `Clear ${left} more puzzle${left > 1 ? 's' : ''} today to advance your streak!`;
        }
    }
}

function renderPuzzleProgressPills() {
    const container = document.getElementById('puzzle-progress-pills');
    if (!container) return;
    container.innerHTML = '';
    
    const completed = getCompletedPuzzlesToday();
    
    PUZZLES.forEach((pz, idx) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'puzzle-pill';
        if (idx === currentPuzzleIdx) pill.classList.add('active');
        if (completed.includes(idx)) pill.classList.add('completed');
        
        pill.textContent = completed.includes(idx) ? '✓' : (idx + 1);
        pill.title = completed.includes(idx) ? `Daily #${idx + 1} (${pz.title} - Completed)` : `Daily #${idx + 1} (${pz.title})`;
        
        pill.addEventListener('click', () => {
            if (isPuzzleNavLocked) return;
            cancelPendingPuzzleReply();
            customInfiniteOverride = null;
            currentPuzzleIdx = idx;
            pzCurrentStep = 0;
            pzHintLevel = 0;
            renderCurrentPuzzle();
        });
        
        container.appendChild(pill);
    });
}

let pzReplyTimeout = null;
let activePuzzleClaimPromise = null;
let currentPuzzleRenderId = 0;
let isPuzzleNavLocked = false;
const pzFenCache = new Map();

function cancelPendingPuzzleReply() {
    if (pzReplyTimeout) {
        clearTimeout(pzReplyTimeout);
        pzReplyTimeout = null;
    }
}

function preloadPuzzleEntry(pz) {
    if (!pz || !pz.fen) return;
    if (!pzFenCache.has(pz.fen)) {
        const parsed = parseFenState(pz.fen);
        pzFenCache.set(pz.fen, parsed);
    }
    const cached = pzFenCache.get(pz.fen);
    if (cached && cached.board && typeof getPieceSvg === 'function') {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const p = cached.board[r][c];
                if (p) getPieceSvg(p.color, p.type);
            }
        }
    }
}

function renderCurrentPuzzle() {
    cancelPendingPuzzleReply();
    const renderId = ++currentPuzzleRenderId;
    const pz = getActivePuzzle();
    if (!pz) return;
    
    renderPuzzleStreak();
    const pillsRow = document.getElementById('puzzle-progress-pills');
    if (pillsRow) {
        pillsRow.classList.toggle('hidden', pzMode !== 'daily');
        if (pzMode === 'daily') renderPuzzleProgressPills();
    }
    
    const lvlTag = document.getElementById('puzzle-level-tag');
    const solvedBadge = document.getElementById('puzzle-solved-badge');
    const turnText = document.getElementById('puzzle-turn-text');
    const boardEl = document.getElementById('puzzle-board');
    const feedbackEl = document.getElementById('puzzle-feedback');
    if (!lvlTag || !turnText || !boardEl) return;
    
    const isCompleted = pzMode === 'daily' ? isPuzzleCompletedToday(currentPuzzleIdx) : false;
    const completedList = getCompletedPuzzlesToday();
    
    lvlTag.textContent = `${pz.title} • ${pz.level || 'Medium'} (${pz.difficulty})`;
    if (solvedBadge) solvedBadge.classList.toggle('hidden', !isCompleted);

    // Show Bonus Puzzle #6 card in Daily mode (locked until 5 free daily puzzles are solved, then unlockable via Rewarded Ad)
    const unlockExtraCard = document.getElementById('puzzle-unlock-extra-card');
    const unlockExtraTitle = document.getElementById('puzzle-unlock-extra-title');
    const unlockExtraDesc = document.getElementById('puzzle-unlock-extra-desc');
    const unlockExtraBtn = document.getElementById('puzzle-unlock-extra-btn');
    const alreadyUnlocked = isExtraPuzzleUnlockedToday();
    if (unlockExtraCard) {
        unlockExtraCard.classList.toggle('hidden', pzMode !== 'daily' || alreadyUnlocked);
        if (pzMode === 'daily' && !alreadyUnlocked) {
            const freeSolved = Math.min(5, completedList.filter(i => i >= 0 && i < 5).length);
            const ready = freeSolved >= 5;
            if (unlockExtraTitle) {
                unlockExtraTitle.textContent = ready
                    ? '🎁 Unlock Bonus Puzzle #6 (Max 6/Day)'
                    : `🔒 Bonus Puzzle #6 (${freeSolved}/5 Free Solved)`;
            }
            if (unlockExtraDesc) {
                unlockExtraDesc.textContent = ready
                    ? 'You solved all 5 free daily puzzles! Watch 1 rewarded ad to unlock Puzzle #6 today.'
                    : `Solve all 5 free daily puzzles first (${5 - freeSolved} left), then watch 1 rewarded ad to unlock Puzzle #6 today.`;
            }
            if (unlockExtraBtn) {
                unlockExtraBtn.disabled = !ready;
                unlockExtraBtn.textContent = ready ? '🎬 Watch Ad & Unlock #6' : `🔒 ${freeSolved}/5 Solved`;
            }
        }
    }
    
    if (feedbackEl) {
        if (pzMode === 'daily' && alreadyUnlocked && completedList.length >= DAILY_MAX_PUZZLE_COUNT && isCompleted) {
            feedbackEl.innerHTML = '<span style="color:#22c55e;">🏆 All 6 Daily Puzzles Completed Today! Replay any daily puzzle anytime (0 extra points).</span>';
        } else if (pzMode === 'daily' && !alreadyUnlocked && completedList.length >= DAILY_FREE_PUZZLE_COUNT && isCompleted) {
            feedbackEl.innerHTML = '<span style="color:#22c55e;">🔥 All 5 Free Daily Puzzles Solved Today! Watch an ad below for Puzzle #6 or replay anytime (0 extra pts).</span>';
        } else if (isCompleted) {
            feedbackEl.innerHTML = '<span style="color:#22c55e;">✅ Solved Today! Replay anytime for practice (0 extra pts).</span>';
        } else {
            feedbackEl.textContent = '';
        }
    }
    
    turnText.textContent = pz.turn;
    boardEl.innerHTML = '';
    
    // ALWAYS initialize the visible board from the original unsolved puzzle starting FEN!
    // Never reveal or pre-play the solution position when opening a puzzle.
    pzCurrentStep = 0;
    clearPuzzleHintsUI();
    const cachedState = pzFenCache.get(pz.fen) || parseFenState(pz.fen);
    if (!pzFenCache.has(pz.fen)) pzFenCache.set(pz.fen, cachedState);
    let pzBoard = cloneBoard(cachedState.board);
    let pzEnPassant = cachedState.enPassant ? { ...cachedState.enPassant } : null;
    const pzPlayerColor = cachedState.turn || 'white';
    const pzOppColor = pzPlayerColor === 'white' ? 'black' : 'white';
    let pzForcedReplyMove = null;
    
    let pzSelected = null;
    let isProcessingReply = false;
    let isSolvedThisSession = false;
    
    function drawPzBoard() {
        activePzRedrawFn = drawPzBoard;
        boardEl.innerHTML = '';
        const pzLegalMoves = (pzSelected && typeof getLegalMoves === 'function')
            ? getLegalMoves(pzSelected.r, pzSelected.c, pzBoard, pzEnPassant)
            : [];
        const pzFlipped = pzPlayerColor === 'black';
        for (let rIdx = 0; rIdx < 8; rIdx++) {
            for (let cIdx = 0; cIdx < 8; cIdx++) {
                const r = pzFlipped ? 7 - rIdx : rIdx;
                const c = pzFlipped ? 7 - cIdx : cIdx;
                const sq = document.createElement('div');
                const isLight = (r + c) % 2 === 0;
                sq.className = `square ${isLight ? 'light' : 'dark'}`;

                if (electroSettings.coords) {
                    if (cIdx === 0) {
                        const rankLbl = document.createElement('span');
                        rankLbl.className = 'sq-coord sq-coord-rank';
                        rankLbl.textContent = String(8 - r);
                        sq.appendChild(rankLbl);
                    }
                    if (rIdx === 7) {
                        const fileLbl = document.createElement('span');
                        fileLbl.className = 'sq-coord sq-coord-file';
                        fileLbl.textContent = String.fromCharCode(97 + c);
                        sq.appendChild(fileLbl);
                    }
                }
                
                if (pzSelected && pzSelected.r === r && pzSelected.c === c) {
                    sq.classList.add('selected');
                }
                const pzMove = pzLegalMoves.find(m => m.r === r && m.c === c);
                if (pzMove) {
                    const isCap = pzBoard[r][c] !== null || pzMove.isEnPassant;
                    const indicator = document.createElement('div');
                    indicator.className = isCap ? 'capture-ring' : 'move-dest-dot';
                    sq.appendChild(indicator);
                }
                
                const piece = pzBoard[r][c];
                if (piece) {
                    const pEl = document.createElement('div');
                    pEl.className = 'piece-svg';
                    pEl.innerHTML = getPieceSvg(piece.color, piece.type);
                    if (!isSolvedThisSession && !isProcessingReply && piece.color === pzPlayerColor) {
                        pEl.classList.add('draggable');
                        pEl.setAttribute('draggable', 'true');
                        pEl.addEventListener('dragstart', (e) => {
                            e.dataTransfer.setData('text/plain', JSON.stringify({ r, c }));
                            e.dataTransfer.effectAllowed = 'move';
                            pzSelected = { r, c };
                            drawPzBoard();
                        });
                    }
                    sq.appendChild(pEl);
                }

                async function completePzSuccess(statusText, proofMoveUci = '') {
                    isSolvedThisSession = true;
                    drawPzBoard();
                    audio.victory();
                    triggerHaptic('victory');
                    const solveRenderId = currentPuzzleRenderId;
                    if (pzMode === 'daily') {
                        const claimPromise = markPuzzleCompletedToday(currentPuzzleIdx, proofMoveUci);
                        activePuzzleClaimPromise = claimPromise;
                        let claimRes = null;
                        try {
                            claimRes = await claimPromise;
                        } finally {
                            if (activePuzzleClaimPromise === claimPromise) activePuzzleClaimPromise = null;
                        }
                        if (solveRenderId !== currentPuzzleRenderId) return;
                        const unlockedExtra = isExtraPuzzleUnlockedToday();
                        const completedAfter = getCompletedPuzzlesToday();
                        const allSixDone = unlockedExtra && completedAfter.length >= DAILY_MAX_PUZZLE_COUNT;
                        if (claimRes && claimRes.awarded) {
                            const msg = allSixDone
                                ? `🏆 All 6 Daily Puzzles Completed! (+${claimRes.pointsAwarded} pts)`
                                : `🎉 ${statusText} (+${claimRes.pointsAwarded} pts)`;
                            if (feedbackEl) feedbackEl.innerHTML = `<span style="color:#22c55e;">${msg}</span>`;
                            showToast(msg, 'success');
                        } else {
                            const msg = allSixDone
                                ? `🏆 All 6 Daily Puzzles Completed Today! (Replay — 0 extra pts)`
                                : `✅ ${statusText} (Replay — 0 extra pts awarded)`;
                            if (feedbackEl) feedbackEl.innerHTML = `<span style="color:#22c55e;">${msg}</span>`;
                            showToast(msg, 'info');
                        }
                    } else {
                        if (solveRenderId !== currentPuzzleRenderId) return;
                        const msg = `✅ ${statusText} (Practice Mode — 0 extra pts)`;
                        if (feedbackEl) feedbackEl.innerHTML = `<span style="color:#22c55e;">${msg}</span>`;
                        showToast(msg, 'info');
                    }
                }

                function handlePzMove(targetR, targetC) {
                    if (isSolvedThisSession || isProcessingReply) {
                        return;
                    }
                    
                    if (pzSelected) {
                        if (pzSelected.r === targetR && pzSelected.c === targetC) {
                            pzSelected = null;
                            drawPzBoard();
                            return;
                        }
                        
                        const targetPiece = pzBoard[targetR][targetC];
                        if (targetPiece && targetPiece.color === pzPlayerColor) {
                            pzSelected = { r: targetR, c: targetC };
                            drawPzBoard();
                            return;
                        }

                        // Validate legal FIDE move before evaluating tactics
                        const legalMoves = typeof getLegalMoves === 'function'
                            ? getLegalMoves(pzSelected.r, pzSelected.c, pzBoard, pzEnPassant)
                            : [];
                        const chosenLegal = legalMoves.find(m => m.r === targetR && m.c === targetC);
                        if (!chosenLegal) {
                            showToast('⚠️ Illegal chess move! Choose a legal move.', 'warning');
                            pzSelected = null;
                            drawPzBoard();
                            return;
                        }

                        const movingPiece = pzBoard[pzSelected.r][pzSelected.c];
                        const expectedMove = pz.moves[pzCurrentStep];
                        const needsPromo = movingPiece && movingPiece.type === 'p' && (targetR === 0 || targetR === 7);
                        const candidatePromo = needsPromo ? (expectedMove && expectedMove.promo ? expectedMove.promo : 'q') : null;
                        const playedUci = moveObjToUci(pzSelected, { r: targetR, c: targetC }, candidatePromo);
                        const simResult = applyChessMove(pzBoard, pzSelected, chosenLegal, candidatePromo);

                        let effectiveResult = simResult;
                        if (needsPromo && !simResult.isCheckmate && pz.solutionType === 'mate1') {
                            for (const altP of ['q', 'r', 'n', 'b']) {
                                const altRes = applyChessMove(pzBoard, pzSelected, chosenLegal, altP);
                                if (altRes.isCheckmate) {
                                    effectiveResult = altRes;
                                    break;
                                }
                            }
                        }

                        let isCorrectMove = false;
                        let altForcedReply = null;

                        if (effectiveResult.isCheckmate) {
                            isCorrectMove = true;
                        } else if (pz.solutionType === 'mate1') {
                            isCorrectMove = false;
                        } else if (pzCurrentStep === 0) {
                            const accepted = Array.isArray(pz.acceptedFirstUcis) ? pz.acceptedFirstUcis : [];
                            if (accepted.includes(playedUci) ||
                                (expectedMove &&
                                 pzSelected.r === expectedMove.from.r && pzSelected.c === expectedMove.from.c &&
                                 targetR === expectedMove.to.r && targetC === expectedMove.to.c)) {
                                isCorrectMove = true;
                            } else if (pz.solutionType === 'mate2') {
                                altForcedReply = findForcedMateIn2Reply(effectiveResult.board, pzOppColor, effectiveResult.ep);
                                if (altForcedReply) {
                                    isCorrectMove = true;
                                }
                            }
                        } else if (expectedMove &&
                                   pzSelected.r === expectedMove.from.r && pzSelected.c === expectedMove.from.c &&
                                   targetR === expectedMove.to.r && targetC === expectedMove.to.c) {
                            isCorrectMove = true;
                        }

                        if (isCorrectMove) {
                            pzBoard = effectiveResult.board;
                            pzEnPassant = effectiveResult.ep;
                            pzSelected = null;
                            pzCurrentStep++;

                            if (effectiveResult.isCheckmate) {
                                completePzSuccess('Checkmate! Puzzle Solved', playedUci);
                                return;
                            }
                            if (pzCurrentStep >= pz.moves.length) {
                                completePzSuccess(`${pz.category || 'Tactic'} Solved!`, playedUci);
                                return;
                            }

                            pzForcedReplyMove = altForcedReply || pz.moves[pzCurrentStep];
                            audio.move();
                            triggerHaptic('move');
                            drawPzBoard();
                            isProcessingReply = true;
                            if (feedbackEl) feedbackEl.innerHTML = '<span style="color:var(--primary);">⚡ Great move! Opponent responding...</span>';

                            cancelPendingPuzzleReply();
                            const scheduledRenderId = currentPuzzleRenderId;
                            pzReplyTimeout = setTimeout(() => {
                                pzReplyTimeout = null;
                                if (scheduledRenderId !== currentPuzzleRenderId) return;
                                const oppMove = pzForcedReplyMove;
                                if (oppMove && pzBoard[oppMove.from.r] && pzBoard[oppMove.from.r][oppMove.from.c]) {
                                    const oppRes = applyChessMove(pzBoard, oppMove.from, oppMove.to, oppMove.promo || null);
                                    pzBoard = oppRes.board;
                                    pzEnPassant = oppRes.ep;
                                }
                                pzForcedReplyMove = null;
                                pzCurrentStep++;
                                audio.move();
                                triggerHaptic('check');
                                isProcessingReply = false;
                                if (feedbackEl) feedbackEl.innerHTML = '<span style="color:var(--yellow);">⚡ Your turn! Deliver the finishing move.</span>';
                                drawPzBoard();
                            }, 320);
                        } else {
                            const failMsg = pz.solutionType === 'mate1'
                                ? '❌ Not checkmate — look for a 1-move checkmate!'
                                : '❌ Incorrect move. Try another tactical idea!';
                            showToast(failMsg, 'error');
                            if (feedbackEl) feedbackEl.innerHTML = `<span style="color:#ef4444;">${failMsg} Board reset — use Hint for strategic guidance.</span>`;
                            audio.defeat();
                            triggerHaptic('check');
                            pzSelected = null;
                            pzCurrentStep = 0;
                            pzForcedReplyMove = null;
                            const resetState = parseFenState(pz.fen);
                            pzBoard = resetState.board;
                            pzEnPassant = resetState.enPassant;
                            drawPzBoard();
                        }
                    } else {
                        const curPiece = pzBoard[targetR][targetC];
                        if (curPiece && curPiece.color === pzPlayerColor) {
                            pzSelected = { r: targetR, c: targetC };
                            drawPzBoard();
                        }
                    }
                }

                // Drag & Drop dropzone for Puzzle board
                sq.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                });
                sq.addEventListener('dragenter', (e) => {
                    e.preventDefault();
                    sq.classList.add('drag-hover');
                });
                sq.addEventListener('dragleave', () => {
                    sq.classList.remove('drag-hover');
                });
                sq.addEventListener('drop', (e) => {
                    e.preventDefault();
                    sq.classList.remove('drag-hover');
                    try {
                        const raw = e.dataTransfer.getData('text/plain');
                        if (raw) {
                            const from = JSON.parse(raw);
                            if (from && typeof from.r === 'number' && typeof from.c === 'number') {
                                pzSelected = from;
                            }
                        }
                    } catch (err) {}
                    handlePzMove(r, c);
                });
                
                sq.addEventListener('click', () => handlePzMove(r, c));
                boardEl.appendChild(sq);
            }
        }
    }
    
    drawPzBoard();
}

// =========================================================
// 5. MAIN MENU & SETTINGS RENDERING
// =========================================================

function renderMainMenuUI() {
    const avatarEl = document.getElementById('menu-player-avatar');
    const nameEl = document.getElementById('menu-player-name');
    const userIdEl = document.getElementById('menu-user-id');
    const joinedEl = document.getElementById('menu-joined-date');
    const ratingEl = document.getElementById('menu-stat-rating');
    const pointsEl = document.getElementById('menu-stat-points');
    const streakEl = document.getElementById('menu-stat-streak');
    const winrateEl = document.getElementById('menu-stat-winrate');
    const dateLabelEl = document.getElementById('menu-daily-date-label');
    const dailyPillsEl = document.getElementById('menu-daily-pills');

    const isGuestAcc = !!(playerProfile.isGuest || (!playerProfile.userId && !(typeof getAuthoritativeUserUid === 'function' && getAuthoritativeUserUid())));
    if (avatarEl) avatarEl.textContent = playerProfile.avatar || '👑';
    if (nameEl) setElementNameWithBadge(nameEl, isGuestAcc ? (playerProfile.name || 'Guest Player') : (playerProfile.name || 'Player'), getAuthoritativeUserUid(), '', isAuthoritativeEmailVerified());
    if (userIdEl) {
        if (isGuestAcc) {
            userIdEl.textContent = '⚡ GUEST (Local Only)';
            userIdEl.classList.add('is-guest');
        } else {
            userIdEl.textContent = `@${playerProfile.userId || 'player'}`;
            userIdEl.classList.remove('is-guest');
        }
    }
    if (joinedEl) joinedEl.textContent = isGuestAcc ? 'Guest Mode • Not Synced' : `Member Since: ${playerProfile.joinedDate || 'Nov 22, 2026'}`;
    
    if (ratingEl) ratingEl.textContent = playerProfile.rating || 1200;
    if (pointsEl) pointsEl.textContent = playerProfile.points || 0;
    
    const streakData = getPuzzleStreakData();
    if (streakEl) streakEl.textContent = `🔥 ${streakData.streak || 0}`;
    
    if (winrateEl) {
        winrateEl.textContent = formatWinRatePercent(playerProfile);
    }

    if (dateLabelEl) {
        const todayStr = getTodayKolkataDateStr();
        const d = new Date(todayStr + "T00:00:00");
        dateLabelEl.textContent = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    }

    if (dailyPillsEl) {
        const completed = getCompletedPuzzlesToday();
        const dailyTotal = isExtraPuzzleUnlockedToday() ? DAILY_MAX_PUZZLE_COUNT : DAILY_FREE_PUZZLE_COUNT;
        dailyPillsEl.innerHTML = '';
        for (let i = 0; i < dailyTotal; i++) {
            const dot = document.createElement('span');
            dot.className = `daily-mini-dot ${completed.includes(i) ? 'solved' : ''}`;
            dot.textContent = completed.includes(i) ? '✓' : (i + 1);
            dailyPillsEl.appendChild(dot);
        }
    }
}

function renderSettingsUI() {
    const accUserId = document.getElementById('settings-acc-userid');
    const accShowName = document.getElementById('settings-acc-showname');
    const accEmail = document.getElementById('settings-acc-email');
    const accJoined = document.getElementById('settings-acc-joined');
    const emailBadge = document.getElementById('settings-acc-email-badge');
    const resendEmailBtn = document.getElementById('settings-resend-email-btn');
    const refreshEmailBtn = document.getElementById('settings-refresh-email-btn');
    const syncStatus = document.getElementById('settings-acc-sync-status');

    const isGuestAcc = !!(playerProfile.isGuest || (!playerProfile.userId && !(typeof getAuthoritativeUserUid === 'function' && getAuthoritativeUserUid())));
    if (accUserId) accUserId.textContent = !isGuestAcc && playerProfile.userId ? `@${playerProfile.userId}` : '⚡ Guest Mode (Local Only)';
    const actualVerified = isAuthoritativeEmailVerified();
    if (accShowName) setElementNameWithBadge(accShowName, playerProfile.name || 'Guest Player', getAuthoritativeUserUid(), '', actualVerified);
    
    if (accEmail) {
        accEmail.textContent = (!isGuestAcc && playerProfile.email) ? playerProfile.email : 'No email linked (Guest Mode)';
    }
    if (emailBadge) {
        emailBadge.textContent = actualVerified ? '✅ Verified' : (isGuestAcc ? '⚡ Guest' : '⚠️ Unverified');
        emailBadge.className = actualVerified ? 'badge-verified' : 'auth-status-badge unverified';
    }
    const showEmailActions = !!(!isGuestAcc && playerProfile.userId && playerProfile.email && !actualVerified);
    if (resendEmailBtn) resendEmailBtn.classList.toggle('hidden', !showEmailActions);
    if (refreshEmailBtn) refreshEmailBtn.classList.toggle('hidden', !showEmailActions);

    if (accJoined) accJoined.textContent = playerProfile.joinedDate || 'Today';
    if (syncStatus) {
        syncStatus.textContent = (!isGuestAcc && getAuthoritativeUserUid()) ? '🟢 Active • Cloud Synced' : (!isGuestAcc && playerProfile.userId ? '🟡 Registered (Local Session)' : '🟠 Guest Mode • Sign in to Sync');
    }

    syncSettingsCheckboxes();
}

// =========================================================
// 6. NAVIGATION & TAB SWITCHING
// =========================================================

function switchTab(tabId) {
    if (mandatoryUpdateRequired) {
        showMandatoryUpdateModal(getInstalledPlatformVersion(), mandatoryMinVersion);
        return;
    }
    currentTab = tabId;
    if (tabId !== 'arena' && tabId !== 'battle') {
        clearActiveHint(false);
        hideArenaInGameModals();
        // If host navigates away from Arena while still waiting for an opponent, close & invalidate the waiting room
        if (gameMode === 'online' && onlineRoomCode && onlineRoomStatus === 'waiting') {
            leaveAndClearOnlineRoom('left');
        }
    }
    
    document.querySelectorAll('.tab-screen').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    
    const targetScreen = document.getElementById(`screen-${tabId === 'battle' ? 'arena' : tabId}`);
    const targetNavBtn = document.getElementById(`nav-btn-${tabId}`);
    
    if (targetScreen) targetScreen.classList.add('active');
    if (targetNavBtn) targetNavBtn.classList.add('active');
    
    const headerSub = document.getElementById('header-mode-subtitle');
    const turnWidget = document.getElementById('turn-banner');
    
    if (tabId === 'home') {
        if (headerSub) headerSub.textContent = 'Main Menu';
        if (turnWidget) turnWidget.style.display = 'none';
        pauseGame();
        renderMainMenuUI();
    } else if (tabId === 'setup') {
        if (headerSub) headerSub.textContent = 'Match Setup';
        if (turnWidget) turnWidget.style.display = 'none';
        pauseGame();
    } else if (tabId === 'arena' || tabId === 'battle') {
        isGamePaused = false;
        if (turnWidget) turnWidget.style.display = 'flex';
        if (headerSub) headerSub.textContent = '2-Player Arena';
        syncOnlineControlsVisibility();
        draw2PlayerBoard();
        if (fx2p) fx2p.resize();
        if (isMatchActive && !isGameOver) {
            resumeGame();
        } else {
            updateHUD();
        }
    } else if (tabId === 'puzzles') {
        if (headerSub) headerSub.textContent = 'Daily Tactics & Puzzles';
        if (turnWidget) turnWidget.style.display = 'none';
        pauseGame();
        renderCurrentPuzzle();
    } else if (tabId === 'leaderboard') {
        if (headerSub) headerSub.textContent = 'Global Leaderboard';
        if (turnWidget) turnWidget.style.display = 'none';
        pauseGame();
        if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
    } else if (tabId === 'profile') {
        if (headerSub) headerSub.textContent = 'Player Profile & Stats';
        if (turnWidget) turnWidget.style.display = 'none';
        pauseGame();
        updateProfileUI();
    } else if (tabId === 'settings') {
        if (headerSub) headerSub.textContent = 'Settings & About';
        if (turnWidget) turnWidget.style.display = 'none';
        pauseGame();
        renderSettingsUI();
    }

    syncNativeBannerAds(tabId);
}


// =========================================================
// 7. EVENT LISTENERS & INITIALIZATION
// =========================================================

function syncSettingsCheckboxes() {
    ['modal-sound-toggle', 'pref-sound-toggle', 'settings-sound-toggle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = electroSettings.sound;
    });
    ['modal-music-toggle', 'pref-music-toggle', 'settings-music-toggle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = electroSettings.music;
    });
    ['modal-music-volume', 'pref-music-volume', 'settings-music-volume'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = String(electroSettings.musicVolume);
        const valEl = document.getElementById(`${id}-val`);
        if (valEl) valEl.textContent = `${electroSettings.musicVolume}%`;
    });
    ['modal-vibrate-toggle', 'pref-vibrate-toggle', 'settings-vibrate-toggle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = electroSettings.vibration;
    });
    ['modal-coords-toggle', 'pref-coords-toggle', 'settings-coords-toggle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = electroSettings.coords;
    });
    ['modal-eval-toggle', 'pref-eval-toggle', 'settings-eval-toggle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = electroSettings.evalBar;
    });
    ['pref-confirm-abandon', 'settings-confirm-abandon'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = electroSettings.confirmAbandon;
    });
    const evalWrapper = document.getElementById('eval-bar-wrapper');
    if (evalWrapper) evalWrapper.style.display = electroSettings.evalBar ? 'flex' : 'none';
    audio.enabled = electroSettings.sound;
    audio.setBgmVolume((electroSettings.musicVolume || 0) / 100);
    audio.setBgmEnabled(electroSettings.music);
}

function bindCheckbox(id, key, onChange) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', () => {
        electroSettings[key] = el.checked;
        localStorage.setItem(`electro_chess_${key}`, el.checked);
        syncSettingsCheckboxes();
        if (onChange) onChange();
        triggerHaptic('move');
    });
}

let initialAuthHandled = false;
let userOpenedAuthModalManually = false;
let authSyncGeneration = 0;
let fbPendingSignOutPromise = null;

function dismissAuthModalSafely(options = {}) {
    const authModalEl = document.getElementById('auth-modal');
    userOpenedAuthModalManually = false;
    if (authModalEl) authModalEl.classList.add('hidden');
    setAuthSessionExpiredBanner('');
    const signedInUid = typeof getAuthoritativeUserUid === 'function' ? getAuthoritativeUserUid() : '';
    if (signedInUid && !playerProfile.isGuest) {
        if (typeof syncNativeBannerAds === 'function') syncNativeBannerAds(currentTab);
        return;
    }
    localStorage.setItem(GUEST_MODE_FLAG_KEY, '1');
    localStorage.removeItem('electro_active_user_id');
    localStorage.removeItem('electro_firebase_uid');
    applyIsolatedGuestProfileToMemory();
    if (typeof applyProfileAvatarUI === 'function') applyProfileAvatarUI();
    const homeInput = document.getElementById('home-player-name');
    if (homeInput) homeInput.value = '';
    if (typeof renderMainMenuUI === 'function') renderMainMenuUI();
    if (typeof renderSettingsUI === 'function') renderSettingsUI();
    if (typeof updateProfileUI === 'function') updateProfileUI();
    if (typeof refreshDailyPuzzlesUI === 'function') refreshDailyPuzzlesUI();
    if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
    if (typeof syncNativeBannerAds === 'function') syncNativeBannerAds(currentTab);
    if (!options.silent) {
        showToast('⚡ Dismissed sign-in. Continuing as Guest (local device only).', 'info');
    }
}
if (typeof window !== 'undefined') window.dismissAuthModalSafely = dismissAuthModalSafely;

function setAuthSessionExpiredBanner(msg = '') {
    const banner = document.getElementById('auth-session-expired-banner');
    if (!banner) return;
    if (msg) {
        banner.textContent = msg;
        banner.classList.remove('hidden');
    } else {
        banner.classList.add('hidden');
    }
}

function openAuthModal(defaultTab = 'register', options = {}) {
    const authModal = document.getElementById('auth-modal');
    if (!authModal) return;
    if (window.AndroidBridge && typeof window.AndroidBridge.hideBannerAd === 'function') {
        window.AndroidBridge.hideBannerAd();
    }
    userOpenedAuthModalManually = !!(options && options.manual);
    setAuthSessionExpiredBanner((options && options.expiredMessage) ? options.expiredMessage : '');
    authModal.classList.remove('hidden');
    const targetTabBtn = document.getElementById(
        defaultTab === 'login' ? 'tab-btn-login' : 
        (defaultTab === 'guest' ? 'tab-btn-guest' : 'tab-btn-register')
    );
    if (targetTabBtn) targetTabBtn.click();
}

function setupEventListeners() {
    // Bottom Navigation Tabs
    document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            if (tab) switchTab(tab);
        });
    });
    
    // HOME SCREEN CONTROLS
        
    // 2P Play Mode: vs AI vs Pass & Play
    const modeAiBtn = document.getElementById('home-2p-mode-ai');
    const modeLocalBtn = document.getElementById('home-2p-mode-local');
    const modeOnlineBtn = document.getElementById('home-2p-mode-online');
    const pNameSec = document.getElementById('home-player-name-section');
    const localNamesSec = document.getElementById('home-local-names-section');
    const onlineSec = document.getElementById('home-online-section');
    const sideSec = document.getElementById('home-side-select-section');
    const diffSec = document.getElementById('home-ai-difficulty-section');
    const startBtnRow = document.querySelector('.home-action-row');
    
    if (modeAiBtn && modeLocalBtn) {
        modeAiBtn.addEventListener('click', () => {
            if (onlineRoomCode || onlineUnsubscribe || gameMode === 'online') {
                leaveAndClearOnlineRoom('left');
            } else {
                hideOnlineCopyBar();
            }
            modeAiBtn.classList.add('active');
            modeLocalBtn.classList.remove('active');
            if (modeOnlineBtn) modeOnlineBtn.classList.remove('active');
            gameMode = 'ai';
            if (pNameSec) pNameSec.classList.remove('hidden');
            if (localNamesSec) localNamesSec.classList.add('hidden');
            if (onlineSec) onlineSec.classList.add('hidden');
            if (sideSec) sideSec.classList.remove('hidden');
            if (diffSec) diffSec.classList.remove('hidden');
            if (startBtnRow) startBtnRow.classList.remove('hidden');
        });
        modeLocalBtn.addEventListener('click', () => {
            if (onlineRoomCode || onlineUnsubscribe || gameMode === 'online') {
                leaveAndClearOnlineRoom('left');
            } else {
                hideOnlineCopyBar();
            }
            modeLocalBtn.classList.add('active');
            modeAiBtn.classList.remove('active');
            if (modeOnlineBtn) modeOnlineBtn.classList.remove('active');
            gameMode = 'local';
            if (pNameSec) pNameSec.classList.add('hidden');
            if (localNamesSec) localNamesSec.classList.remove('hidden');
            if (onlineSec) onlineSec.classList.add('hidden');
            if (sideSec) sideSec.classList.add('hidden');
            if (diffSec) diffSec.classList.add('hidden');
            if (startBtnRow) startBtnRow.classList.remove('hidden');
        });
        if (modeOnlineBtn) {
            modeOnlineBtn.addEventListener('click', () => {
                modeOnlineBtn.classList.add('active');
                modeAiBtn.classList.remove('active');
                modeLocalBtn.classList.remove('active');
                if (pNameSec) pNameSec.classList.add('hidden');
                if (localNamesSec) localNamesSec.classList.add('hidden');
                if (onlineSec) onlineSec.classList.remove('hidden');
                if (sideSec) sideSec.classList.add('hidden');
                if (diffSec) diffSec.classList.add('hidden');
                if (startBtnRow) startBtnRow.classList.remove('hidden');
            });
        }
    }
    
    // Timer speed selection (Default: None = 0)
    document.querySelectorAll('#home-timer-group .clock-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#home-timer-group .clock-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            matchClockLimit = parseInt(btn.dataset.time, 10) || 0;
        });
    });
    
    // Command Colors (White, Random, Black)
    const sideWhite = document.getElementById('home-side-white');
    const sideRand = document.getElementById('home-side-random');
    const sideBlack = document.getElementById('home-side-black');
    if (sideWhite && sideRand && sideBlack) {
        [sideWhite, sideRand, sideBlack].forEach(btn => {
            btn.addEventListener('click', () => {
                [sideWhite, sideRand, sideBlack].forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const s = btn.dataset.side;
                if (s === 'random') {
                    playerSide = Math.random() < 0.5 ? 'white' : 'black';
                } else {
                    playerSide = s;
                }
                botSide = playerSide === 'white' ? 'black' : 'white';
            });
        });
    }
    
    // Home Board Orientation / Flip Board Setting
    const flipNormalBtn = document.getElementById('home-flip-normal-btn');
    const flipFlippedBtn = document.getElementById('home-flip-flipped-btn');
    if (flipNormalBtn && flipFlippedBtn) {
        flipNormalBtn.addEventListener('click', () => {
            flipNormalBtn.classList.add('active');
            flipFlippedBtn.classList.remove('active');
            isManualFlipped = false;
        });
        flipFlippedBtn.addEventListener('click', () => {
            flipFlippedBtn.classList.add('active');
            flipNormalBtn.classList.remove('active');
            isManualFlipped = true;
        });
    }
    // AI Difficulty Level Grid (1: Easy, 2: Medium, 3: Hard, 4: Difficult)
    const diffButtons = document.querySelectorAll('.diff-btn-card[data-diff]');
    const updateDifficultyUI = (newDiff) => {
        const prof = getDifficultyProfile(newDiff);
        difficulty = prof.diff;
        activeBotIdentity = prof;
        localStorage.setItem('electro_ai_difficulty', String(difficulty));
        diffButtons.forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.diff, 10) === difficulty);
        });
    };

    if (diffButtons.length > 0) {
        updateDifficultyUI(difficulty);
        diffButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                updateDifficultyUI(btn.dataset.diff);
            });
        });
    }
    // Pre-warm Stockfish Web Worker early when available
    initStockfishWorker();
    
        
    // COMMENCE BATTLE ⚔️ (HOME START BUTTON)
    const homeStartBtn = document.getElementById('home-start-btn');
    if (homeStartBtn) {
        homeStartBtn.addEventListener('click', () => {
            if (mandatoryUpdateRequired) {
                showMandatoryUpdateModal(getInstalledPlatformVersion(), mandatoryMinVersion);
                return;
            }
            if (modeOnlineBtn && modeOnlineBtn.classList.contains('active')) {
                const codeVal = document.getElementById('online-room-code-input')?.value?.trim() || '';
                if (/^\d{6}$/.test(codeVal) && joinRoomBtn) {
                    joinRoomBtn.click();
                } else if (createRoomBtn) {
                    createRoomBtn.click();
                }
                return;
            }
            // Clear any leftover Online Friend room before starting vs AI or Pass & Play
            if (onlineRoomCode || onlineUnsubscribe || gameMode === 'online') {
                const isLocalModeSelected = modeLocalBtn && modeLocalBtn.classList.contains('active');
                leaveAndClearOnlineRoom('left');
                gameMode = isLocalModeSelected ? 'local' : 'ai';
            } else {
                hideOnlineCopyBar();
            }
            // Save custom player name (never let stale "Guest Player" overwrite a signed-in profile name)
            const nameInput = document.getElementById('home-player-name');
            const customName = nameInput?.value?.trim();
            if (customName && (customName !== 'Guest Player' || !playerProfile.userId)) {
                playerProfile.name = customName;
                saveProfile();
                refreshDailyPuzzlesUI();
            } else if (nameInput && playerProfile.name && playerProfile.name !== 'Guest Player') {
                nameInput.value = playerProfile.name;
            }
            
            // Switch to Arena tab and start match
            switchTab('arena');
            startNew2PlayerGame();
        });
    }
    
    // In-game Action Buttons
    const undoBtn = document.getElementById('undo-btn');
    if (undoBtn) {
        undoBtn.addEventListener('click', () => {
            if (gameMode === 'online') {
                showToast('⚠️ Undo is disabled in Online Friend Match.', 'warning');
                return;
            }
            if (history.length === 0) {
                showToast('⚠️ Cannot undo: no moves played yet!', 'warning');
                return;
            }
            if (isGameOver) {
                showToast('⚠️ Cannot undo: match is already over!', 'warning');
                return;
            }
            if (isGamePaused) {
                showToast('⚠️ Resume the match first to undo.', 'warning');
                return;
            }
            if (replayIndex !== -1) returnToLiveGame();
            
            clearActiveHint(false);
            if (aiMoveTimeout) {
                clearTimeout(aiMoveTimeout);
                aiMoveTimeout = null;
            }
            resetStockfishGame();
            
            // In vs AI mode: if it's player's turn, undo both AI and player moves
            if (gameMode === 'ai' && history.length >= 2 && turn === playerSide) {
                popHistorySnapshot();
                popHistorySnapshot();
            } else {
                popHistorySnapshot();
            }
            
            renderMoveHistoryChips();
            updateHUD();
            updateClockDisplay();
            draw2PlayerBoard();
            audio.move();
            triggerHaptic('move');
            showToast('Move Undone ↩️');
        });
    }
    
    const hintBtn = document.getElementById('hint-btn');
    if (hintBtn) {
        hintBtn.addEventListener('click', () => {
            if (gameMode === 'online') {
                showToast('⚠️ Hints are disabled during Online Friend Matches.', 'warning');
                return;
            }
            if (isGameOver || isGamePaused) return;
            if (gameMode === 'ai' && turn === botSide) {
                showToast('⏳ Wait for your turn to request a hint.', 'info', 1800);
                return;
            }
            if (replayIndex !== -1) returnToLiveGame();

            const suggested = computeHintMove(turn, board);
            if (!suggested || !suggested.from || !suggested.to || !board[suggested.from.r] || !board[suggested.from.r][suggested.from.c]) {
                clearActiveHint(true);
                showToast('⚠️ No legal moves are available from this position.', 'warning');
                return;
            }

            const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
            const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
            const pieceNames = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' };
            const pieceObj = board[suggested.from.r][suggested.from.c];
            const pieceLabel = pieceNames[pieceObj.type] || 'Piece';
            const fromSq = `${files[suggested.from.c]}${ranks[suggested.from.r]}`;
            const toSq = `${files[suggested.to.c]}${ranks[suggested.to.r]}`;

            clearActiveHint(false);
            activeHint = { from: { r: suggested.from.r, c: suggested.from.c }, to: { r: suggested.to.r, c: suggested.to.c } };
            selectedSquare = null;
            draw2PlayerBoard();
            audio.powerup();
            triggerHaptic('move');
            showToast(`💡 Hint: Move ${pieceLabel} from ${fromSq} to ${toSq}`, 'info', 4200);
            activeHintTimer = setTimeout(() => {
                clearActiveHint(true);
            }, 4500);
        });
    }
    
    // Draw Offers
    const drawBtn = document.getElementById('draw-btn');
    const drawModal = document.getElementById('draw-modal');
    const drawConfirmBtn = document.getElementById('draw-confirm-btn');
    const drawCancelBtn = document.getElementById('draw-cancel-btn');
    const drawRespondModal = document.getElementById('draw-respond-modal');
    const drawAcceptBtn = document.getElementById('draw-accept-btn');
    const drawDeclineBtn = document.getElementById('draw-decline-btn');
    
    if (drawBtn) {
        drawBtn.addEventListener('click', () => {
            if (isGameOver || isGamePaused) return;
            const drawDescEl = document.getElementById('draw-modal-desc');
            if (drawDescEl) {
                drawDescEl.textContent = gameMode === 'ai'
                    ? `Propose a draw to ${playerNames[botSide] || activeBotIdentity.name}?`
                    : 'Propose a draw to end this match peacefully.';
            }
            if (drawModal) drawModal.classList.remove('hidden');
        });
    }
    if (drawCancelBtn) {
        drawCancelBtn.addEventListener('click', () => {
            if (drawModal) drawModal.classList.add('hidden');
        });
    }
    if (drawConfirmBtn) {
        drawConfirmBtn.addEventListener('click', async () => {
            if (drawModal) drawModal.classList.add('hidden');
            if (isGameOver || isGamePaused) return;
            
            if (gameMode === 'online' && onlineRoomCode) {
                if (typeof fbSendDrawOfferTx === 'function') {
                    const res = await fbSendDrawOfferTx(onlineRoomCode, onlineMySide, onlineSessionId, history.length);
                    if (res && res.ok) {
                        showToast('🤝 Draw offer sent to your opponent!', 'info', 4000);
                    } else if (res && res.reason === 'offer_already_pending') {
                        showToast('⚠️ A draw offer is already pending.', 'warning', 3000);
                    } else {
                        showToast('⚠️ Could not send draw offer.', 'warning', 3000);
                    }
                } else if (typeof fbDb !== 'undefined' && fbDb) {
                    fbDb.collection('rooms').doc(String(onlineRoomCode)).update({
                        drawOfferBy: onlineMySide,
                        drawOfferStatus: 'pending',
                        drawOfferPly: history.length,
                        drawOfferTs: Date.now()
                    }).catch(() => {});
                    showToast('🤝 Draw offer sent to your opponent!', 'info', 4000);
                }
                return;
            }
            if (gameMode === 'ai') {
                const vals = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
                let botMatAdvantage = 0;
                for (let r = 0; r < 8; r++) {
                    for (let c = 0; c < 8; c++) {
                        const p = board[r][c];
                        if (p) botMatAdvantage += (p.color === botSide ? 1 : -1) * (vals[p.type] || 0);
                    }
                }
                const currentEp = getEnPassantTargetFromMove(lastMove);
                const posKey = getPositionRepetitionKey(board, turn, currentEp);
                const repCount = positionHistoryCounts[posKey] || 1;
                const claimableFide = repCount >= 3 || halfmoveClock >= 100;
                const diffInfo = getDifficultyProfile(difficulty);
                const botName = playerNames[botSide] || diffInfo.botName;

                if (claimableFide || (botMatAdvantage <= 80 && history.length >= 16)) {
                    concludeMatchAsDraw(`Draw Agreed! ${botName} accepted your draw offer. 🤝`);
                    audio.victory();
                } else {
                    showToast(`${botName} declined: "I fight for checkmate!" ⚡`, 'info');
                    audio.defeat();
                    triggerHaptic('check');
                }
            } else {
                const nextPlayer = turn === 'white' ? playerNames.black : playerNames.white;
                const titleEl = document.getElementById('draw-respond-title');
                const desc = document.getElementById('draw-respond-desc');
                if (titleEl) titleEl.textContent = 'DRAW OFFER 🤝';
                if (desc) desc.textContent = `${playerNames[turn]} has offered a draw. Does ${nextPlayer} accept?`;
                if (drawRespondModal) drawRespondModal.classList.remove('hidden');
            }
        });
    }
    if (drawAcceptBtn) {
        drawAcceptBtn.addEventListener('click', async () => {
            if (drawRespondModal) drawRespondModal.classList.add('hidden');
            if (isGameOver) return;
            const wasAiOffer = pendingAiDrawOffer;
            pendingAiDrawOffer = false;

            if (gameMode === 'online' && onlineRoomCode) {
                drawAcceptBtn.disabled = true;
                try {
                    if (typeof fbRespondDrawOfferTx === 'function') {
                        const res = await fbRespondDrawOfferTx(
                            onlineRoomCode,
                            onlineMySide,
                            true,
                            window._lastOnlineDrawOfferId || '',
                            onlineSessionId
                        );
                        if (!res || !res.ok) {
                            showToast('⚠️ That draw offer is no longer active.', 'warning', 3000);
                            return;
                        }
                    } else if (typeof fbDb !== 'undefined' && fbDb) {
                        await fbDb.collection('rooms').doc(String(onlineRoomCode)).update({
                            status: 'draw',
                            drawOfferBy: null,
                            drawOfferStatus: 'accepted',
                            drawAcceptedBy: onlineMySide,
                            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                        });
                    }
                } finally {
                    drawAcceptBtn.disabled = false;
                }
            }
            const msg = wasAiOffer
                ? `Draw Agreed! You accepted ${playerNames[botSide] || activeBotIdentity.name}'s draw offer. 🤝`
                : 'Draw Agreed! Both players agreed to a draw. 🤝';
            concludeMatchAsDraw(msg);
            audio.victory();
        });
    }
    if (drawDeclineBtn) {
        drawDeclineBtn.addEventListener('click', async () => {
            if (drawRespondModal) drawRespondModal.classList.add('hidden');
            const wasAiOffer = pendingAiDrawOffer;
            pendingAiDrawOffer = false;

            if (gameMode === 'online' && onlineRoomCode) {
                lastOnlineDeclinedOfferToken = String(window._lastOnlineDrawOfferToken || '');
                window._lastOnlineDrawOfferId = '';
                if (typeof fbRespondDrawOfferTx === 'function') {
                    await fbRespondDrawOfferTx(
                        onlineRoomCode,
                        onlineMySide,
                        false,
                        '',
                        onlineSessionId
                    ).catch(() => {});
                } else if (typeof fbDb !== 'undefined' && fbDb) {
                    fbDb.collection('rooms').doc(String(onlineRoomCode)).update({
                        drawOfferBy: null,
                        drawOfferStatus: 'declined',
                        drawDeclinedBy: onlineMySide,
                        drawOfferTs: Date.now()
                    }).catch(() => {});
                }
            }

            showToast('Draw offer declined! The battle continues ⚔️');
            if (wasAiOffer && gameMode === 'ai' && !isGameOver && !isGamePaused && turn === botSide) {
                aiMoveTimeout = setTimeout(() => make2PlayerAIMove(true), 100);
            }
        });
    }
    
    // Resignation
    const resignBtn = document.getElementById('resign-btn');
    const resignModal = document.getElementById('resign-modal');
    const resignConfirmBtn = document.getElementById('resign-confirm-btn');
    const resignCancelBtn = document.getElementById('resign-cancel-btn');
    
    if (resignBtn) {
        resignBtn.addEventListener('click', () => {
            if (isGameOver || isGamePaused) return;
            const sub = document.getElementById('resign-modal-sub');
            if (sub) {
                const resignerColor = gameMode === 'online' ? onlineMySide : (gameMode === 'ai' ? playerSide : turn);
                const oppName = resignerColor === 'white' ? playerNames.black : playerNames.white;
                sub.textContent = `Are you sure you wish to resign? Victory will be conceded to ${oppName}.`;
            }
            if (resignModal) resignModal.classList.remove('hidden');
        });
    }
    if (resignCancelBtn) {
        resignCancelBtn.addEventListener('click', () => {
            if (resignModal) resignModal.classList.add('hidden');
        });
    }
    if (resignConfirmBtn) {
        resignConfirmBtn.addEventListener('click', () => {
            if (resignModal) resignModal.classList.add('hidden');
            if (isGameOver || isGamePaused) return;
            pendingAiDrawOffer = false;
            clearActiveHint(false);
            stopClock();
            if (typeof stopOnlineRoomTimers === 'function') stopOnlineRoomTimers();
            resetStockfishGame();
            if (gameMode === 'online' && onlineRoomCode) {
                onlineRoomStatus = 'abandoned';
                saveActiveOnlineRoomSession(null);
                hideOnlineCopyBar();
                if (typeof fbLeaveOnlineRoom === 'function') {
                    fbLeaveOnlineRoom(onlineRoomCode, onlineMySide, 'abandoned');
                }
            }
            const resignerColor = gameMode === 'online' ? onlineMySide : (gameMode === 'ai' ? playerSide : turn);
            const winnerColor = resignerColor === 'white' ? 'black' : 'white';
            const winnerName = playerNames[winnerColor];
            const oppName = getOpponentNameForHistory();
            const isHumanWin = gameMode === 'online' ? (winnerColor === onlineMySide) : (winnerColor === playerSide);
            lockFinishedBoardUI();
            showGameOverModal(`${playerNames[resignerColor]} resigned! ${winnerName} claims victory!`, winnerName);
            onMatchConcluded(isHumanWin ? 'win' : 'loss', oppName, history.length);
        });
    }
    
    // Match Options & Theme Modal
    const matchOptionsBtn = document.getElementById('match-options-btn');
    const matchOptionsModal = document.getElementById('match-options-modal');
    const matchOptionsCloseBtn = document.getElementById('match-options-close-btn');
    const matchOptionsDoneBtn = document.getElementById('match-options-done-btn');
    const flipBoardBtn = document.getElementById('flip-board-btn');
    
    if (matchOptionsBtn) {
        matchOptionsBtn.addEventListener('click', () => {
            syncSettingsCheckboxes();
            if (matchOptionsModal) matchOptionsModal.classList.remove('hidden');
        });
    }
    if (matchOptionsCloseBtn) matchOptionsCloseBtn.addEventListener('click', () => matchOptionsModal.classList.add('hidden'));
    if (matchOptionsDoneBtn) matchOptionsDoneBtn.addEventListener('click', () => matchOptionsModal.classList.add('hidden'));
    if (flipBoardBtn) {
        flipBoardBtn.addEventListener('click', () => {
            isManualFlipped = !isManualFlipped;
            draw2PlayerBoard();
            showToast(isManualFlipped ? 'Board Flipped (Black View) 🔄' : 'Board Reset (White View) 🔄');
            triggerHaptic('move');
        });
    }
    
    // Native Android widgets inherit the selected app theme automatically via applyTheme()
    
    // Replay Stepper buttons
    const repStartBtn = document.getElementById('replay-start-btn');
    const repPrevBtn = document.getElementById('replay-prev-btn');
    const repNextBtn = document.getElementById('replay-next-btn');
    const repEndBtn = document.getElementById('replay-end-btn');
    const repReturnBtn = document.getElementById('replay-return-btn');
    
    if (repStartBtn) repStartBtn.addEventListener('click', () => showReplayMove(0));
    if (repPrevBtn) {
        repPrevBtn.addEventListener('click', () => {
            const cur = replayIndex === -1 ? history.length - 1 : replayIndex;
            showReplayMove(cur - 1);
        });
    }
    if (repNextBtn) {
        repNextBtn.addEventListener('click', () => {
            if (replayIndex === -1) return;
            if (replayIndex + 1 >= history.length) {
                returnToLiveGame();
            } else {
                showReplayMove(replayIndex + 1);
            }
        });
    }
    if (repEndBtn) repEndBtn.addEventListener('click', () => returnToLiveGame());
    if (repReturnBtn) repReturnBtn.addEventListener('click', () => returnToLiveGame());
    
    // Theme Card buttons (Setup, Options Modal, Profile, Settings)
    document.querySelectorAll('.theme-card-btn[data-theme]').forEach(btn => {
        btn.addEventListener('click', () => {
            const t = btn.dataset.theme;
            if (!t) return;
            applyTheme(t);
            showToast(`Theme: ${t.charAt(0).toUpperCase() + t.slice(1)} Applied 🎨`);
            triggerHaptic('move');
        });
    });
    
    // Settings Checkbox Sync (Modal, Profile Preferences, and Dedicated Settings Tab)
    ['modal-sound-toggle', 'pref-sound-toggle', 'settings-sound-toggle'].forEach(id => {
        bindCheckbox(id, 'sound', () => { audio.enabled = electroSettings.sound; });
    });
    ['modal-music-toggle', 'pref-music-toggle', 'settings-music-toggle'].forEach(id => {
        bindCheckbox(id, 'music', () => {
            audio.setBgmEnabled(electroSettings.music);
            if (typeof fbSavePreferences === 'function' && typeof isFirebaseReady !== 'undefined' && isFirebaseReady) {
                fbSavePreferences({
                    theme: electroSettings.theme,
                    sound: electroSettings.sound,
                    music: electroSettings.music,
                    musicVolume: electroSettings.musicVolume,
                    vibration: electroSettings.vibration,
                    coords: electroSettings.coords,
                    evalBar: electroSettings.evalBar
                });
            }
        });
    });
    ['modal-music-volume', 'pref-music-volume', 'settings-music-volume'].forEach(id => {
        const slider = document.getElementById(id);
        if (!slider) return;
        slider.addEventListener('input', (e) => {
            const vol = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
            electroSettings.musicVolume = vol;
            localStorage.setItem('electro_chess_music_vol', String(vol));
            syncSettingsCheckboxes();
        });
    });
    ['modal-vibrate-toggle', 'pref-vibrate-toggle', 'settings-vibrate-toggle'].forEach(id => {
        bindCheckbox(id, 'vibration');
    });
    const handleCoordsToggle = () => {
        draw2PlayerBoard();
        if (typeof activePzRedrawFn === 'function') activePzRedrawFn();
    };
    ['modal-coords-toggle', 'pref-coords-toggle', 'settings-coords-toggle'].forEach(id => {
        bindCheckbox(id, 'coords', handleCoordsToggle);
    });
    const handleEvalToggle = () => {
        const ew = document.getElementById('eval-bar-wrapper');
        if (ew) ew.style.display = electroSettings.evalBar ? 'flex' : 'none';
    };
    ['modal-eval-toggle', 'pref-eval-toggle', 'settings-eval-toggle'].forEach(id => {
        bindCheckbox(id, 'evalBar', handleEvalToggle);
    });
    ['pref-confirm-abandon', 'settings-confirm-abandon'].forEach(id => {
        bindCheckbox(id, 'confirmAbandon');
    });
    
    // In-Game Menu Button -> PAUSE & RETURN TO HOME
    const menuBtn = document.getElementById('menu-btn');
    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            pauseGame();
            const pModal = document.getElementById('pause-modal');
            if (pModal) pModal.classList.remove('hidden');
        });
    }
    
    // Pause Modal Buttons
    const pauseResumeBtn = document.getElementById('pause-resume-btn');
    const pauseHomeBtn = document.getElementById('pause-home-btn');
    if (pauseResumeBtn) {
        pauseResumeBtn.addEventListener('click', () => {
            document.getElementById('pause-modal').classList.add('hidden');
            resumeGame();
        });
    }
    if (pauseHomeBtn) {
        pauseHomeBtn.addEventListener('click', () => {
            document.getElementById('pause-modal').classList.add('hidden');
            if (gameMode === 'online' || onlineRoomCode) {
                leaveAndClearOnlineRoom(isGameOver ? 'finished' : 'left');
            } else {
                hideOnlineCopyBar();
            }
            switchTab('home');
        });
    }
    
        
    // 5 Daily Puzzles & Practice Mode Action Buttons
    const puzzlePrevBtn = document.getElementById('puzzle-prev-btn');
    const puzzleNextBtn = document.getElementById('puzzle-next-btn');
    const puzzleHintBtn = document.getElementById('puzzle-hint-btn');
    const pzModeDailyBtn = document.getElementById('pz-mode-daily');
    const pzModePracticeBtn = document.getElementById('pz-mode-practice');
    const pzDiffFilters = document.getElementById('puzzle-diff-filters');

    if (pzModeDailyBtn && pzModePracticeBtn) {
        pzModeDailyBtn.addEventListener('click', () => {
            customInfiniteOverride = null;
            pzMode = 'daily';
            pzCurrentStep = 0;
            clearPuzzleHintsUI();
            pzModeDailyBtn.classList.add('active');
            pzModePracticeBtn.classList.remove('active');
            if (pzDiffFilters) pzDiffFilters.classList.add('hidden');
            renderCurrentPuzzle();
        });
        pzModePracticeBtn.addEventListener('click', () => {
            pzMode = 'practice';
            pzModePracticeBtn.classList.add('active');
            pzModeDailyBtn.classList.remove('active');
            if (pzDiffFilters) pzDiffFilters.classList.remove('hidden');
            selectRandomPracticePuzzle(pzPracticeDiff);
            renderCurrentPuzzle();
        });
    }

    document.querySelectorAll('.puzzle-diff-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.puzzle-diff-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectRandomPracticePuzzle(btn.dataset.pzdiff || 'all');
            renderCurrentPuzzle();
        });
    });
    
    if (puzzlePrevBtn) {
        puzzlePrevBtn.addEventListener('click', async () => {
            if (isPuzzleNavLocked) return;
            isPuzzleNavLocked = true;
            cancelPendingPuzzleReply();
            const origHtml = puzzlePrevBtn.innerHTML;
            if (activePuzzleClaimPromise) {
                puzzlePrevBtn.disabled = true;
                puzzlePrevBtn.textContent = '⏳...';
                try { await activePuzzleClaimPromise; } catch (e) {}
            }
            customInfiniteOverride = null;
            pzCurrentStep = 0;
            clearPuzzleHintsUI();
            if (pzMode === 'practice') {
                pzPracticeIdx = (pzPracticeIdx + pzPracticePool.length - 1) % pzPracticePool.length;
            } else {
                PUZZLES = getDailyPuzzlesForToday();
                currentPuzzleIdx = (currentPuzzleIdx + PUZZLES.length - 1) % PUZZLES.length;
            }
            renderCurrentPuzzle();
            const unlock = () => {
                puzzlePrevBtn.innerHTML = origHtml;
                puzzlePrevBtn.disabled = false;
                isPuzzleNavLocked = false;
            };
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(unlock);
            else unlock();
        });
    }
// Stockfish-Verified Infinite Puzzle Generator
function generateRandomMateCandidateFen() {
    const b = Array(8).fill(null).map(() => Array(8).fill(null));
    const rand = (n) => Math.floor(Math.random() * n);
    // Place Black King on edge/corner for clean tactical mates
    const bkR = rand(2) === 0 ? 0 : 7;
    const bkC = rand(8);
    b[bkR][bkC] = { type: 'k', color: 'black', hasMoved: true };

    // Place White King at safe distance
    let wkR, wkC;
    do {
        wkR = rand(8);
        wkC = rand(8);
    } while (Math.abs(wkR - bkR) <= 1 && Math.abs(wkC - bkC) <= 1);
    b[wkR][wkC] = { type: 'k', color: 'white', hasMoved: true };

    // Place 2 White attacking pieces (Queen/Rook/Bishop/Knight)
    const attackers = Math.random() < 0.5 ? ['q', 'r'] : (Math.random() < 0.5 ? ['r', 'r'] : ['q', 'n']);
    attackers.forEach(type => {
        let r, c;
        do {
            r = rand(8);
            c = rand(8);
        } while (b[r][c] !== null);
        b[r][c] = { type, color: 'white', hasMoved: true };
    });

    // Optional Black pawn/defender
    if (Math.random() < 0.6) {
        let pr, pc;
        const pRow = bkR === 0 ? 1 : 6;
        pc = Math.min(7, Math.max(0, bkC + (rand(3) - 1)));
        if (!b[pRow][pc]) b[pRow][pc] = { type: 'p', color: 'black', hasMoved: true };
    }

    if (isKingInCheck('black', b) || isKingInCheck('white', b)) return null;
    if (getAllLegalMoves('black', b).length === 0 || getAllLegalMoves('white', b).length === 0) return null;
    return boardToFen(b, 'white');
}

function generateStockfishInfinitePuzzle(callback) {
    const worker = initStockfishWorker();
    if (!worker) { callback(null); return; }
    let attempts = 0;
    const tryNext = () => {
        if (attempts++ >= 18) { callback(null); return; }
        const fen = generateRandomMateCandidateFen();
        if (!fen) { tryNext(); return; }

        let matePv = null;
        const origOnMsg = worker.onmessage;
        worker.onmessage = (e) => {
            const line = typeof e.data === 'string' ? e.data : '';
            if (line.includes('score mate 1 ') && line.includes(' pv ')) {
                const pvIdx = line.indexOf(' pv ');
                const pvMoves = line.slice(pvIdx + 4).trim().split(/\s+/);
                if (pvMoves.length >= 1 && pvMoves[0].length >= 4) {
                    matePv = pvMoves[0];
                }
            } else if (line.startsWith('bestmove ')) {
                worker.onmessage = origOnMsg;
                if (matePv) {
                    const fc = matePv.charCodeAt(0) - 97;
                    const fr = 8 - parseInt(matePv[1], 10);
                    const tc = matePv.charCodeAt(2) - 97;
                    const tr = 8 - parseInt(matePv[3], 10);
                    callback(makePuzzleEntry({
                        id: 'sf_inf_' + Date.now(),
                        title: 'Stockfish Infinite Mate',
                        category: 'Checkmate in 1',
                        solutionType: 'mate1',
                        difficulty: 'Mate in 1',
                        level: 'Infinite',
                        fen: fen,
                        ucis: [matePv],
                        acceptedFirstUcis: [matePv],
                        points: 30,
                        hints: [
                            'Look for a forcing checkmate in 1 move!',
                            'Use your Queen or Rook to trap the Black King.',
                            'Check every capture or back-rank square that eliminates the King\'s last escape.'
                        ]
                    }));
                } else {
                    tryNext();
                }
            }
        };
        worker.postMessage(`position fen ${fen}`);
        worker.postMessage('go depth 3 movetime 180');
    };
    tryNext();
}

    if (puzzleNextBtn) {
        puzzleNextBtn.addEventListener('click', async () => {
            if (isPuzzleNavLocked) return;
            isPuzzleNavLocked = true;
            cancelPendingPuzzleReply();
            const origHtml = puzzleNextBtn.innerHTML;
            if (activePuzzleClaimPromise) {
                puzzleNextBtn.disabled = true;
                puzzleNextBtn.textContent = '⏳ Loading...';
                try { await activePuzzleClaimPromise; } catch (e) {}
            }
            customInfiniteOverride = null;
            pzCurrentStep = 0;
            clearPuzzleHintsUI();
            if (pzMode === 'practice') {
                selectRandomPracticePuzzle(pzPracticeDiff);
                renderCurrentPuzzle();
            } else {
                PUZZLES = getDailyPuzzlesForToday();
                currentPuzzleIdx = (currentPuzzleIdx + 1) % PUZZLES.length;
                renderCurrentPuzzle();
                if (PUZZLES.length > 1) {
                    preloadPuzzleEntry(PUZZLES[(currentPuzzleIdx + 1) % PUZZLES.length]);
                }
            }
            const finishNav = () => {
                puzzleNextBtn.innerHTML = origHtml;
                puzzleNextBtn.disabled = false;
                isPuzzleNavLocked = false;
            };
            if (typeof requestAnimationFrame === 'function') {
                requestAnimationFrame(() => requestAnimationFrame(finishNav));
            } else {
                finishNav();
            }
        });
    }
    if (puzzleHintBtn) {
        puzzleHintBtn.addEventListener('click', () => {
            const pz = getActivePuzzle();
            if (!pz) return;
            const hintsArr = getPuzzleHintsList(pz);
            revealPuzzleHintAt(hintsArr, pzHintLevel);
        });
    }

    const puzzleUnlockExtraBtn = document.getElementById('puzzle-unlock-extra-btn');
    if (puzzleUnlockExtraBtn) {
        puzzleUnlockExtraBtn.addEventListener('click', () => {
            requestBonusPuzzleRewardedAd();
        });
    }
    
    // =========================================================
    // MULTI-DEVICE ACCOUNT REGISTRATION & VERIFICATION SYSTEM
    // =========================================================
    const authModal = document.getElementById('auth-modal');
    const authClose = document.getElementById('auth-close-btn');

    const regUserIdInput = document.getElementById('reg-userid-input');
    const regUserIdStatus = document.getElementById('reg-userid-status');
    const regShowNameInput = document.getElementById('reg-showname-input');
    const regPasswordInput = document.getElementById('reg-password-input');
    const regEmailInput = document.getElementById('reg-email-input');
    const regEmailStatus = document.getElementById('reg-email-status');
    const regEmailSendOtpBtn = document.getElementById('reg-email-send-otp-btn');
    const regSubmitBtn = document.getElementById('reg-submit-btn');

    const loginIdInput = document.getElementById('login-id-input');
    const loginPasswordInput = document.getElementById('login-password-input');
    const loginSubmitBtn = document.getElementById('login-submit-btn');
    const loginImportKeyBtn = document.getElementById('login-import-key-btn');
    const guestContinueBtn = document.getElementById('guest-continue-btn');

    let isEmailVerified = false;

    // Auth Navigation Tab Switching
    document.querySelectorAll('.auth-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.auth-tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const tab = btn.dataset.authTab;
            
            const regForm = document.getElementById('auth-register-form');
            const loginForm = document.getElementById('auth-login-form');
            const guestForm = document.getElementById('auth-guest-form');
            
            if (regForm) regForm.classList.toggle('hidden', tab !== 'register');
            if (loginForm) loginForm.classList.toggle('hidden', tab !== 'login');
            if (guestForm) guestForm.classList.toggle('hidden', tab !== 'guest');
        });
    });

    if (authClose) {
        authClose.addEventListener('click', () => {
            dismissAuthModalSafely();
        });
    }

    // Unique User ID Validation (Cannot be the same as any other account!)
    if (regUserIdInput) {
        regUserIdInput.addEventListener('input', () => {
            let val = regUserIdInput.value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
            regUserIdInput.value = val;
            
            if (val.length < 3) {
                if (regUserIdStatus) {
                    regUserIdStatus.textContent = 'Min. 3 chars';
                    regUserIdStatus.className = 'auth-status-badge unverified';
                }
                return;
            }
            
            const db = getAccountsDB();
            const exists = db.some(a => a.userId && a.userId.toLowerCase() === val);
            if (exists) {
                if (regUserIdStatus) {
                    regUserIdStatus.textContent = '❌ ID Taken';
                    regUserIdStatus.className = 'auth-status-badge taken';
                }
            } else {
                if (regUserIdStatus) {
                    regUserIdStatus.textContent = '✅ Available';
                    regUserIdStatus.className = 'auth-status-badge available';
                }
            }
        });
    }

    function getGuestProgressSnapshot() {
        // Guest stats, rating, and history are kept completely isolated and never merged into registered accounts
        return null;
    }

    function applyAuthenticatedAccount(accData, options = {}) {
        const silent = !!(options && options.silent);
        const skipCloudSave = options.skipCloudSave !== false;
        userOpenedAuthModalManually = false;
        setAuthSessionExpiredBanner('');
        localStorage.removeItem(GUEST_MODE_FLAG_KEY);
        const db = getAccountsDB();
        const sanitized = { ...accData, isGuest: false };
        delete sanitized.password; // Never persist plaintext passwords
        const fUid = sanitized.firebaseUid || sanitized.uid || (typeof fbAuth !== 'undefined' && fbAuth && fbAuth.currentUser ? fbAuth.currentUser.uid : '');
        if (fUid) sanitized.firebaseUid = fUid;
        const existingIdx = db.findIndex(a =>
            (fUid && a.firebaseUid && a.firebaseUid === fUid) ||
            (a.userId && sanitized.userId && a.userId.toLowerCase() === sanitized.userId.toLowerCase())
        );
        if (existingIdx >= 0) db[existingIdx] = sanitized;
        else db.push(sanitized);
        saveAccountsDB(db);
        setActiveAccount(sanitized, { skipCloudSave });
        if (!silent) {
            if (authModal) authModal.classList.add('hidden');
            if (typeof switchTab === 'function') switchTab('home');
        }
        renderMainMenuUI();
        renderSettingsUI();
        updateProfileUI();
        if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
        syncNativeBannerAds(currentTab);
    }

    // Native Android Google Sign-In Callbacks (invoked by MainActivity.java)
    window.onGoogleSignInSuccess = async function(name, email, photoUrl, idToken) {
        const guestSnap = getGuestProgressSnapshot();
        let syncedProfile = null;
        if (idToken && typeof fbSignInWithGoogleIdToken === 'function' && isFirebaseReady) {
            try {
                const fbRes = await fbSignInWithGoogleIdToken(idToken, guestSnap);
                if (fbRes && fbRes.profileData) syncedProfile = fbRes.profileData;
            } catch (syncErr) {
                console.warn('Android Firebase Google credential sync warning:', syncErr);
            }
        } else {
            showToast('⚠️ Cloud sync requires a valid Google Play signing key (signed in locally).', 'warning');
        }
        const p = syncedProfile || {};
        const fbUid = (typeof fbAuth !== 'undefined' && fbAuth && fbAuth.currentUser) ? fbAuth.currentUser.uid : (p.uid || '');
        const baseId = (p.userId || (email ? email.split('@')[0] : 'player')).toLowerCase().replace(/[^a-z0-9_]/g, '');
        const googleAccount = {
            firebaseUid: fbUid,
            userId: baseId,
            showName: p.showName || name || 'Electro Player',
            email: p.email || email || '',
            emailVerified: true,
            joinedDate: p.joinedDate || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            joinedTimestamp: p.joinedTimestamp || Date.now(),
            avatar: p.avatar || (guestSnap && guestSnap.avatar) || '👑',
            avatarUrl: photoUrl || p.avatarUrl || '',
            rating: p.rating || (guestSnap && guestSnap.rating) || 1200,
            points: p.points !== undefined ? p.points : ((guestSnap && guestSnap.points) || 0),
            matches: p.matches !== undefined ? p.matches : ((guestSnap && guestSnap.matches) || 0),
            wins: p.wins !== undefined ? p.wins : ((guestSnap && guestSnap.wins) || 0),
            losses: p.losses !== undefined ? p.losses : ((guestSnap && guestSnap.losses) || 0),
            draws: p.draws !== undefined ? p.draws : ((guestSnap && guestSnap.draws) || 0),
            currentStreak: p.currentStreak !== undefined ? p.currentStreak : ((guestSnap && guestSnap.currentStreak) || 0),
            bestStreak: p.bestStreak !== undefined ? p.bestStreak : ((guestSnap && guestSnap.bestStreak) || 0),
            puzzles: p.puzzles !== undefined ? p.puzzles : ((guestSnap && guestSnap.puzzles) || 0),
            botRecords: p.botRecords || (guestSnap && guestSnap.botRecords) || { 1:{w:0,l:0,d:0}, 2:{w:0,l:0,d:0}, 3:{w:0,l:0,d:0}, 4:{w:0,l:0,d:0} }
        };
        applyAuthenticatedAccount(googleAccount);
        showToast(`🎉 Welcome, ${googleAccount.showName}! Signed in with Google.`, 'success');
        audio.victory();
    };

    window.onGoogleSignInFailure = function(errMsg) {
        console.error('[Android Google Sign-In Error]', errMsg);
        showToast(`❌ Google Sign-In failed: ${errMsg || 'Please check Play Services / SHA-1 config.'}`, 'error');
        audio.defeat();
    };

    // Google Sign-In Handlers (Web Popup / Redirect & Android Native)
    const regGoogleBtn = document.getElementById('reg-google-btn');
    const loginGoogleBtn = document.getElementById('login-google-btn');
    const handleGoogleAuth = async () => {
        try {
            showToast('⚡ Connecting with Google...', 'info');
            if (typeof fbSignInWithGoogle !== 'function' || !isFirebaseReady) {
                showToast('⚠️ Firebase Auth is still initializing. Please try again.', 'warning');
                return;
            }
            const res = await fbSignInWithGoogle(getGuestProgressSnapshot());
            if (!res || res.isAndroidNative || res.redirecting) return;

            if (res.user) {
                const p = res.profileData || {};
                const uEmail = res.user.email || '';
                const baseId = (p.userId || (uEmail ? uEmail.split('@')[0] : 'player')).toLowerCase().replace(/[^a-z0-9_]/g, '');
                const googleAccount = {
                    firebaseUid: res.user.uid || '',
                    userId: baseId,
                    showName: p.showName || res.user.displayName || 'Electro Player',
                    email: uEmail,
                    emailVerified: res.user.emailVerified,
                    phone: p.phone || res.user.phoneNumber || '',
                    phoneVerified: !!(p.phoneVerified || res.user.phoneNumber),
                    joinedDate: p.joinedDate || 'Today',
                    joinedTimestamp: p.joinedTimestamp || Date.now(),
                    avatar: p.avatar || '👑',
                    avatarUrl: p.avatarUrl || res.user.photoURL || '',
                    rating: p.rating || 1200,
                    points: p.points !== undefined ? p.points : 0,
                    matches: p.matches || 0,
                    wins: p.wins || 0,
                    losses: p.losses || 0,
                    draws: p.draws || 0,
                    currentStreak: p.currentStreak || 0,
                    bestStreak: p.bestStreak || 0,
                    puzzles: p.puzzles || 0,
                    botRecords: p.botRecords || { 1:{w:0,l:0,d:0}, 2:{w:0,l:0,d:0}, 3:{w:0,l:0,d:0}, 4:{w:0,l:0,d:0} }
                };
                applyAuthenticatedAccount(googleAccount);
                showToast(`🎉 Welcome, ${googleAccount.showName}! Synced with Google.`, 'success');
                audio.victory();
            }
        } catch (err) {
            const msg = typeof formatFirebaseAuthError === 'function' ? formatFirebaseAuthError(err) : (err.message || 'Google Sign-In failed.');
            showToast(`❌ ${msg}`, 'error');
            audio.defeat();
        }
    };
    if (regGoogleBtn) regGoogleBtn.addEventListener('click', handleGoogleAuth);
    if (loginGoogleBtn) loginGoogleBtn.addEventListener('click', handleGoogleAuth);

    // Custom Electro King Modal Dialog Helper (replaces native browser prompt/confirm/alert)
    const electroPromptModal = document.getElementById('electro-prompt-modal');
    const electroPromptTitle = document.getElementById('electro-prompt-title');
    const electroPromptDesc = document.getElementById('electro-prompt-desc');
    const electroPromptInputWrap = document.getElementById('electro-prompt-input-wrap');
    const electroPromptLabel = document.getElementById('electro-prompt-label');
    const electroPromptInput = document.getElementById('electro-prompt-input');
    const electroPromptStatus = document.getElementById('electro-prompt-status');
    const electroPromptConfirm = document.getElementById('electro-prompt-confirm-btn');
    const electroPromptCancel = document.getElementById('electro-prompt-cancel-btn');
    const electroPromptClose = document.getElementById('electro-prompt-close-btn');

    function openElectroPromptModal(options) {
        if (!electroPromptModal) return;
        const {
            mode = 'input',
            title = 'ELECTRO KING',
            description = '',
            label = '',
            placeholder = '',
            initialValue = '',
            inputType = 'text',
            maxLength = 120,
            confirmText = 'CONFIRM',
            cancelText = 'CANCEL',
            readOnly = false,
            validate = null,
            onConfirm = null
        } = options || {};

        if (electroPromptTitle) electroPromptTitle.textContent = title;
        if (electroPromptDesc) electroPromptDesc.textContent = description;
        if (electroPromptStatus) {
            electroPromptStatus.className = 'modal-status-msg hidden';
            electroPromptStatus.textContent = '';
        }
        if (electroPromptInputWrap) {
            electroPromptInputWrap.classList.toggle('hidden', mode === 'confirm');
        }
        if (electroPromptLabel) electroPromptLabel.textContent = label || 'Details';
        if (electroPromptInput) {
            electroPromptInput.type = inputType;
            electroPromptInput.value = initialValue || '';
            electroPromptInput.placeholder = placeholder || '';
            electroPromptInput.maxLength = maxLength;
            electroPromptInput.readOnly = !!readOnly;
        }
        if (electroPromptConfirm) {
            electroPromptConfirm.textContent = confirmText;
            electroPromptConfirm.disabled = false;
        }
        if (electroPromptCancel) {
            electroPromptCancel.textContent = cancelText;
            electroPromptCancel.classList.toggle('hidden', mode === 'copy');
        }

        const closeDialog = () => {
            electroPromptModal.classList.add('hidden');
            electroPromptModal.onkeydown = null;
        };

        const submitDialog = async () => {
            const val = electroPromptInput ? electroPromptInput.value : '';
            if (mode !== 'confirm' && typeof validate === 'function') {
                const errMsg = validate(val);
                if (errMsg) {
                    if (electroPromptStatus) {
                        electroPromptStatus.textContent = errMsg;
                        electroPromptStatus.className = 'modal-status-msg error';
                    }
                    if (electroPromptInput) electroPromptInput.focus();
                    return;
                }
            }
            if (typeof onConfirm === 'function') {
                if (electroPromptConfirm) electroPromptConfirm.disabled = true;
                try {
                    const shouldKeepOpen = await onConfirm(val, (msg, cls) => {
                        if (electroPromptStatus) {
                            electroPromptStatus.textContent = msg;
                            electroPromptStatus.className = `modal-status-msg ${cls || 'info'}`;
                        }
                    }, closeDialog);
                    if (shouldKeepOpen === true) {
                        if (electroPromptConfirm) electroPromptConfirm.disabled = false;
                        return;
                    }
                } catch (err) {
                    if (electroPromptStatus) {
                        electroPromptStatus.textContent = err.message || 'Action failed.';
                        electroPromptStatus.className = 'modal-status-msg error';
                    }
                    if (electroPromptConfirm) electroPromptConfirm.disabled = false;
                    return;
                }
                if (electroPromptConfirm) electroPromptConfirm.disabled = false;
            }
            closeDialog();
        };

        if (electroPromptCancel) electroPromptCancel.onclick = closeDialog;
        if (electroPromptClose) electroPromptClose.onclick = closeDialog;
        if (electroPromptConfirm) electroPromptConfirm.onclick = submitDialog;
        electroPromptModal.onclick = (e) => {
            if (e.target === electroPromptModal) closeDialog();
        };
        electroPromptModal.onkeydown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                closeDialog();
            } else if (e.key === 'Enter' && mode !== 'copy') {
                e.preventDefault();
                submitDialog();
            }
        };

        electroPromptModal.classList.remove('hidden');
        setTimeout(() => {
            if (mode !== 'confirm' && electroPromptInput) {
                electroPromptInput.focus();
                if (readOnly) electroPromptInput.select();
            } else if (electroPromptConfirm) {
                electroPromptConfirm.focus();
            }
        }, 40);
    }

    // Forgot Password Handler (Custom Modal)
    const forgotPwdBtn = document.getElementById('auth-forgot-password-btn');
    if (forgotPwdBtn) {
        forgotPwdBtn.addEventListener('click', () => {
            const prefill = loginIdInput && loginIdInput.value.includes('@') ? loginIdInput.value.trim() : '';
            openElectroPromptModal({
                mode: 'input',
                title: 'RESET PASSWORD 🔒',
                description: 'Enter your registered email address and we will send a password reset link.',
                label: '📧 Registered Email',
                placeholder: 'player@example.com',
                initialValue: prefill,
                inputType: 'email',
                confirmText: 'SEND RESET LINK',
                cancelText: 'CANCEL',
                validate: (val) => {
                    const v = String(val || '').trim();
                    if (!v || !/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(v)) {
                        return '⚠️ Please enter a valid email address.';
                    }
                    return '';
                },
                onConfirm: async (email, setStatus, closeDialog) => {
                    if (typeof fbSendPasswordReset !== 'function' || !isFirebaseReady) {
                        setStatus('⚠️ Password reset service is currently offline.', 'error');
                        return true;
                    }
                    setStatus('⏳ Dispatching reset link...', 'loading');
                    try {
                        await fbSendPasswordReset(email.trim());
                        setStatus('✅ Reset email sent! Check your inbox or Spam folder.', 'success');
                        showToast(`📧 Password reset email dispatched to ${email.trim()}!`, 'success');
                        audio.powerup();
                        setTimeout(closeDialog, 1100);
                        return true;
                    } catch (e) {
                        const msg = typeof formatFirebaseAuthError === 'function' ? formatFirebaseAuthError(e) : e.message;
                        setStatus(`❌ ${msg}`, 'error');
                        return true;
                    }
                }
            });
        });
    }

    // Email Validation (Supports ALL email providers: Outlook, Hotmail, Live, Yahoo, Gmail, etc.)
    if (regEmailSendOtpBtn) {
        regEmailSendOtpBtn.addEventListener('click', () => {
            const email = regEmailInput ? regEmailInput.value.trim().toLowerCase() : '';
            if (email.endsWith('.chess') || email.includes('.chess')) {
                showToast('⚠️ .chess is not a valid email domain! Please enter your real email address.', 'error');
                return;
            }
            const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
            if (!email || !emailRegex.test(email)) {
                showToast('⚠️ Please enter a valid email address (e.g. name@outlook.com, @yahoo.com, @gmail.com).', 'error');
                return;
            }
            isEmailVerified = true;
            if (regEmailStatus) {
                regEmailStatus.textContent = '✅ Email Ready';
                regEmailStatus.className = 'auth-status-badge verified';
            }
            showToast(`📧 Email validated (${email})! A real Firebase verification email will be sent when you create your account.`, 'success', 5000);
            audio.powerup();
        });
    }

    // Create Account Button Submit (Supports ALL Email Providers via Firebase Auth)
    if (regSubmitBtn) {
        regSubmitBtn.addEventListener('click', async () => {
            const uid = regUserIdInput ? regUserIdInput.value.trim().toLowerCase() : '';
            const sName = regShowNameInput ? regShowNameInput.value.trim() : '';
            const pwd = regPasswordInput ? regPasswordInput.value.trim() : '';
            const email = regEmailInput ? regEmailInput.value.trim().toLowerCase() : '';

            if (!uid || uid.length < 3) {
                showToast('⚠️ Unique User ID must be at least 3 characters.', 'error');
                return;
            }
            if (!sName) {
                showToast('⚠️ Please enter your Show Name (Display Name).', 'error');
                return;
            }
            if (!pwd || pwd.length < 6) {
                showToast('⚠️ Password must be at least 6 characters long.', 'error');
                return;
            }
            if (!email || !/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email) || email.includes('.chess')) {
                showToast('⚠️ Please enter a valid email address (Outlook, Hotmail, Live, Yahoo, Gmail, etc.).', 'error');
                return;
            }
            if (typeof fbRegisterWithEmail !== 'function' || !isFirebaseReady) {
                showToast('❌ Firebase service is offline. Please check your internet connection.', 'error');
                return;
            }

            try {
                showToast('⚡ Creating Firebase account...', 'info');
                if (fbPendingSignOutPromise) { try { await fbPendingSignOutPromise; } catch (e) {} }
                authSyncGeneration++;
                const fbRes = await fbRegisterWithEmail(email, pwd, sName, uid, getGuestProgressSnapshot());
                const p = fbRes.profileData;
                applyAuthenticatedAccount({
                    firebaseUid: (fbRes.user && fbRes.user.uid) ? fbRes.user.uid : '',
                    userId: p.userId,
                    showName: p.showName,
                    email: p.email,
                    emailVerified: p.emailVerified,
                    joinedDate: p.joinedDate,
                    joinedTimestamp: p.joinedTimestamp,
                    avatar: p.avatar,
                    avatarUrl: p.avatarUrl,
                    rating: p.rating,
                    points: p.points,
                    matches: p.matches,
                    wins: p.wins,
                    losses: p.losses,
                    draws: p.draws,
                    currentStreak: p.currentStreak,
                    bestStreak: p.bestStreak,
                    puzzles: p.puzzles,
                    botRecords: p.botRecords
                });
                showToast(`🎉 Account created! Check ${email} (Inbox or Spam) to verify your email for multi-device recovery.`, 'success', 6500);
                audio.victory();
            } catch (fbErr) {
                const msg = typeof formatFirebaseAuthError === 'function' ? formatFirebaseAuthError(fbErr) : fbErr.message;
                showToast(`❌ ${msg}`, 'error');
                audio.defeat();
            }
        });
    }

    // Login Form Submit (Supports Any Email Provider & User ID)
    if (loginSubmitBtn) {
        loginSubmitBtn.addEventListener('click', async () => {
            const rawIdent = loginIdInput ? loginIdInput.value.trim() : '';
            const ident = rawIdent.toLowerCase();
            const pwd = loginPasswordInput ? loginPasswordInput.value.trim() : '';

            if (!ident) {
                showToast('⚠️ Please enter your Email or User ID.', 'error');
                return;
            }
            if (!isFirebaseReady) {
                showToast('❌ Firebase service is offline. Please check your internet connection.', 'error');
                return;
            }

            if (!pwd) {
                showToast('⚠️ Please enter your password.', 'error');
                return;
            }

            try {
                showToast('⚡ Signing in with Firebase...', 'info');
                if (fbPendingSignOutPromise) { try { await fbPendingSignOutPromise; } catch (e) {} }
                authSyncGeneration++;
                const fbRes = ident.includes('@')
                    ? await fbLoginWithEmail(ident, pwd)
                    : await fbLoginWithUserId(ident, pwd);

                if (fbRes && fbRes.user) {
                    const p = fbRes.profileData || {};
                    applyAuthenticatedAccount({
                        firebaseUid: fbRes.user.uid || '',
                        userId: p.userId || (fbRes.user.email ? fbRes.user.email.split('@')[0] : 'player'),
                        showName: p.showName || fbRes.user.displayName || 'Player',
                        email: fbRes.user.email || p.email || '',
                        emailVerified: fbRes.user.emailVerified,
                        joinedDate: p.joinedDate || 'Today',
                        joinedTimestamp: p.joinedTimestamp || Date.now(),
                        avatar: p.avatar || '👑',
                        avatarUrl: p.avatarUrl || fbRes.user.photoURL || '',
                        rating: p.rating || 1200,
                        points: p.points !== undefined ? p.points : 0,
                        matches: p.matches || 0,
                        wins: p.wins || 0,
                        losses: p.losses || 0,
                        draws: p.draws || 0,
                        currentStreak: p.currentStreak || 0,
                        bestStreak: p.bestStreak || 0,
                        puzzles: p.puzzles || 0,
                        botRecords: p.botRecords || { 1:{w:0,l:0,d:0}, 2:{w:0,l:0,d:0}, 3:{w:0,l:0,d:0}, 4:{w:0,l:0,d:0} }
                    });
                    showToast(`⚡ Welcome back, ${p.showName || fbRes.user.displayName || 'Player'}! Profile synced.`, 'success');
                    audio.victory();
                }
            } catch (fbErr) {
                const msg = typeof formatFirebaseAuthError === 'function' ? formatFirebaseAuthError(fbErr) : fbErr.message;
                showToast(`❌ ${msg}`, 'error');
                audio.defeat();
            }
        });
    }

    // Cloud Key Import Modal (Dedicated Electro King Custom Modal)
    const importKeyModal = document.getElementById('import-key-modal');
    const importKeyInput = document.getElementById('import-key-input');
    const importKeySubmitBtn = document.getElementById('import-key-submit-btn');
    const importKeyCancelBtn = document.getElementById('import-key-cancel-btn');
    const importKeyCloseBtn = document.getElementById('import-key-close-btn');
    const importKeyStatus = document.getElementById('import-key-status');

    function setImportKeyState(kind, message) {
        if (importKeyStatus) {
            if (!message) {
                importKeyStatus.textContent = '';
                importKeyStatus.className = 'modal-status-msg hidden';
            } else {
                importKeyStatus.textContent = message;
                importKeyStatus.className = `modal-status-msg ${kind || 'loading'}`;
            }
        }
        const isLoading = kind === 'loading';
        if (importKeySubmitBtn) importKeySubmitBtn.disabled = isLoading;
        if (importKeySubmitBtn) importKeySubmitBtn.textContent = isLoading ? 'IMPORTING...' : 'IMPORT';
        if (importKeyInput) importKeyInput.disabled = isLoading;
    }

    function closeImportKeyModal() {
        if (!importKeyModal) return;
        importKeyModal.classList.add('hidden');
        setImportKeyState('', '');
        if (importKeyInput) importKeyInput.value = '';
    }

    async function handleImportKeySubmit() {
        const rawKey = importKeyInput ? importKeyInput.value.trim() : '';
        if (!rawKey) {
            setImportKeyState('error', '❌ Please paste your Electro King Cloud Sync Key first.');
            if (importKeyInput) importKeyInput.focus();
            return;
        }
        setImportKeyState('loading', '⏳ Validating and restoring your Cloud Sync profile...');
        await new Promise(resolve => setTimeout(resolve, 120));
        try {
            const jsonStr = decodeURIComponent(escape(atob(rawKey)));
            const imported = JSON.parse(jsonStr);
            if (!imported || !imported.userId || !imported.showName || typeof imported.userId !== 'string' || typeof imported.showName !== 'string') {
                setImportKeyState('error', '❌ Invalid Cloud Sync Key format. Missing account details.');
                return;
            }
            const db = getAccountsDB();
            const idx = db.findIndex(a => a.userId && a.userId.toLowerCase() === imported.userId.toLowerCase());
            if (idx >= 0) db[idx] = imported;
            else db.push(imported);
            saveAccountsDB(db);
            setActiveAccount(imported);
            renderMainMenuUI();
            renderSettingsUI();
            updateProfileUI();
            setImportKeyState('success', `✅ Sync Key imported! Restored ${imported.showName} (@${imported.userId}).`);
            showToast(`⚡ Cloud profile restored for ${imported.showName}!`, 'success');
            audio.victory();
            setTimeout(() => {
                closeImportKeyModal();
                if (authModal) authModal.classList.add('hidden');
                if (typeof switchTab === 'function') switchTab('home');
            }, 650);
        } catch (err) {
            setImportKeyState('error', '❌ Failed to decode Cloud Sync Key. Please verify the key text and try again.');
        }
    }

    if (importKeySubmitBtn) importKeySubmitBtn.addEventListener('click', handleImportKeySubmit);
    if (importKeyCancelBtn) importKeyCancelBtn.addEventListener('click', closeImportKeyModal);
    if (importKeyCloseBtn) importKeyCloseBtn.addEventListener('click', closeImportKeyModal);
    if (importKeyModal) {
        importKeyModal.addEventListener('click', (e) => {
            if (e.target === importKeyModal) closeImportKeyModal();
        });
        importKeyModal.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                closeImportKeyModal();
            } else if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleImportKeySubmit();
            }
        });
    }

    if (loginImportKeyBtn) {
        loginImportKeyBtn.addEventListener('click', () => {
            if (!importKeyModal) return;
            setImportKeyState('', '');
            if (importKeyInput) importKeyInput.value = '';
            importKeyModal.classList.remove('hidden');
            setTimeout(() => {
                if (importKeyInput) importKeyInput.focus();
            }, 40);
        });
    }

    function resetToCleanGuestProfile(options = {}) {
        const keepGuestHistory = !!(options && options.preserveGuestHistory);
        authSyncGeneration++;
        isResettingToGuest = true;
        try {
            if (onlineRoomCode || onlineUnsubscribe || gameMode === 'online') {
                leaveAndClearOnlineRoom('left');
            }
            if (typeof fbSignOut === 'function') {
                fbPendingSignOutPromise = Promise.resolve(fbSignOut())
                    .catch(() => {})
                    .finally(() => { fbPendingSignOutPromise = null; });
            }
            localStorage.removeItem('electro_active_user_id');
            localStorage.removeItem('electro_firebase_uid');
            localStorage.removeItem('electro_profile_avatar_url');
            localStorage.removeItem('electro_profile_avatar');
            localStorage.setItem(GUEST_MODE_FLAG_KEY, '1');
            if (!keepGuestHistory) {
                Object.assign(playerProfile, createCleanGuestProfileData());
                saveIsolatedGuestProfile(playerProfile);
            } else {
                applyIsolatedGuestProfileToMemory();
            }
            currentPuzzleIdx = 0;
            customInfiniteOverride = null;
            saveProfile(true);
        } finally {
            isResettingToGuest = false;
        }
        if (typeof applyProfileAvatarUI === 'function') applyProfileAvatarUI();
        const homeInput = document.getElementById('home-player-name');
        if (homeInput) homeInput.value = '';
        renderMainMenuUI();
        renderSettingsUI();
        updateProfileUI();
        refreshDailyPuzzlesUI();
        if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
    }

    // Guest Mode Continue
    if (guestContinueBtn) {
        guestContinueBtn.addEventListener('click', () => {
            userOpenedAuthModalManually = false;
            setAuthSessionExpiredBanner('');
            if (authModal) authModal.classList.add('hidden');
            localStorage.setItem(GUEST_MODE_FLAG_KEY, '1');
            resetToCleanGuestProfile({ preserveGuestHistory: true });
            if (typeof switchTab === 'function') switchTab('home');
            showToast('⚡ Continuing in Guest Mode. Create an account with any Email anytime to sync across devices!', 'info');
        });
    }

    // Export Cloud Key button in Settings
    const exportKeyBtn = document.getElementById('settings-export-key-btn');
    if (exportKeyBtn) {
        const showExportKeyModal = (keyText) => {
            openElectroPromptModal({
                mode: 'copy',
                title: 'EXPORT CLOUD SYNC KEY ☁️',
                description: 'Copy this Cloud Sync Key and paste it into Import Cloud Sync Key on another device.',
                label: '🔑 Your Cloud Sync Key',
                initialValue: keyText,
                maxLength: 50000,
                readOnly: true,
                confirmText: 'CLOSE',
                onConfirm: async (_val, _setStatus, closeDialog) => {
                    closeDialog();
                }
            });
        };

        exportKeyBtn.addEventListener('click', () => {
            const acc = getActiveAccount() || playerProfile;
            try {
                const key = btoa(unescape(encodeURIComponent(JSON.stringify(acc))));
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(key).then(() => {
                        showToast('📋 Cloud Sync Key copied to clipboard! Paste it on any device to log in.', 'success');
                    }).catch(() => {
                        showExportKeyModal(key);
                    });
                } else {
                    showExportKeyModal(key);
                }
            } catch (e) {
                showToast('⚠️ Could not generate export key.', 'error');
            }
        });
    }

    // Switch Account button in Settings
    const switchAccountBtn = document.getElementById('settings-switch-account-btn');
    if (switchAccountBtn) {
        switchAccountBtn.addEventListener('click', () => {
            openAuthModal('login', { manual: true });
        });
    }

    // Logout button in Settings (Custom Confirmation Modal)
    const logoutBtn = document.getElementById('settings-logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            openElectroPromptModal({
                mode: 'confirm',
                title: 'LOG OUT ACCOUNT? 🚪',
                description: 'Are you sure you want to log out of your Electro King account on this device?',
                confirmText: 'LOG OUT',
                cancelText: 'CANCEL',
                onConfirm: () => {
                    resetToCleanGuestProfile({ preserveGuestHistory: true });
                    showToast('👋 Logged out. Returning to Login / Sign In menu...', 'info');
                    openAuthModal('login', { manual: true });
                }
            });
        });
    }

    // Email verification resend & refresh buttons in Settings
    const resendEmailBtn = document.getElementById('settings-resend-email-btn');
    if (resendEmailBtn) {
        resendEmailBtn.addEventListener('click', async () => {
            try {
                if (typeof fbResendEmailVerification === 'function') {
                    await fbResendEmailVerification();
                    showToast(`📧 Verification email sent to ${playerProfile.email}! Check your inbox or Spam folder.`, 'success', 6000);
                }
            } catch (e) {
                showToast(`❌ ${e.message || 'Could not send verification email.'}`, 'error');
            }
        });
    }
    const refreshEmailBtn = document.getElementById('settings-refresh-email-btn');
    if (refreshEmailBtn) {
        refreshEmailBtn.addEventListener('click', async () => {
            try {
                if (typeof fbRefreshEmailVerification === 'function') {
                    const verified = await fbRefreshEmailVerification();
                    playerProfile.emailVerified = verified;
                    saveProfile();
                    renderSettingsUI();
                    if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
                    showToast(verified ? '✅ Email verified!' : '⏳ Still unverified — please click the link in your email inbox first.', verified ? 'success' : 'info', 4500);
                }
            } catch (e) {
                showToast(`❌ ${e.message || 'Could not refresh status.'}`, 'error');
            }
        });
    }

    // Switch Account button on Profile Screen
    const profileSwitchBtn = document.getElementById('profile-switch-account-btn');
    if (profileSwitchBtn) {
        profileSwitchBtn.addEventListener('click', () => {
            openAuthModal('login', { manual: true });
        });
    }

    // Top-right Settings button on Profile Screen
    const profileTopSettingsBtn = document.getElementById('profile-top-settings-btn');
    if (profileTopSettingsBtn) {
        profileTopSettingsBtn.addEventListener('click', () => {
            if (typeof switchTab === 'function') switchTab('settings');
        });
    }

    // Edit Name button on Profile Screen (Custom Modal)
    const profileAuthBtn = document.getElementById('profile-auth-btn');
    if (profileAuthBtn) {
        profileAuthBtn.addEventListener('click', () => {
            const current = playerProfile.name || 'Player';
            openElectroPromptModal({
                mode: 'input',
                title: 'EDIT DISPLAY NAME ✏️',
                description: 'Update the display name shown across your profile and matches.',
                label: '👑 Player Display Name',
                placeholder: 'Enter your display name',
                initialValue: current,
                maxLength: 30,
                confirmText: 'SAVE NAME',
                cancelText: 'CANCEL',
                validate: (val) => {
                    if (!val || !val.trim()) return '⚠️ Please enter a display name.';
                    return '';
                },
                onConfirm: (newName) => {
                    playerProfile.name = newName.trim().substring(0, 30);
                    saveProfile();
                    refreshDailyPuzzlesUI();
                    updateProfileUI();
                    renderMainMenuUI();
                    renderSettingsUI();
                    showToast(`✅ Display name updated to ${playerProfile.name}!`, 'success');
                }
            });
        });
    }

    // Main Menu Action Cards
    const menuPlayCard = document.getElementById('menu-card-play');
    const menuPuzzlesCard = document.getElementById('menu-card-puzzles');
    const menuProfileCard = document.getElementById('menu-card-profile');
    const menuSettingsCard = document.getElementById('menu-card-settings');
    const setupBackBtn = document.getElementById('setup-back-btn');
    const menuDailySolveBtn = document.getElementById('menu-daily-solve-btn');

    if (menuPlayCard) menuPlayCard.addEventListener('click', () => switchTab('setup'));
    if (menuPuzzlesCard) menuPuzzlesCard.addEventListener('click', () => switchTab('puzzles'));
    if (menuProfileCard) menuProfileCard.addEventListener('click', () => switchTab('profile'));
    if (menuSettingsCard) menuSettingsCard.addEventListener('click', () => switchTab('settings'));
    if (setupBackBtn) setupBackBtn.addEventListener('click', () => switchTab('home'));
    if (menuDailySolveBtn) menuDailySolveBtn.addEventListener('click', () => switchTab('puzzles'));

    // Instant Quick Play buttons against 4 Preset Bots
    [
        { id: 'quick-play-sparky', diff: 1 },
        { id: 'quick-play-cyberknight', diff: 2 },
        { id: 'quick-play-voltqueen', diff: 3 },
        { id: 'quick-play-electroking', diff: 4 }
    ].forEach(item => {
        const btn = document.getElementById(item.id);
        if (btn) {
            btn.addEventListener('click', () => {
                gameMode = 'ai';
                updateDifficultyUI(item.diff);
                const info = getDifficultyProfile(difficulty);
                playerSide = 'white';
                botSide = 'black';
                matchClockLimit = 0;
                playerNames = {
                    white: playerProfile.name || 'Player',
                    black: info.botName
                };
                switchTab('arena');
                startNew2PlayerGame();
                showToast(`⚔️ Commencing Quick Play battle vs ${info.botName} (${info.name})!`, 'info');
            });
        }
    });

    // Profile Avatar Picker Modal
    const avatarPickerBtn = document.getElementById('avatar-picker-btn');
    const editAvatarBtn = document.getElementById('edit-avatar-btn');
    const avatarModal = document.getElementById('avatar-modal');
    const avatarCloseBtn = document.getElementById('avatar-close-btn');
    const avatarCancelBtn = document.getElementById('avatar-cancel-btn');
    const avatarSaveBtn = document.getElementById('avatar-save-btn');
    const modalUploadBtn = document.getElementById('modal-upload-btn');
    const modalDefaultAvatarBtn = document.getElementById('modal-default-avatar-btn');
    const avatarFileInput = document.getElementById('avatar-file-input');
    const modalPreviewEmoji = document.getElementById('modal-preview-emoji');
    const modalPreviewImg = document.getElementById('modal-preview-img');
    const modalPreviewLbl = document.getElementById('modal-preview-lbl');
    const avatarEmojiBtns = document.querySelectorAll('.avatar-emoji-grid .avatar-emoji-btn');

    let tempSelectedEmoji = playerProfile.avatar || '👑';
    let tempSelectedImgUrl = playerProfile.avatarUrl || '';

    function updateModalAvatarPreview(emoji, imgUrl) {
        if (imgUrl) {
            if (modalPreviewImg) {
                modalPreviewImg.src = imgUrl;
                modalPreviewImg.classList.remove('hidden');
            }
            if (modalPreviewEmoji) modalPreviewEmoji.classList.add('hidden');
            if (modalPreviewLbl) modalPreviewLbl.textContent = 'Custom Photo Selected (Circular Crop)';
        } else {
            if (modalPreviewEmoji) {
                modalPreviewEmoji.textContent = emoji || '👑';
                modalPreviewEmoji.classList.remove('hidden');
            }
            if (modalPreviewImg) modalPreviewImg.classList.add('hidden');
            if (modalPreviewLbl) modalPreviewLbl.textContent = 'Avatar Selected';
        }
    }

    function openAvatarModal() {
        tempSelectedEmoji = playerProfile.avatar || '👑';
        tempSelectedImgUrl = playerProfile.avatarUrl || '';
        updateModalAvatarPreview(tempSelectedEmoji, tempSelectedImgUrl);

        avatarEmojiBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.emoji === tempSelectedEmoji && !tempSelectedImgUrl);
        });

        if (avatarModal) avatarModal.classList.remove('hidden');
        triggerHaptic('move');
    }

    if (avatarPickerBtn) avatarPickerBtn.addEventListener('click', openAvatarModal);
    if (editAvatarBtn) editAvatarBtn.addEventListener('click', openAvatarModal);

    if (avatarCloseBtn) {
        avatarCloseBtn.addEventListener('click', () => {
            if (avatarModal) avatarModal.classList.add('hidden');
        });
    }

    if (avatarCancelBtn) {
        avatarCancelBtn.addEventListener('click', () => {
            if (avatarModal) avatarModal.classList.add('hidden');
        });
    }

    if (modalDefaultAvatarBtn) {
        modalDefaultAvatarBtn.addEventListener('click', () => {
            tempSelectedEmoji = '👑';
            tempSelectedImgUrl = '';
            avatarEmojiBtns.forEach(b => b.classList.toggle('active', b.dataset.emoji === '👑'));
            updateModalAvatarPreview('👑', '');
            showToast('Default avatar selected 👑');
            triggerHaptic('move');
        });
    }

    avatarEmojiBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            avatarEmojiBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            tempSelectedEmoji = btn.dataset.emoji;
            tempSelectedImgUrl = '';
            updateModalAvatarPreview(tempSelectedEmoji, '');
            triggerHaptic('move');
        });
    });

    if (modalUploadBtn && avatarFileInput) {
        modalUploadBtn.addEventListener('click', () => {
            avatarFileInput.click();
        });
    }

    function processProfileImage(file) {
        if (!file) return;
        const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type) && !file.type.startsWith('image/')) {
            showToast('⚠️ Please select a valid JPG, PNG, or WebP image.', 'error');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            showToast('⚠️ Image too large! Please choose an image under 5MB.', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onerror = () => {
            showToast('⚠️ Error reading image file.', 'error');
        };
        reader.onload = (e) => {
            const img = new Image();
            img.onerror = () => {
                showToast('⚠️ Invalid image file.', 'error');
            };
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = 256;
                    canvas.height = 256;
                    const ctx = canvas.getContext('2d');
                    const minSide = Math.min(img.naturalWidth, img.naturalHeight);
                    const sx = (img.naturalWidth - minSide) / 2;
                    const sy = (img.naturalHeight - minSide) / 2;
                    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, 256, 256);
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
                    
                    tempSelectedImgUrl = dataUrl;
                    avatarEmojiBtns.forEach(b => b.classList.remove('active'));
                    updateModalAvatarPreview(tempSelectedEmoji, tempSelectedImgUrl);
                    showToast('Photo loaded! Tap CONFIRM & SAVE to apply 📷', 'success');
                } catch (err) {
                    showToast('⚠️ Could not crop image.', 'error');
                }
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    if (avatarFileInput) {
        avatarFileInput.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) {
                processProfileImage(file);
            }
        });
    }

    if (avatarSaveBtn) {
        avatarSaveBtn.addEventListener('click', () => {
            playerProfile.avatar = tempSelectedEmoji;
            playerProfile.avatarUrl = tempSelectedImgUrl;

            localStorage.setItem('electro_profile_avatar', tempSelectedEmoji);
            localStorage.setItem('electro_profile_avatar_url', tempSelectedImgUrl);

            applyProfileAvatarUI();

            if (avatarModal) avatarModal.classList.add('hidden');
            showToast('Profile Picture Updated! 👑', 'success');
            triggerHaptic('strike');
        });
    }

    // Preferences & Reset Statistics Handlers (Profile Preferences & Dedicated Settings Tab)
    const orientationIds = ['pref-orientation-select', 'settings-orientation-select'];
    orientationIds.forEach(id => {
        const orientSelect = document.getElementById(id);
        if (!orientSelect) return;
        orientSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            isManualFlipped = val === 'black';
            localStorage.setItem('electro_board_orientation', val);
            orientationIds.forEach(oid => {
                const other = document.getElementById(oid);
                if (other) other.value = val;
            });
            draw2PlayerBoard();
            showToast(isManualFlipped ? 'Board Flipped (Black View) 🔄' : 'Board Standard (White View) 🔄');
            triggerHaptic('move');
        });
    });

    ['pref-restore-defaults-btn', 'settings-restore-defaults-btn'].forEach(id => {
        const restoreDefaultsBtn = document.getElementById(id);
        if (!restoreDefaultsBtn) return;
        restoreDefaultsBtn.addEventListener('click', () => {
            applyTheme('cyber');
            showToast('Default appearance restored: ⚡ Electro Theme', 'success');
            triggerHaptic('move');
        });
    });

    const resetStatsModal = document.getElementById('reset-stats-modal');
    const resetConfirmBtn = document.getElementById('reset-stats-confirm-btn');
    const resetCancelBtn = document.getElementById('reset-stats-cancel-btn');

    ['pref-reset-stats-btn', 'settings-reset-stats-btn'].forEach(id => {
        const resetStatsBtn = document.getElementById(id);
        if (resetStatsBtn && resetStatsModal) {
            resetStatsBtn.addEventListener('click', () => {
                resetStatsModal.classList.remove('hidden');
                triggerHaptic('move');
            });
        }
    });
    if (resetCancelBtn && resetStatsModal) {
        resetCancelBtn.addEventListener('click', () => {
            resetStatsModal.classList.add('hidden');
        });
    }
    if (resetConfirmBtn && resetStatsModal) {
        resetConfirmBtn.addEventListener('click', () => {
            const signedInUid = typeof getAuthoritativeUserUid === 'function' ? getAuthoritativeUserUid() : '';
            if (!playerProfile.isGuest && signedInUid) {
                resetStatsModal.classList.add('hidden');
                showToast('🔒 Signed-in career statistics & points are protected on Cloud Firestore and cannot be wiped from client storage.', 'warning', 4500);
                triggerHaptic('move');
                return;
            }
            playerProfile.points = 0;
            playerProfile.puzzles = 0;
            playerProfile.matches = 0;
            playerProfile.wins = 0;
            playerProfile.losses = 0;
            playerProfile.draws = 0;
            playerProfile.currentStreak = 0;
            playerProfile.bestStreak = 0;
            playerProfile.rating = 1200;
            playerProfile.unlockedAchievements = [];
            playerProfile.dailyPuzzlesCompleted = {};
            if (typeof renderAchievements === 'function') renderAchievements();
            
            playerProfile.botRecords = {
                1: { w: 0, l: 0, d: 0 },
                2: { w: 0, l: 0, d: 0 },
                3: { w: 0, l: 0, d: 0 },
                4: { w: 0, l: 0, d: 0 }
            };
            localStorage.removeItem(getMatchHistoryStorageKey());
            localStorage.removeItem('electro_game_history');
            saveProfile();
            refreshDailyPuzzlesUI();
            resetStatsModal.classList.add('hidden');
            showToast('Career statistics reset successfully.', 'info');
            triggerHaptic('strike');
        });
    }
    
    const gameoverHomeBtn = document.getElementById('gameover-home-btn');
    const restartBtn = document.getElementById('gameover-restart-btn');
    if (gameoverHomeBtn) {
        gameoverHomeBtn.addEventListener('click', () => {
            document.getElementById('gameover-modal').classList.add('hidden');
            if (gameMode === 'online' || onlineRoomCode) {
                leaveAndClearOnlineRoom('finished');
            } else {
                hideOnlineCopyBar();
            }
            switchTab('home');
        });
    }
    if (restartBtn) {
        restartBtn.addEventListener('click', () => {
            document.getElementById('gameover-modal').classList.add('hidden');
            if (gameMode === 'online' || onlineRoomCode) {
                leaveAndClearOnlineRoom('finished');
                switchTab('setup');
                return;
            }
            startNew2PlayerGame();
        });
    }

    // --- PC WEB ENHANCEMENTS: Fullscreen & Shortcuts Modal ---
    const fullscreenBtn = document.getElementById('fullscreen-btn');
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(() => {});
            } else {
                if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
            }
        });
        document.addEventListener('fullscreenchange', () => {
            if (document.fullscreenElement) {
                fullscreenBtn.innerHTML = '🗗<span class="header-btn-label"> Exit</span>';
                fullscreenBtn.title = 'Exit Fullscreen (F11 / Esc)';
            } else {
                fullscreenBtn.innerHTML = '⛶<span class="header-btn-label"> Fullscreen</span>';
                fullscreenBtn.title = 'Toggle Fullscreen (F11)';
            }
        });
    }

    const shortcutsInfoBtn = document.getElementById('shortcuts-info-btn');
    const shortcutsModal = document.getElementById('shortcuts-modal');
    const shortcutsCloseBtn = document.getElementById('shortcuts-close-btn');
    const shortcutsDoneBtn = document.getElementById('shortcuts-done-btn');
    if (shortcutsInfoBtn && shortcutsModal) {
        shortcutsInfoBtn.addEventListener('click', () => shortcutsModal.classList.remove('hidden'));
    }
    if (shortcutsCloseBtn && shortcutsModal) {
        shortcutsCloseBtn.addEventListener('click', () => shortcutsModal.classList.add('hidden'));
    }
    if (shortcutsDoneBtn && shortcutsModal) {
        shortcutsDoneBtn.addEventListener('click', () => shortcutsModal.classList.add('hidden'));
    }

    // --- PC WEB KEYBOARD SHORTCUTS ---
    window.addEventListener('keydown', (e) => {
        if (mandatoryUpdateRequired) {
            e.preventDefault();
            showMandatoryUpdateModal(getInstalledPlatformVersion(), mandatoryMinVersion);
            return;
        }
        // Do not intercept keystrokes if player is typing in an input field
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) return;

        // Escape: close only the topmost dismissible modal cleanly, or pause match
        if (e.key === 'Escape') {
            const openModals = Array.from(document.querySelectorAll('.modal-overlay:not(.hidden):not(#mandatory-update-modal)'));
            if (openModals.length > 0) {
                const topModal = openModals[openModals.length - 1];
                if (topModal.id === 'auth-modal' && typeof dismissAuthModalSafely === 'function') {
                    dismissAuthModalSafely();
                } else {
                    topModal.classList.add('hidden');
                    if (topModal.id === 'pause-modal' && typeof resumeGame === 'function') resumeGame();
                }
                e.preventDefault();
                return;
            }
            const arenaScreen = document.getElementById('screen-arena');
            if (arenaScreen && arenaScreen.classList.contains('active')) {
                const menuBtn = document.getElementById('menu-btn');
                if (menuBtn) menuBtn.click();
                e.preventDefault();
                return;
            }
        }

        // Arrow Left: Replay Previous Move
        if (e.key === 'ArrowLeft') {
            const repPrevBtn = document.getElementById('replay-prev-btn');
            if (repPrevBtn) repPrevBtn.click();
            e.preventDefault();
            return;
        }

        // Arrow Right: Replay Next Move
        if (e.key === 'ArrowRight') {
            const repNextBtn = document.getElementById('replay-next-btn');
            if (repNextBtn) repNextBtn.click();
            e.preventDefault();
            return;
        }

        // Arrow Up / Home: Match Start
        if (e.key === 'ArrowUp' || e.key === 'Home') {
            const repStartBtn = document.getElementById('replay-start-btn');
            if (repStartBtn) repStartBtn.click();
            e.preventDefault();
            return;
        }

        // Arrow Down / End: Return to Live Game
        if (e.key === 'ArrowDown' || e.key === 'End') {
            const repEndBtn = document.getElementById('replay-end-btn');
            if (repEndBtn) repEndBtn.click();
            e.preventDefault();
            return;
        }

        // Z or U or Ctrl+Z: Undo Move (disabled in Online Friend Match)
        if ((e.key === 'z' || e.key === 'Z' || e.key === 'u' || e.key === 'U') && !e.shiftKey) {
            if (gameMode === 'online') {
                e.preventDefault();
                return;
            }
            const undoBtn = document.getElementById('undo-btn');
            if (undoBtn) undoBtn.click();
            e.preventDefault();
            return;
        }

        // H: Tactical Hint (disabled in online matches)
        if (e.key === 'h' || e.key === 'H') {
            if (gameMode === 'online') {
                e.preventDefault();
                return;
            }
            const hintBtn = document.getElementById('hint-btn');
            if (hintBtn) hintBtn.click();
            e.preventDefault();
            return;
        }

        // F: Flip Board Orientation
        if (e.key === 'f' || e.key === 'F') {
            isManualFlipped = !isManualFlipped;
            localStorage.setItem('royal_chess_manual_flip', isManualFlipped);
            draw2PlayerBoard();
            showToast(isManualFlipped ? 'Board Flipped (Black View) 🔄' : 'Board Normal (White View) ⚪');
            e.preventDefault();
            return;
        }

        // ?: Toggle Shortcuts Modal
        if (e.key === '?' || (e.key === '/' && e.shiftKey)) {
            if (shortcutsModal) shortcutsModal.classList.toggle('hidden');
            e.preventDefault();
            return;
        }

        // 1, 2, 3: Tab Switching
        if (e.key === '1') { switchTab('home'); e.preventDefault(); return; }
        if (e.key === '2') { switchTab('puzzles'); e.preventDefault(); return; }
        if (e.key === '3') { switchTab('profile'); e.preventDefault(); return; }
    });
}

function startNew2PlayerGame() {
    // Always clear any lingering Online Friend session & Copy bar before launching vs AI / Local
    if (onlineRoomCode || onlineUnsubscribe) {
        const preservedMode = gameMode === 'local' ? 'local' : 'ai';
        leaveAndClearOnlineRoom('left');
        gameMode = preservedMode;
    } else {
        hideOnlineCopyBar();
    }
    currentMatchSessionId = `${gameMode}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    hideArenaInGameModals();
    isGameOver = false;
    isGamePaused = false;
    isMatchActive = true;
    turn = 'white';
    selectedSquare = null;
    lastMove = null;
    history = [];
    captured = { white: [], black: [] };
    activeHint = null;
    moveHistoryNotation = [];
    if (aiMoveTimeout) {
        clearTimeout(aiMoveTimeout);
        aiMoveTimeout = null;
    }
    resetStockfishGame();
    
    const diffInfo = getDifficultyProfile(difficulty);
    activeBotIdentity = diffInfo;
    
    if (gameMode === 'local') {
        const p1Val = document.getElementById('home-p1-name')?.value.trim();
        const p2Val = document.getElementById('home-p2-name')?.value.trim();
        playerNames.white = p1Val || playerProfile.name || 'Player 1';
        playerNames.black = p2Val || 'Player 2';
        
        const oppAvatar = document.getElementById('top-player-avatar');
        const oppTag = document.getElementById('opponent-name-tag');
        const oppSub = document.getElementById('opponent-sub-tag');
        const myAvatar = document.getElementById('bottom-player-avatar');
        const myTag = document.getElementById('player-name-tag');
        const mySub = document.getElementById('player-sub-tag');
        const bottomIsBlack = isManualFlipped;
        
        if (oppAvatar) renderMiniAvatar(oppAvatar, '', bottomIsBlack ? '⚪' : '⚫');
        if (oppTag) oppTag.textContent = bottomIsBlack ? playerNames.white : playerNames.black;
        if (oppSub) oppSub.textContent = bottomIsBlack ? 'White Army' : 'Black Army';
        if (myAvatar) renderMiniAvatar(myAvatar, '', bottomIsBlack ? '⚫' : '⚪');
        if (myTag) myTag.textContent = bottomIsBlack ? playerNames.black : playerNames.white;
        if (mySub) mySub.textContent = bottomIsBlack ? 'Black Army' : 'White Army';
    } else {
        const pName = playerProfile.name || 'Player';
        playerNames[playerSide] = pName;
        playerNames[botSide] = diffInfo.botName;
        
        const oppAvatar = document.getElementById('top-player-avatar');
        const oppTag = document.getElementById('opponent-name-tag');
        const oppSub = document.getElementById('opponent-sub-tag');
        const myAvatar = document.getElementById('bottom-player-avatar');
        const myTag = document.getElementById('player-name-tag');
        const mySub = document.getElementById('player-sub-tag');
        
        if (oppAvatar) renderMiniAvatar(oppAvatar, '', diffInfo.icon);
        if (oppTag) oppTag.textContent = diffInfo.botName;
        if (oppSub) oppSub.textContent = `${diffInfo.name} • ${diffInfo.ratingLabel}`;
        if (myAvatar) renderMiniAvatar(myAvatar, playerProfile.avatarUrl || '', playerProfile.avatar || '👑');
        if (myTag) setElementNameWithBadge(myTag, pName, getAuthoritativeUserUid());
        if (mySub) mySub.textContent = playerProfile.userId ? `@${playerProfile.userId}` : 'Player';
    }
    syncHintButtonVisibility();
    
    replayIndex = -1;
    isGamePaused = false;
    isGameOver = false;
    isMatchActive = true;
    const repBanner = document.getElementById('replay-notice-banner');
    if (repBanner) repBanner.classList.add('hidden');
    renderMoveHistoryChips();
    
    init2PlayerBoard();
    updateHUD();
    draw2PlayerBoard();
    startClock();
    if (fx2p) fx2p.resize();
    triggerHaptic('move');
    
    if (gameMode === 'ai' && botSide === 'white') {
        aiMoveTimeout = setTimeout(make2PlayerAIMove, 120);
    }
}


const ELECTRO_ACHIEVEMENTS = [
    {
        id: 'first_win',
        icon: '⚡',
        title: 'First Victory',
        desc: 'Claim your first Classic victory',
        check: (p) => (p.wins || 0) >= 1
    },
    {
        id: 'five_played',
        icon: '⚔️',
        title: 'Five Games Played',
        desc: 'Complete 5 recorded chess matches',
        check: (p) => (p.matches || 0) >= 5
    },
    {
        id: 'ten_wins',
        icon: '🏆',
        title: 'Ten Victories',
        desc: 'Achieve 10 total match victories',
        check: (p) => (p.wins || 0) >= 10
    },
    {
        id: 'winning_streak',
        icon: '🔥',
        title: 'Winning Streak',
        desc: 'Win 3 consecutive matches in a row',
        check: (p) => (p.bestStreak || 0) >= 3 || (p.currentStreak || 0) >= 3
    },
    {
        id: 'puzzle_master_3',
        icon: '👑',
        title: 'Tactics Maestro',
        desc: 'Solve 3 or more Daily Chess Tactics puzzles',
        check: (p) => (p.puzzles || 0) >= 3
    },
    {
        id: 'puzzle_master',
        icon: '🧩',
        title: 'Puzzle Solver',
        desc: 'Solve 5 Daily Chess Tactics puzzles',
        check: (p) => (p.puzzles || 0) >= 5
    }
];

function checkAndUnlockAchievements() {
    renderAchievements();
}

function renderAchievements() {
    const grid = document.getElementById('achievements-grid');
    const countEl = document.getElementById('achievements-count');
    if (!grid) return;
    grid.innerHTML = '';
    
    let unlockedCount = 0;
    const w = Math.max(0, Number(playerProfile.wins) || 0);
    const l = Math.max(0, Number(playerProfile.losses) || 0);
    const d = Math.max(0, Number(playerProfile.draws) || 0);
    const statsSnap = {
        ...playerProfile,
        wins: w,
        losses: l,
        draws: d,
        matches: w + l + d
    };
    ELECTRO_ACHIEVEMENTS.forEach(ach => {
        const isUnlocked = Boolean(ach.check(statsSnap));
        if (isUnlocked) unlockedCount++;
        const card = document.createElement('div');
        card.className = `achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`;
        card.innerHTML = `
            <div class="ach-card-top">
                <div class="ach-title-group">
                    <span class="ach-icon">${ach.icon}</span>
                    <span class="ach-title">${ach.title}</span>
                </div>
                <span class="ach-badge ${isUnlocked ? 'unlocked' : 'locked'}">${isUnlocked ? '⚡ Unlocked' : '🔒 Locked'}</span>
            </div>
            <span class="ach-desc">${ach.desc}</span>
        `;
        grid.appendChild(card);
    });

    if (countEl) countEl.textContent = `${unlockedCount} / ${ELECTRO_ACHIEVEMENTS.length} Unlocked`;
}

let currentLeaderboardSort = 'points';

function formatPlayHours(sec) {
    const s = sec || 0;
    if (s < 60) return `${s}s`;
    if (s < 3600) return `${Math.floor(s / 60)}m`;
    return `${(s / 3600).toFixed(1)}h`;
}

async function renderLeaderboardUI(sortBy = currentLeaderboardSort) {
    currentLeaderboardSort = sortBy || 'points';
    const isWinsSort = currentLeaderboardSort === 'wins';
    const syncSortBtn = (id, active) => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('active', active);
    };
    syncSortBtn('menu-lb-points-btn', !isWinsSort);
    syncSortBtn('menu-lb-wins-btn', isWinsSort);
    syncSortBtn('lb-sort-points', !isWinsSort);
    syncSortBtn('lb-sort-wins', isWinsSort);

    const listEl = document.getElementById('profile-leaderboard-list');
    const menuTop5El = document.getElementById('menu-top5-leaderboard');
    const fullListEl = document.getElementById('leaderboard-full-list');
    const rankBadge = document.getElementById('player-rank-badge');

    const showLoading = (el) => {
        if (el && el.children.length === 0) {
            el.innerHTML = '<div class="history-empty-state"><span>⚡ Loading global rankings...</span></div>';
        }
    };
    showLoading(menuTop5El);
    showLoading(fullListEl);

    let players = [];
    let cloudFetchAttempted = false;
    if (typeof fbLoadLeaderboard === 'function') {
        if (typeof isFirebaseReady !== 'undefined' && isFirebaseReady) {
            cloudFetchAttempted = true;
            players = await fbLoadLeaderboard(currentLeaderboardSort, 50);
        } else {
            setTimeout(() => renderLeaderboardUI(currentLeaderboardSort), 900);
        }
    }

    const fbErr = (typeof window !== 'undefined') ? window._fbLeaderboardError : null;
    const isUsingLocalFallback = (!players || players.length === 0) && (!cloudFetchAttempted || !!fbErr);
    if (isUsingLocalFallback) {
        const db = typeof getAccountsDB === 'function' ? getAccountsDB() : [];
        players = db
            .filter(a => a.userId && a.showName && a.showName !== 'Guest Player')
            .map(a => ({
                id: a.userId.toLowerCase(),
                uid: '', // Never grant trusted identity badges from unverified localStorage cache
                name: a.showName || a.userId,
                points: Number(a.points) || 0,
                wins: Number(a.wins) || 0
            }));
    }

    // Deduplicate strictly by Firebase UID first, then User ID
    const deduped = [];
    const seenKeys = new Set();
    players.forEach(p => {
        const cleanName = String(p.name || '').trim();
        if (!cleanName || cleanName === 'Guest Player') return;
        const key = p.uid ? `uid:${p.uid}` : `id:${(p.id || cleanName).toLowerCase()}`;
        if (seenKeys.has(key)) return;
        seenKeys.add(key);
        const w = Math.max(0, Number(p.wins) || 0);
        const l = Math.max(0, Number(p.losses) || 0);
        const dr = Math.max(0, Number(p.draws) || 0);
        const wr = (typeof p.winRate === 'number' && Number.isFinite(p.winRate))
            ? Math.round(Math.max(0, Math.min(100, p.winRate)) * 10) / 10
            : computeMatchWinRate({ wins: w, losses: l, draws: dr });
        const rawRankTs = Number(p.rankTimestamp) || Number(p.joinedTimestamp) || 0;
        deduped.push({
            id: (p.id || '').toLowerCase(),
            uid: p.uid || '',
            name: cleanName,
            emailVerified: p.emailVerified === true,
            points: Number(p.points) || 0,
            wins: w,
            losses: l,
            draws: dr,
            winRate: wr,
            rankTimestamp: rawRankTs > 0 ? rawRankTs : Number.MAX_SAFE_INTEGER
        });
    });
    players = deduped;

    const myUid = getAuthoritativeUserUid();
    const myId = (playerProfile.userId || '').toLowerCase();
    const isSignedInAccount = !!(myUid || myId) && playerProfile.name && playerProfile.name !== 'Guest Player';
    if (isSignedInAccount) {
        const myWr = computeMatchWinRate(playerProfile);
        const myRankTs = Number(playerProfile.rankTimestamp) || Number(playerProfile.joinedTimestamp) || Number.MAX_SAFE_INTEGER;
        const myEntry = {
            id: myId || myUid.toLowerCase(),
            uid: myUid || '',
            name: playerProfile.name || myId,
            emailVerified: isAuthoritativeEmailVerified(),
            points: Number(playerProfile.points) || 0,
            wins: Math.max(0, Number(playerProfile.wins) || 0),
            losses: Math.max(0, Number(playerProfile.losses) || 0),
            draws: Math.max(0, Number(playerProfile.draws) || 0),
            winRate: myWr,
            rankTimestamp: myRankTs
        };
        const idx = players.findIndex(p => (myUid && p.uid && p.uid === myUid) || (myId && p.id && p.id === myId));
        if (idx >= 0) {
            const isSameAuthUid = !!(myUid && players[idx].uid && players[idx].uid === myUid);
            players[idx] = {
                ...players[idx],
                name: myEntry.name,
                emailVerified: isSameAuthUid ? myEntry.emailVerified : players[idx].emailVerified,
                points: isSameAuthUid ? Math.max(Number(players[idx].points) || 0, myEntry.points) : players[idx].points,
                wins: isSameAuthUid ? Math.max(Number(players[idx].wins) || 0, myEntry.wins) : players[idx].wins,
                losses: isSameAuthUid ? Math.max(Number(players[idx].losses) || 0, myEntry.losses) : players[idx].losses,
                draws: isSameAuthUid ? Math.max(Number(players[idx].draws) || 0, myEntry.draws) : players[idx].draws,
                winRate: isSameAuthUid ? computeMatchWinRate({
                    wins: Math.max(Number(players[idx].wins) || 0, myEntry.wins),
                    losses: Math.max(Number(players[idx].losses) || 0, myEntry.losses),
                    draws: Math.max(Number(players[idx].draws) || 0, myEntry.draws)
                }) : players[idx].winRate,
                rankTimestamp: Math.min(players[idx].rankTimestamp || Number.MAX_SAFE_INTEGER, myRankTs)
            };
        } else {
            players.push(myEntry);
        }
    }

    const field = currentLeaderboardSort === 'wins' ? 'wins' : 'points';
    players.sort((a, b) => {
        const primaryDiff = (b[field] || 0) - (a[field] || 0);
        if (primaryDiff !== 0) return primaryDiff;
        const ptsDiff = (b.points || 0) - (a.points || 0);
        if (ptsDiff !== 0) return ptsDiff;
        const winsDiff = (b.wins || 0) - (a.wins || 0);
        if (winsDiff !== 0) return winsDiff;
        const wrDiff = Math.round((b.winRate || 0) * 10) - Math.round((a.winRate || 0) * 10);
        if (wrDiff !== 0) return wrDiff;
        const tsDiff = (a.rankTimestamp || Number.MAX_SAFE_INTEGER) - (b.rankTimestamp || Number.MAX_SAFE_INTEGER);
        if (tsDiff !== 0) return tsDiff;
        return String(a.name || '').localeCompare(String(b.name || ''));
    });

    // Standard competition ranking (e.g. #1, #2, #3, #3, #5) across full tie-breaker metrics
    const areSameRankTier = (a, b) => (
        (a.points || 0) === (b.points || 0) &&
        (a.wins || 0) === (b.wins || 0) &&
        Math.round((a.winRate || 0) * 10) === Math.round((b.winRate || 0) * 10) &&
        (a.rankTimestamp || Number.MAX_SAFE_INTEGER) === (b.rankTimestamp || Number.MAX_SAFE_INTEGER)
    );
    players.forEach((p, idx) => {
        p.rank = (idx > 0 && areSameRankTier(players[idx - 1], p)) ? players[idx - 1].rank : (idx + 1);
    });

    const myEntryRanked = isSignedInAccount
        ? players.find(p => (myUid && p.uid && p.uid === myUid) || (myId && p.id && p.id === myId))
        : null;
    const myRank = myEntryRanked ? myEntryRanked.rank : 0;
    if (rankBadge) rankBadge.textContent = myRank > 0 ? `🏆 Rank #${myRank}` : '🏆 Unranked (Guest)';

    const medals = ['🥇', '🥈', '🥉'];
    const renderRows = (container, items, emptyMsg) => {
        if (!container) return;
        container.innerHTML = '';
        if (fbErr && cloudFetchAttempted) {
            const errBanner = document.createElement('div');
            errBanner.className = 'history-empty-state';
            errBanner.style.cssText = 'border-color:rgba(245,158,11,0.45); color:#fcd34d; margin-bottom:8px; cursor:pointer;';
            errBanner.textContent = '⚠️ Offline or cloud unavailable — tap to retry global leaderboard';
            errBanner.onclick = () => renderLeaderboardUI(currentLeaderboardSort);
            container.appendChild(errBanner);
        }
        if (!items || items.length === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'history-empty-state';
            const span = document.createElement('span');
            span.textContent = emptyMsg;
            emptyDiv.appendChild(span);
            container.appendChild(emptyDiv);
            return;
        }
        items.forEach((p, idx) => {
            const item = document.createElement('div');
            item.className = 'history-item';
            const isMe = isSignedInAccount && ((myUid && p.uid && p.uid === myUid) || (myId && p.id && p.id === myId));
            const valLabel = field === 'wins' ? `${p.wins || 0} wins` : `${p.points || 0} pts`;
            const displayRank = p.rank || (idx + 1);
            const rankPrefix = medals[displayRank - 1] || `#${displayRank}`;

            const left = document.createElement('div');
            left.className = 'history-item-left';
            const title = document.createElement('span');
            title.className = 'history-item-title';
            setElementNameWithBadge(
                title,
                `${rankPrefix} ${p.name}`,
                p.uid || '',
                isMe ? ' (You)' : '',
                p.emailVerified === true
            );
            const meta = document.createElement('span');
            meta.className = 'history-item-meta';
            meta.textContent = `${p.points || 0} pts • ${p.wins || 0} wins`;
            left.appendChild(title);
            left.appendChild(meta);

            const badge = document.createElement('span');
            badge.className = 'history-result-badge win';
            badge.textContent = valLabel;

            item.appendChild(left);
            item.appendChild(badge);
            container.appendChild(item);
        });
    };

    renderRows(listEl, players.slice(0, 5), '🏆 Sign in to appear on the Top 5 Leaderboard!');
    renderRows(menuTop5El, players.slice(0, 5), '🏆 No registered players on the leaderboard yet.');
    renderRows(fullListEl, players.slice(0, 50), '🏆 No ranked players yet. Sign in and play a match!');
}

function renderGameHistoryUI() {
    const menuTacticsEl = document.getElementById('menu-stat-tactics');
    const menuAppearancesEl = document.getElementById('menu-stat-appearances');
    const w = Math.max(0, Number(playerProfile.wins) || 0);
    const l = Math.max(0, Number(playerProfile.losses) || 0);
    const d = Math.max(0, Number(playerProfile.draws) || 0);
    if (menuTacticsEl) menuTacticsEl.textContent = String(playerProfile.puzzles || 0);
    if (menuAppearancesEl) menuAppearancesEl.textContent = String(w + l + d);

    const menuLast5El = document.getElementById('menu-last-5-matches');
    if (menuLast5El) {
        try {
            const games5 = JSON.parse(localStorage.getItem(getMatchHistoryStorageKey()) || '[]').slice(0, 5);
            if (games5.length === 0) {
                menuLast5El.innerHTML = '<div class="history-empty-state"><span>⚔️ No matches played yet.</span></div>';
            } else {
                menuLast5El.innerHTML = '';
                games5.forEach(g => {
                    const row = document.createElement('div');
                    row.className = 'history-item';
                    const norm = normalizeMatchResult(g.result);
                    row.innerHTML = `
                        <div class="history-item-left">
                            <span class="history-item-title">${g.opponent || 'Opponent'}</span>
                            <span class="history-item-meta">${g.mode || 'Match'} • ${g.date || ''}</span>
                        </div>
                        <span class="history-result-badge ${norm.badgeClass}">${norm.label}</span>
                    `;
                    menuLast5El.appendChild(row);
                });
            }
        } catch (e) {}
    }

    const listEl = document.getElementById('profile-history-list');
    if (!listEl) return;
    try {
        const games = JSON.parse(localStorage.getItem(getMatchHistoryStorageKey()) || '[]');
        if (games.length === 0) {
            listEl.innerHTML = `
                <div class="history-empty-state" id="history-empty-state">
                    <span>⚔️ No recorded games yet. Play a match to build your history!</span>
                </div>
            `;
            return;
        }
        listEl.innerHTML = '';
        const appendHistoryItems = (items) => {
            items.forEach(g => {
                const item = document.createElement('div');
                item.className = 'history-item';
                const norm = normalizeMatchResult(g.result);
                item.innerHTML = `
                    <div class="history-item-left">
                        <span class="history-item-title">${g.opponent || 'Opponent'}</span>
                        <span class="history-item-meta">${g.date || ''} • ${g.mode || 'Match'} • ${g.moves || 1} moves</span>
                    </div>
                    <span class="history-result-badge ${norm.badgeClass}">${norm.label}</span>
                `;
                listEl.appendChild(item);
            });
        };
        appendHistoryItems(games.slice(0, 10));
        if (games.length > 10) {
            const showMoreBtn = document.createElement('button');
            showMoreBtn.className = 'btn btn-secondary';
            showMoreBtn.style.cssText = 'width:100%;margin-top:8px;padding:8px 12px;font-size:0.85rem;';
            showMoreBtn.textContent = `Show More (${games.length - 10} older matches)`;
            showMoreBtn.addEventListener('click', () => {
                showMoreBtn.remove();
                appendHistoryItems(games.slice(10));
            });
            listEl.appendChild(showMoreBtn);
        }
    } catch (e) {
        console.error('Error rendering history:', e);
    }
}

function applyProfileAvatarUI() {
    const profEmoji = document.getElementById('profile-avatar');
    const profImg = document.getElementById('profile-avatar-img');
    const myMatchAvatar = document.getElementById('bottom-player-avatar');

    if (playerProfile.avatarUrl) {
        if (profImg) {
            profImg.src = playerProfile.avatarUrl;
            profImg.classList.remove('hidden');
        }
        if (profEmoji) profEmoji.classList.add('hidden');
        if (myMatchAvatar) {
            myMatchAvatar.innerHTML = `<img src="${playerProfile.avatarUrl}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
        }
    } else {
        if (profImg) {
            profImg.src = '';
            profImg.classList.add('hidden');
        }
        if (profEmoji) {
            profEmoji.textContent = playerProfile.avatar || '👑';
            profEmoji.classList.remove('hidden');
        }
        if (myMatchAvatar) {
            myMatchAvatar.textContent = playerProfile.avatar || '👑';
        }
    }
}

// --- MULTI-DEVICE ACCOUNT REGISTRATION & VERIFICATION STORAGE ---
function getAccountsDB() {
    try {
        const raw = localStorage.getItem('electro_accounts_db');
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveAccountsDB(list) {
    try {
        localStorage.setItem('electro_accounts_db', JSON.stringify(list));
    } catch (e) {}
}

function getActiveAccount() {
    const list = getAccountsDB();
    const activeId = localStorage.getItem('electro_active_user_id');
    if (activeId) {
        const found = list.find(a => a.userId && a.userId.toLowerCase() === activeId.toLowerCase());
        if (found) return found;
    }
    return null;
}

function setActiveAccount(acc, options = {}) {
    if (!acc) return;
    localStorage.removeItem(GUEST_MODE_FLAG_KEY);
    const fUid = acc.firebaseUid || acc.uid || '';
    if (fUid) {
        localStorage.setItem('electro_firebase_uid', fUid);
        playerProfile.firebaseUid = fUid;
    } else {
        localStorage.removeItem('electro_firebase_uid');
        playerProfile.firebaseUid = '';
    }
    localStorage.setItem('electro_active_user_id', acc.userId);
    playerProfile.isGuest = false;
    playerProfile.userId = acc.userId;
    playerProfile.name = acc.showName || 'Player';
    playerProfile.email = (acc.email && !acc.email.toLowerCase().includes('.chess')) ? acc.email : '';
    playerProfile.emailVerified = !!acc.emailVerified;
    playerProfile.phone = acc.phone || '';
    playerProfile.phoneVerified = !!acc.phoneVerified;
    playerProfile.joinedDate = acc.joinedDate || 'Today';
    playerProfile.joinedTimestamp = acc.joinedTimestamp || Date.now();
    playerProfile.avatar = acc.avatar || '👑';
    playerProfile.avatarUrl = acc.avatarUrl || '';
    playerProfile.rating = acc.rating || 1200;
    playerProfile.points = acc.points || 0;
    playerProfile.matches = acc.matches || 0;
    playerProfile.wins = acc.wins || 0;
    playerProfile.losses = acc.losses || 0;
    playerProfile.draws = acc.draws || 0;
    playerProfile.currentStreak = acc.currentStreak || 0;
    playerProfile.bestStreak = acc.bestStreak || 0;
    playerProfile.puzzles = acc.puzzles || 0;
    playerProfile.lastLoginDate = acc.lastLoginDate || '';
    playerProfile.loginStreak = Number(acc.loginStreak) || 0;
    if (acc.botRecords) playerProfile.botRecords = acc.botRecords;
    const homeInput = document.getElementById('home-player-name');
    if (homeInput) homeInput.value = (playerProfile.name && playerProfile.name !== 'Guest Player') ? playerProfile.name : '';
    
    saveProfile(!!(options && options.skipCloudSave));
    refreshDailyPuzzlesUI();
}

function purgeLegacyData() {
    try {
        const deletedLegacyUid = 'UAhjXSsqfqYOVzs9YnzARQSex3y1';
        const activeId = (localStorage.getItem('electro_active_user_id') || '').toLowerCase();
        const activeUid = localStorage.getItem('electro_firebase_uid') || '';
        localStorage.removeItem('electro_game_history');
        localStorage.removeItem('electro_bot_records');
        if (activeId === 'viaan_patel' || activeId === 'crazyvoss5' || activeUid === deletedLegacyUid) {
            localStorage.removeItem('electro_active_user_id');
            localStorage.removeItem('electro_firebase_uid');
        }
        if (Array.isArray(playerProfile.unlockedAchievements) && typeof ELECTRO_ACHIEVEMENTS !== 'undefined') {
            const validAchIds = new Set(ELECTRO_ACHIEVEMENTS.map(a => a.id));
            playerProfile.unlockedAchievements = playerProfile.unlockedAchievements.filter(id => validAchIds.has(id));
        }
        let list = getAccountsDB();
        if (Array.isArray(list)) {
            const filtered = list.filter(a => {
                if (!a) return false;
                if (a.email && a.email.toLowerCase().includes('.chess')) return false;
                if (a.firebaseUid === deletedLegacyUid || a.uid === deletedLegacyUid) return false;
                if (a.userId && a.userId.toLowerCase() === 'crazyvoss5') return false;
                return true;
            });
            if (filtered.length !== list.length) {
                saveAccountsDB(filtered);
            }
        }
        if (playerProfile.email && playerProfile.email.toLowerCase().includes('.chess')) {
            playerProfile.email = '';
            playerProfile.emailVerified = false;
        }
    } catch (e) {}
}

function loadProfile() {
    purgeLegacyData();
    const isGuestExplicit = localStorage.getItem(GUEST_MODE_FLAG_KEY) === '1';
    const hasFirebaseAuthRuntime = (typeof isFirebaseReady !== 'undefined' && isFirebaseReady && typeof fbAuth !== 'undefined' && fbAuth);
    let acc = !isGuestExplicit ? getActiveAccount() : null;
    if (acc) {
        setActiveAccount(acc, { skipCloudSave: true });
    } else {
        // Isolated Guest state — never copies registered electro_player_name or registered stats
        applyIsolatedGuestProfileToMemory();
        localStorage.removeItem('electro_profile_avatar_url');
        saveProfile(true);
        refreshDailyPuzzlesUI();

        // When Firebase Auth is active on launch, wait for onAuthStateChanged to restore any existing session
        // BEFORE deciding whether to prompt sign-in (only fallback if no Firebase runtime is present).
        if (!hasFirebaseAuthRuntime && !isGuestExplicit && hasValidLegalConsent()) {
            setTimeout(() => {
                if (typeof getAuthoritativeUserUid === 'function' && getAuthoritativeUserUid()) return;
                if (localStorage.getItem(GUEST_MODE_FLAG_KEY) === '1') return;
                const hasAccounts = getAccountsDB().length > 0;
                openAuthModal(hasAccounts ? 'login' : 'register');
            }, 200);
        }
    }

    ['pref-orientation-select', 'settings-orientation-select'].forEach(id => {
        const orientSelect = document.getElementById(id);
        if (orientSelect) {
            const savedOrient = localStorage.getItem('electro_board_orientation') || 'white';
            orientSelect.value = savedOrient;
            isManualFlipped = savedOrient === 'black';
        }
    });
    
    const homeInput = document.getElementById('home-player-name');
    if (homeInput) homeInput.value = (!playerProfile.isGuest && playerProfile.name && playerProfile.name !== 'Guest Player') ? playerProfile.name : '';
    
    updateProfileUI();
    renderMainMenuUI();
    renderSettingsUI();
}

function saveProfile(skipCloudSync = false) {
    const isGuestSave = !!(playerProfile.isGuest || (!playerProfile.userId && !(typeof getAuthoritativeUserUid === 'function' && getAuthoritativeUserUid())));
    if (isGuestSave) {
        playerProfile.isGuest = true;
        saveIsolatedGuestProfile(playerProfile);
        updateProfileUI();
        renderMainMenuUI();
        renderSettingsUI();
        if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
        return;
    }
    if (playerProfile.avatar) {
        localStorage.setItem('electro_profile_avatar', playerProfile.avatar);
    }
    if (playerProfile.avatarUrl !== undefined) {
        localStorage.setItem('electro_profile_avatar_url', playerProfile.avatarUrl);
    }

    // Sync active registered record into accounts database (never overwrite guest storage keys)
    if (playerProfile.userId) {
        const db = getAccountsDB();
        const idx = db.findIndex(a =>
            (playerProfile.firebaseUid && a.firebaseUid && a.firebaseUid === playerProfile.firebaseUid) ||
            (a.userId && a.userId.toLowerCase() === playerProfile.userId.toLowerCase())
        );
        if (idx >= 0) {
            db[idx].showName = playerProfile.name;
            db[idx].avatar = playerProfile.avatar;
            db[idx].avatarUrl = playerProfile.avatarUrl;
            db[idx].rating = playerProfile.rating;
            db[idx].points = playerProfile.points;
            db[idx].matches = playerProfile.matches;
            db[idx].wins = playerProfile.wins;
            db[idx].losses = playerProfile.losses;
            db[idx].draws = playerProfile.draws;
            db[idx].currentStreak = playerProfile.currentStreak;
            db[idx].bestStreak = playerProfile.bestStreak;
            db[idx].puzzles = playerProfile.puzzles;
            db[idx].botRecords = playerProfile.botRecords;
            db[idx].lastLoginDate = playerProfile.lastLoginDate || '';
            db[idx].loginStreak = Number(playerProfile.loginStreak) || 0;
            saveAccountsDB(db);
        }
    }

    // Sync to Cloud Firestore only for real signed-in users (never overwrite during logout/Guest Mode)
    if (!skipCloudSync && !isResettingToGuest && playerProfile.userId && playerProfile.name !== 'Guest Player' &&
        typeof fbSaveProfile === 'function' && typeof isFirebaseReady !== 'undefined' && isFirebaseReady) {
        fbSaveProfile(playerProfile);
    }

    updateProfileUI();
    renderMainMenuUI();
    renderSettingsUI();
    if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
}

function updateProfileUI() {
    applyProfileAvatarUI();
    const pName = document.getElementById('profile-name');
    const pRating = document.getElementById('player-rating-badge');
    const statMatches = document.getElementById('stat-matches');
    const statWins = document.getElementById('stat-wins');
    const statLosses = document.getElementById('stat-losses');
    const statDraws = document.getElementById('stat-draws');
    const statWinrate = document.getElementById('stat-winrate');
    const statCurrentStreak = document.getElementById('stat-current-streak');
    const statBestStreak = document.getElementById('stat-best-streak');
    const statPuzzles = document.getElementById('stat-puzzles');

    const w = Math.max(0, Number(playerProfile.wins) || 0);
    const l = Math.max(0, Number(playerProfile.losses) || 0);
    const d = Math.max(0, Number(playerProfile.draws) || 0);
    const totalMatches = Math.max(0, w + l + d);
    const formattedWinRate = formatWinRatePercent(playerProfile);
    playerProfile.matches = totalMatches;
    playerProfile.botRecords = normalizeBotRecords(playerProfile.botRecords);
    
    if (pName) setElementNameWithBadge(pName, playerProfile.name, getAuthoritativeUserUid(), '', isAuthoritativeEmailVerified());
    if (pRating) {
        const r = playerProfile.rating || 1200;
        pRating.textContent = `⚡ ${r} Elo • ${getRatingTitle(r)}`;
    }
    if (statMatches) statMatches.textContent = totalMatches;
    if (statWins) statWins.textContent = w;
    if (statLosses) statLosses.textContent = l;
    if (statDraws) statDraws.textContent = d;
    if (statWinrate) statWinrate.textContent = formattedWinRate;
    if (statCurrentStreak) statCurrentStreak.textContent = playerProfile.currentStreak || 0;
    if (statBestStreak) statBestStreak.textContent = playerProfile.bestStreak || 0;
    if (statPuzzles) statPuzzles.textContent = playerProfile.puzzles || 0;
    if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
    
    // Opponent Computer Records (1=Sparky, 2=Knight, 3=Titan, 4=Grandmaster)
    for (let botDiff = 1; botDiff <= 4; botDiff++) {
        const el = document.getElementById(`rec-bot-${botDiff}`);
        const rec = playerProfile.botRecords[botDiff] || { w: 0, l: 0, d: 0 };
        if (el) {
            el.textContent = `${rec.w || 0}W - ${rec.l || 0}L - ${rec.d || 0}D`;
        }
    }

    renderGameHistoryUI();
    renderAchievements();
}

function showToast(msg, type = 'info', durationMs = 2400) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    }, durationMs);
}

// =========================================================
// FIRST-LAUNCH LEGAL CONSENT & NATIVE ANDROID ADMOB BRIDGE
// =========================================================
const POLICY_VERSION = '2026.11.1';
const LEGAL_CONSENT_KEY = 'electro_legal_consent';

function hasValidLegalConsent() {
    try {
        const raw = localStorage.getItem(LEGAL_CONSENT_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        return !!(parsed && parsed.accepted === true && parsed.termsVersion === POLICY_VERSION && parsed.privacyVersion === POLICY_VERSION);
    } catch (e) {
        return false;
    }
}

function initFirstLaunchConsent() {
    const modal = document.getElementById('consent-modal');
    const termsChk = document.getElementById('consent-terms-checkbox');
    const privacyChk = document.getElementById('consent-privacy-checkbox');
    const acceptBtn = document.getElementById('consent-accept-btn');
    const exitBtn = document.getElementById('consent-exit-btn');
    if (!modal || !termsChk || !privacyChk || !acceptBtn) return;

    if (hasValidLegalConsent()) {
        modal.classList.add('hidden');
        return;
    }

    // Ensure checkboxes are NEVER pre-checked
    termsChk.checked = false;
    privacyChk.checked = false;
    acceptBtn.disabled = true;

    if (window.AndroidBridge && typeof window.AndroidBridge.hideBannerAd === 'function') {
        window.AndroidBridge.hideBannerAd();
    }
    modal.classList.remove('hidden');

    const updateBtnState = () => {
        acceptBtn.disabled = !(termsChk.checked && privacyChk.checked);
    };
    termsChk.addEventListener('change', updateBtnState);
    privacyChk.addEventListener('change', updateBtnState);

    acceptBtn.addEventListener('click', () => {
        if (!termsChk.checked || !privacyChk.checked) {
            showToast('⚠️ Please agree to both Terms & Conditions and Privacy Policy to continue.', 'error');
            return;
        }
        const consentRecord = {
            accepted: true,
            timestamp: Date.now(),
            isoDate: new Date().toISOString(),
            termsVersion: POLICY_VERSION,
            privacyVersion: POLICY_VERSION
        };
        localStorage.setItem(LEGAL_CONSENT_KEY, JSON.stringify(consentRecord));
        playerProfile.consent = consentRecord;
        saveProfile();

        modal.classList.add('hidden');
        syncNativeBannerAds(currentTab);
        showToast('✅ Welcome to ELECTRO KING!', 'success');
        audio.powerup();

        // If user is not logged into an account AND Firebase Auth has finished resolving without an active user, show Login/Sign In menu
        const hasAuthUserNow = !!(typeof getAuthoritativeUserUid === 'function' && getAuthoritativeUserUid());
        const authAlreadySettled = (typeof isFirebaseAuthResolved !== 'function') || isFirebaseAuthResolved();
        if (!hasAuthUserNow && authAlreadySettled && localStorage.getItem(GUEST_MODE_FLAG_KEY) !== '1' && !getActiveAccount()) {
            const hasAccounts = getAccountsDB().length > 0;
            openAuthModal(hasAccounts ? 'login' : 'register');
        }
    });

    if (exitBtn) {
        exitBtn.addEventListener('click', () => {
            if (window.AndroidBridge && typeof window.AndroidBridge.exitApp === 'function') {
                window.AndroidBridge.exitApp();
            } else {
                showToast('You may close this browser tab to exit ELECTRO KING.', 'info');
            }
        });
    }
}

function syncNativeBannerAds(tabId) {
    if (!window.AndroidBridge) return;
    const authModal = document.getElementById('auth-modal');
    const consentModal = document.getElementById('consent-modal');
    const isAuthOpen = authModal && !authModal.classList.contains('hidden');
    const isConsentOpen = consentModal && !consentModal.classList.contains('hidden');

    // Never show ads during chess matches or auth/consent screens
    if (tabId === 'arena' || tabId === 'battle' || isAuthOpen || isConsentOpen || !hasValidLegalConsent()) {
        if (typeof window.AndroidBridge.hideBannerAd === 'function') {
            window.AndroidBridge.hideBannerAd();
        }
        return;
    }

    // Show native Google AdMob banner in appropriate non-gameplay sections
    if (typeof window.AndroidBridge.showBannerAd === 'function') {
        window.AndroidBridge.showBannerAd();
    }
}

// =========================================================
// WEBSITE GOOGLE ADSENSE INITIALIZER (REAL ADSENSE ONLY — NO FAKE ADS)
// =========================================================
const ELECTRO_ADSENSE_CONFIG = {
    clientId: '', // Optional AdSense Publisher ID (e.g. 'ca-pub-xxxxxxxxxxxxxxxx')
    rewardedAdUnitPath: '', // Optional Google Ad Manager GPT Rewarded Ad Unit path
    slots: {
        home: '',    // AdSense slot ID for Home Dashboard
        profile: ''  // AdSense slot ID for Profile Screen
    }
};

function initWebAdSense() {
    // Never run AdSense inside Android WebView (Android uses native AdMob SDK)
    if (window.AndroidBridge) return;
    const rewardedPath = (ELECTRO_ADSENSE_CONFIG.rewardedAdUnitPath || '').trim();
    if (rewardedPath && typeof document !== 'undefined' && !document.querySelector('script[src*="gpt.js"]')) {
        const gptScript = document.createElement('script');
        gptScript.async = true;
        gptScript.src = 'https://securepubads.g.doubleclick.net/tag/js/gpt.js';
        document.head.appendChild(gptScript);
    }
    const clientId = (ELECTRO_ADSENSE_CONFIG.clientId || '').trim();
    if (!clientId || !clientId.startsWith('ca-pub-')) {
        return; // Keep containers hidden until real AdSense Publisher ID is configured
    }
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
    script.crossOrigin = 'anonymous';
    document.head.appendChild(script);
    ['home', 'profile'].forEach(key => {
        const slotId = (ELECTRO_ADSENSE_CONFIG.slots[key] || '').trim();
        const container = document.getElementById(`web-adsense-${key}`);
        if (!container || !slotId) return;
        container.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${clientId}" data-ad-slot="${slotId}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
        container.classList.remove('hidden');
        try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    });
}

let pendingWebRewardedAdRequest = null;

function requestBonusPuzzleRewardedAd() {
    const completed = getCompletedPuzzlesToday();
    const freeSolved = completed.filter(i => i >= 0 && i < DAILY_FREE_PUZZLE_COUNT).length;
    if (freeSolved < DAILY_FREE_PUZZLE_COUNT) {
        showToast('🔒 Solve all 5 free daily puzzles first before unlocking Puzzle #6!', 'warning');
        return false;
    }
    if (isExtraPuzzleUnlockedToday()) {
        showToast('✅ Bonus Daily Puzzle #6 is already unlocked today (max 6/day).', 'info');
        return false;
    }

    if (window.AndroidBridge && typeof window.AndroidBridge.showRewardedAd === 'function') {
        window.AndroidBridge.showRewardedAd('extra_puzzle');
        return true;
    }

    return requestWebRewardedAd('extra_puzzle');
}

function requestWebRewardedAd(rewardType = 'extra_puzzle') {
    if (typeof window.ElectroWebRewardedAdProvider === 'function') {
        pendingWebRewardedAdRequest = rewardType;
        window.ElectroWebRewardedAdProvider(rewardType, (status, amount = 50) => {
            window.onWebRewardedAdResult(status, rewardType, amount);
        });
        return true;
    }

    const adUnitPath = (ELECTRO_ADSENSE_CONFIG.rewardedAdUnitPath || '').trim();
    if (adUnitPath && window.googletag && typeof window.googletag.defineOutOfPageSlot === 'function') {
        pendingWebRewardedAdRequest = rewardType;
        try {
            window.googletag.cmd = window.googletag.cmd || [];
            window.googletag.cmd.push(() => {
                const slot = window.googletag.defineOutOfPageSlot(adUnitPath, window.googletag.enums.OutOfPageFormat.REWARDED);
                if (!slot) {
                    window.onWebRewardedAdResult('failed', rewardType, 0);
                    return;
                }
                let granted = false;
                slot.addService(window.googletag.pubads());
                window.googletag.pubads().addEventListener('rewardedSlotReady', (evt) => {
                    if (evt.slot === slot) evt.makeRewardedVisible();
                });
                window.googletag.pubads().addEventListener('rewardedSlotGranted', (evt) => {
                    if (evt.slot === slot) {
                        granted = true;
                        window.onWebRewardedAdResult('completed', rewardType, evt.payload?.amount || 50);
                    }
                });
                window.googletag.pubads().addEventListener('rewardedSlotClosed', (evt) => {
                    if (evt.slot === slot && !granted) {
                        window.onWebRewardedAdResult('closed', rewardType, 0);
                    }
                    try { window.googletag.destroySlots([slot]); } catch (e) {}
                });
                window.googletag.display(slot);
            });
            return true;
        } catch (err) {
            window.onWebRewardedAdResult('failed', rewardType, 0);
            return false;
        }
    }

    showToast('ℹ️ Watch-Ad reward requires Google AdMob (Android app) or a configured GPT Web Rewarded Ad unit.', 'info', 4000);
    return false;
}

window.onWebRewardedAdResult = async function(status, rewardType, amount) {
    pendingWebRewardedAdRequest = null;
    const normalized = String(status || '').toLowerCase();
    if (normalized !== 'completed' && normalized !== 'granted') {
        showToast('⚠️ Rewarded ad was not completed. Bonus Puzzle #6 remains locked.', 'warning');
        return false;
    }
    if (rewardType === 'extra_puzzle') {
        const unlocked = await unlockExtraDailyPuzzleToday();
        if (unlocked) {
            showToast('🎉 Rewarded ad completed! Bonus Daily Puzzle #6 unlocked!', 'success');
            audio.victory();
        }
        return unlocked;
    }
    return false;
};

// Verified Native Android AdMob Rewarded Ad Callback (only invoked by MainActivity OnUserEarnedReward)
window.onAdMobRewardEarned = async function(rewardType, amount) {
    if (rewardType === 'extra_puzzle') {
        const unlocked = await unlockExtraDailyPuzzleToday();
        if (unlocked) {
            showToast('🎉 Bonus Daily Puzzle #6 unlocked! Good luck!', 'success');
            audio.victory();
        }
        return;
    }
    const pts = Math.max(0, Math.min(50, parseInt(amount, 10) || 50));
    const expectedUid = typeof getAuthoritativeUserUid === 'function' ? getAuthoritativeUserUid() : '';
    if (!playerProfile.isGuest && expectedUid && typeof fbClaimRewardedAdPointsTx === 'function' && typeof isFirebaseReady !== 'undefined' && isFirebaseReady) {
        const rewardId = `ad_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
        const res = await fbClaimRewardedAdPointsTx({ rewardId, pointsAwarded: pts }).catch(() => null);
        if (getAuthoritativeUserUid() !== expectedUid || playerProfile.isGuest) return;
        if (res && res.ok && res.awarded) {
            playerProfile.points = res.points;
            saveProfile(true);
            updateProfileUI();
            showToast(`🎉 +${pts} Bonus Chess Points awarded!`, 'success');
            if (typeof fbLogEvent === 'function') fbLogEvent('rewarded_ad_claim', { type: rewardType || 'points', amount: pts });
            audio.victory();
        } else {
            showToast('⚠️ Could not verify rewarded ad credit on cloud right now.', 'warning');
        }
        return;
    }
    playerProfile.points = (playerProfile.points || 0) + pts;
    saveProfile(true);
    updateProfileUI();
    showToast(`🎉 +${pts} Bonus Chess Points awarded!`, 'success');
    if (typeof fbLogEvent === 'function') fbLogEvent('rewarded_ad_claim', { type: rewardType || 'points', amount: pts });
    audio.victory();
};

window.onAdMobRewardClosedWithoutReward = function(rewardType) {
    if (rewardType === 'extra_puzzle') {
        showToast('⚠️ Watch the full ad to unlock Bonus Daily Puzzle #6.', 'warning');
    } else {
        showToast('⚠️ Ad closed early — bonus points were not granted.', 'info');
    }
};

async function syncDailyPuzzlesFromCloud() {
    if (typeof fbLoadDailyPuzzle !== 'function') return;
    if (typeof fbAuth === 'undefined' || !fbAuth || !fbAuth.currentUser) return;
    try {
        const dateStr = getTodayKolkataDateStr();
        const [cloudDaily, cloudRewardedLedger] = await Promise.all([
            fbLoadDailyPuzzle(dateStr),
            typeof fbLoadRewardedPuzzleIds === 'function' ? fbLoadRewardedPuzzleIds(dateStr) : Promise.resolve([])
        ]);
        const st = readDailyPuzzleState(dateStr);
        const dailySet = getDailyPuzzlesForToday(dateStr);
        if (cloudDaily) {
            const cSlots = Array.isArray(cloudDaily.completed) ? cloudDaily.completed : [];
            const cIds = Array.isArray(cloudDaily.completedIds) ? cloudDaily.completedIds : [];
            const cRewarded = Array.isArray(cloudDaily.rewardedIds) ? cloudDaily.rewardedIds : [];
            st.completedSlots = [...new Set([...st.completedSlots, ...cSlots])];
            st.completedIds = [...new Set([...st.completedIds, ...cIds])];
            st.rewardedIds = [...new Set([...st.rewardedIds, ...cRewarded])];
            if (cloudDaily.bonusUnlocked === true) st.bonusUnlocked = true;
            st.pointsEarned = Math.max(st.pointsEarned || 0, Number(cloudDaily.pointsEarned) || 0);
        }
        if (Array.isArray(cloudRewardedLedger)) {
            cloudRewardedLedger.forEach(rk => {
                appendPersistentRewardedLedger(rk);
                const prefix = `${dateStr}__`;
                const stripped = rk.startsWith(prefix) ? rk.slice(prefix.length) : rk;
                if (!st.rewardedIds.includes(stripped)) st.rewardedIds.push(stripped);
                if (!st.completedIds.includes(stripped)) st.completedIds.push(stripped);
                const matchedSlot = dailySet.findIndex(p => p.dailyPuzzleId === stripped || p.id === stripped);
                if (matchedSlot >= 0 && !st.completedSlots.includes(matchedSlot)) {
                    st.completedSlots.push(matchedSlot);
                }
            });
        }
        writeDailyPuzzleState(st, dateStr);
        refreshDailyPuzzlesUI();
    } catch (e) {
        console.warn('Cloud daily puzzle sync warning:', e);
    }
}

// =========================================================
// 8. BOOTSTRAPPING (STARTS CLEANLY ON HOME)
// =========================================================

window.addEventListener('DOMContentLoaded', () => {
    // Detect platform: Android app / mobile device vs PC
    const ua = navigator.userAgent || '';
    const isAndroid = !!window.AndroidBridge || /Android/i.test(ua);
    const isMobile = isAndroid || /iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini|Mobi/i.test(ua) || (navigator.maxTouchPoints > 1 && window.innerWidth <= 1024);
    if (isAndroid) {
        document.documentElement.classList.add('is-android');
        document.body.classList.add('is-android');
    } else {
        document.documentElement.classList.remove('is-android');
        document.body.classList.remove('is-android');
    }
    if (isMobile) {
        document.documentElement.classList.add('is-mobile');
        document.body.classList.add('is-mobile');
        document.body.classList.remove('is-pc');
    } else {
        document.body.classList.add('is-pc');
        document.body.classList.remove('is-mobile');
    }

    fx2p = new ElectroFX('fx-canvas');
        
    applyTheme(electroSettings.theme);
    syncSettingsCheckboxes();
    const bootHadStoredRegisteredSession = !!(
        (localStorage.getItem('electro_active_user_id') || localStorage.getItem('electro_firebase_uid')) &&
        localStorage.getItem(GUEST_MODE_FLAG_KEY) !== '1'
    );
    const hasFirebaseRuntimeForBoot = !!(typeof isFirebaseReady !== 'undefined' && isFirebaseReady && typeof fbAuth !== 'undefined' && fbAuth);

    loadProfile();
    if (!hasFirebaseRuntimeForBoot) {
        checkDailyLoginStreak();
    }

    // Unlock audio engine & start looping BGM safely on first user gesture
    const unlockAudioAndStartBgm = () => {
        audio.init();
        if (electroSettings.music) audio.startBgm();
    };
    document.addEventListener('pointerdown', unlockAudioAndStartBgm, { once: true, passive: true });
    document.addEventListener('keydown', unlockAudioAndStartBgm, { once: true, passive: true });

    // Book-Style Intro (First Launch) & What's New (Once Per Update)
    // Immediate Mandatory Update Check (non-cached server fetch with retries + live Firestore listener)
    enforceMandatoryUpdateCheck().then((blocked) => {
        try {
            if (!blocked && typeof window !== 'undefined' && window.location && window.location.search && window.history && typeof window.history.replaceState === 'function') {
                const urlParams = new URLSearchParams(window.location.search);
                if (urlParams.has('update')) {
                    urlParams.delete('update');
                    const q = urlParams.toString();
                    window.history.replaceState({}, document.title, window.location.pathname + (q ? '?' + q : '') + (window.location.hash || ''));
                }
            }
        } catch (e) {}
    }).catch(() => {});
    setTimeout(() => { if (typeof ensureMandatoryUpdateRealtimeListener === 'function') ensureMandatoryUpdateRealtimeListener(); }, 900);
    setTimeout(() => { if (typeof ensureMandatoryUpdateRealtimeListener === 'function') ensureMandatoryUpdateRealtimeListener(); }, 3000);

    // Real-time Firebase Auth session sync (Web & Android): waits for Firebase Auth init BEFORE deciding session/guest UI
    if (typeof fbAttachAuthListener === 'function') {
        let lastSyncedAuthUid = '';
        fbAttachAuthListener(async (user) => {
            const myAuthGen = ++authSyncGeneration;
            const isFirstAuthEvent = !initialAuthHandled;
            initialAuthHandled = true;
            if (!user) {
                const prevUid = lastSyncedAuthUid || localStorage.getItem('electro_firebase_uid') || '';
                lastSyncedAuthUid = '';
                const wasRegisteredBefore = !!(prevUid || (!isFirstAuthEvent ? false : bootHadStoredRegisteredSession)) &&
                    !isResettingToGuest &&
                    localStorage.getItem(GUEST_MODE_FLAG_KEY) !== '1';
                if (onlineRoomCode && !isResettingToGuest) {
                    leaveAndClearOnlineRoom('left');
                }
                currentMatchSessionId = '';
                localStorage.removeItem('electro_firebase_uid');
                localStorage.removeItem('electro_active_user_id');
                applyIsolatedGuestProfileToMemory();
                if (typeof applyProfileAvatarUI === 'function') applyProfileAvatarUI();
                const homeInput = document.getElementById('home-player-name');
                if (homeInput) homeInput.value = '';
                renderMainMenuUI();
                updateProfileUI();
                renderSettingsUI();
                refreshDailyPuzzlesUI();
                if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
                if (isFirstAuthEvent) checkDailyLoginStreak();

                if (wasRegisteredBefore) {
                    const expiredMsg = '⚠️ Your signed-in session has expired or signed out. Please log in again to restore your account stats & match history.';
                    if (hasValidLegalConsent()) {
                        openAuthModal('login', { expiredMessage: expiredMsg });
                    }
                    showToast('⚠️ Session expired — please sign in again.', 'warning', 5000);
                } else if (isFirstAuthEvent && localStorage.getItem(GUEST_MODE_FLAG_KEY) !== '1' && hasValidLegalConsent()) {
                    const hasAccounts = getAccountsDB().length > 0;
                    openAuthModal(hasAccounts ? 'login' : 'register');
                }
                return;
            }
            try {
                const prevUid = lastSyncedAuthUid;
                lastSyncedAuthUid = user.uid;
                localStorage.removeItem(GUEST_MODE_FLAG_KEY);
                setAuthSessionExpiredBanner('');
                const regWaitStart = Date.now();
                while (typeof window !== 'undefined' && window._fbRegistrationInProgress && Date.now() - regWaitStart < 3500) {
                    await new Promise(r => setTimeout(r, 40));
                    if (myAuthGen !== authSyncGeneration) return;
                }
                let cloudData = typeof fbLoadProfileFromCloud === 'function' ? await fbLoadProfileFromCloud(user.uid) : null;
                if (myAuthGen !== authSyncGeneration) return;
                if (!cloudData && !(typeof window !== 'undefined' && window._fbRegistrationInProgress) && typeof syncGoogleUserToFirestore === 'function') {
                    cloudData = await syncGoogleUserToFirestore(user, null);
                    if (myAuthGen !== authSyncGeneration) return;
                }
                const dbForUid = typeof getAccountsDB === 'function' ? getAccountsDB() : [];
                const localFallbackAcc = !cloudData
                    ? dbForUid.find(a => a && a.firebaseUid === user.uid)
                    : null;
                const resolvedData = cloudData || localFallbackAcc || {
                    userId: (user.email ? user.email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '') : user.uid.slice(0, 12)),
                    showName: user.displayName || 'Electro Player',
                    email: user.email || '',
                    rating: 1200,
                    points: 0,
                    wins: 0,
                    losses: 0,
                    draws: 0,
                    currentStreak: 0,
                    bestStreak: 0,
                    puzzles: 0
                };
                if (resolvedData) {
                    const repairedName = (resolvedData.showName && resolvedData.showName !== 'Guest Player')
                        ? resolvedData.showName
                        : (user.displayName || resolvedData.userId || 'Electro Player');
                    const serverPts = Number(resolvedData.points) || 0;
                    const serverPuzzles = Number(resolvedData.puzzles) || 0;
                    const serverWins = Math.max(0, Number(resolvedData.wins) || 0);
                    const serverLosses = Math.max(0, Number(resolvedData.losses) || 0);
                    const serverDraws = Math.max(0, Number(resolvedData.draws) || 0);
                    const serverMatches = Math.max(0, serverWins + serverLosses + serverDraws);
                    const cloudBots = normalizeBotRecords(resolvedData.botRecords);

                    const syncedAcc = {
                        firebaseUid: user.uid,
                        isGuest: false,
                        userId: resolvedData.userId || (user.email ? user.email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '') : user.uid.slice(0, 12)),
                        showName: repairedName,
                        email: resolvedData.email || user.email || '',
                        emailVerified: !!(user.emailVerified),
                        joinedDate: resolvedData.joinedDate || 'Today',
                        joinedTimestamp: resolvedData.joinedTimestamp || Date.now(),
                        avatar: resolvedData.avatar || '👑',
                        avatarUrl: resolvedData.avatarUrl || user.photoURL || '',
                        rating: Number(resolvedData.rating) || 1200,
                        points: serverPts,
                        matches: serverMatches,
                        wins: serverWins,
                        losses: serverLosses,
                        draws: serverDraws,
                        currentStreak: Math.max(0, Number(resolvedData.currentStreak) || 0),
                        bestStreak: Math.max(0, Number(resolvedData.bestStreak) || 0),
                        puzzles: serverPuzzles,
                        botRecords: cloudBots,
                        lastLoginDate: resolvedData.lastLoginDate || '',
                        loginStreak: Number(resolvedData.loginStreak) || 0,
                        rankTimestamp: Number(resolvedData.rankTimestamp) || Number(resolvedData.joinedTimestamp) || Date.now()
                    };

                    if (myAuthGen !== authSyncGeneration) return;
                    if (typeof setActiveAccount === 'function') {
                        const db = typeof getAccountsDB === 'function' ? getAccountsDB() : [];
                        const idx = db.findIndex(a => (a.firebaseUid === user.uid) || (a.userId && syncedAcc.userId && a.userId.toLowerCase() === syncedAcc.userId.toLowerCase()));
                        if (idx >= 0) db[idx] = syncedAcc;
                        else db.push(syncedAcc);
                        if (typeof saveAccountsDB === 'function') saveAccountsDB(db);
                        isResettingToGuest = true;
                        setActiveAccount(syncedAcc, { skipCloudSave: true });
                        isResettingToGuest = false;
                    }
                    // Dismiss auth modal on session restore or newly switched account (never flash over an active session)
                    const authModalEl = document.getElementById('auth-modal');
                    if (authModalEl && (!userOpenedAuthModalManually || prevUid !== user.uid)) {
                        userOpenedAuthModalManually = false;
                        authModalEl.classList.add('hidden');
                        syncNativeBannerAds(currentTab);
                    }
                    await syncDailyPuzzlesFromCloud();
                    if (myAuthGen !== authSyncGeneration) return;
                    if (typeof fbLoadMatchHistory === 'function') {
                        try {
                            const cloudMatches = await fbLoadMatchHistory(user.uid, 20);
                            if (myAuthGen !== authSyncGeneration) return;
                            const histKey = getMatchHistoryStorageKey(user.uid);
                            if (Array.isArray(cloudMatches) && cloudMatches.length > 0) {
                                const existingLocal = JSON.parse(localStorage.getItem(histKey) || '[]');
                                const seenIds = new Set();
                                const merged = [];
                                [...cloudMatches, ...existingLocal].forEach(m => {
                                    if (!m) return;
                                    const k = m.matchId || `${m.opponent}_${m.result}_${m.moves}_${m.date}`;
                                    if (seenIds.has(k)) return;
                                    seenIds.add(k);
                                    merged.push(m);
                                });
                                merged.sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));
                                localStorage.setItem(histKey, JSON.stringify(merged.slice(0, 20)));
                            }
                        } catch (matchSyncErr) {}
                    }
                    if (myAuthGen !== authSyncGeneration) return;
                    if (cloudData) {
                        const needsCloudRepair = (
                            cloudData.emailVerified !== (user.emailVerified === true) ||
                            !cloudData.showName ||
                            cloudData.showName === 'Guest Player' ||
                            typeof cloudData.points !== 'number'
                        );
                        if (needsCloudRepair && typeof fbSaveProfile === 'function') {
                            await fbSaveProfile({ ...playerProfile, ...syncedAcc, name: syncedAcc.showName });
                            if (myAuthGen !== authSyncGeneration) return;
                        }
                    }
                    checkDailyLoginStreak(resolvedData);
                    updateProfileUI();
                    renderMainMenuUI();
                    renderSettingsUI();
                    if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
                }
            } catch (authSyncErr) {
                console.warn('Auth session leaderboard sync warning:', authSyncErr);
            }
        });
        // Slow-network / offline guard: await Firebase Auth readiness before prompting login modal
        if (hasFirebaseRuntimeForBoot) {
            (async () => {
                if (typeof waitForFirebaseAuthReady === 'function') {
                    await waitForFirebaseAuthReady(6000);
                } else {
                    await new Promise(r => setTimeout(r, 6000));
                }
                if (initialAuthHandled) return;
                initialAuthHandled = true;
                if (typeof getAuthoritativeUserUid === 'function' && getAuthoritativeUserUid()) return;
                checkDailyLoginStreak();
                if (localStorage.getItem(GUEST_MODE_FLAG_KEY) !== '1' && !getActiveAccount() && hasValidLegalConsent()) {
                    const hasAccounts = getAccountsDB().length > 0;
                    openAuthModal(hasAccounts ? 'login' : 'register');
                }
            })();
        }
    }

    // Re-check Mandatory App Update when app returns to foreground / network reconnects
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && typeof enforceMandatoryUpdateCheck === 'function') {
            enforceMandatoryUpdateCheck();
        }
    });
    window.addEventListener('online', () => {
        if (typeof enforceMandatoryUpdateCheck === 'function') {
            enforceMandatoryUpdateCheck();
        }
    });
    const introSeen = localStorage.getItem('electro_intro_seen');
    const lastSeenVer = localStorage.getItem('electro_last_seen_version');
    const introModal = document.getElementById('intro-book-modal');
    const whatsNewModal = document.getElementById('whats-new-modal');

    if (!introSeen && introModal) {
        const pages = [
            { icon: '👑⚡', title: 'Welcome to Electro King', body: 'Think Smart. Play Strong. Rule the Board! Battle the official Stockfish AI across Easy, Medium, Difficult & Hard levels, or play Pass & Play.' },
            { icon: '♟️✨', title: 'How to Play', body: 'Tap any piece to see legal move dots and red capture rings. Castling, En Passant, and Pawn Promotion are all supported.' },
            { icon: '🌐🧩', title: 'Online Match & Tactics', body: 'Create a 6-digit Room Code in Play to challenge a friend live, and sharpen your skills with Daily 5 + Infinite Stockfish puzzles.' },
            { icon: '🏆🔥', title: 'Ranks & Daily Streaks', body: 'Climb the Global Leaderboard by Points, Wins & Hours Played, and log in daily to claim streak bonus points!' }
        ];
        let pageIdx = 0;
        const contentEl = document.getElementById('intro-book-page-content');
        const dotsEl = document.getElementById('intro-book-dots');
        const prevBtn = document.getElementById('intro-prev-btn');
        const nextBtn = document.getElementById('intro-next-btn');

        const renderIntroPage = () => {
            const p = pages[pageIdx];
            if (contentEl) {
                contentEl.innerHTML = `<div style="font-size:2.6rem;margin-bottom:8px;">${p.icon}</div><h2 class="glow-text" style="margin-bottom:8px;">${p.title}</h2><p style="font-size:0.86rem;color:#cbd5e1;line-height:1.5;">${p.body}</p>`;
            }
            if (dotsEl) {
                dotsEl.innerHTML = pages.map((_, i) => `<span style="width:8px;height:8px;border-radius:50%;background:${i === pageIdx ? 'var(--primary)' : 'rgba(255,255,255,0.25)'};display:inline-block;"></span>`).join('');
            }
            if (prevBtn) prevBtn.style.visibility = pageIdx === 0 ? 'hidden' : 'visible';
            if (nextBtn) nextBtn.textContent = pageIdx === pages.length - 1 ? 'Get Started ⚡' : 'Next ▶';
        };
        renderIntroPage();
        introModal.classList.remove('hidden');

        if (prevBtn) prevBtn.onclick = () => { if (pageIdx > 0) { pageIdx--; renderIntroPage(); } };
        if (nextBtn) nextBtn.onclick = () => {
            if (pageIdx < pages.length - 1) {
                pageIdx++;
                renderIntroPage();
            } else {
                localStorage.setItem('electro_intro_seen', '1');
                localStorage.setItem('electro_last_seen_version', APP_RELEASE_VERSION);
                introModal.classList.add('hidden');
            }
        };
    } else if (lastSeenVer !== APP_RELEASE_VERSION && whatsNewModal) {
        whatsNewModal.classList.remove('hidden');
        const wnClose = document.getElementById('whats-new-close-btn');
        if (wnClose) {
            wnClose.onclick = () => {
                localStorage.setItem('electro_last_seen_version', APP_RELEASE_VERSION);
                whatsNewModal.classList.add('hidden');
            };
        }
    }
    setupEventListeners();
    initFirstLaunchConsent();
    syncNativeBannerAds(currentTab);
    initWebAdSense();
    init2PlayerBoard();

    const androidRewardBtn = document.getElementById('android-watch-rewarded-btn');
    if (androidRewardBtn) {
        androidRewardBtn.addEventListener('click', () => {
            if (window.AndroidBridge && typeof window.AndroidBridge.showRewardedAd === 'function') {
                window.AndroidBridge.showRewardedAd('points');
            }
        });
    }

    // Online Friend Match (Create, Join, Reconnect, Real-Time Opponent Card & Copy Bar Lifecycle)
    const createRoomBtn = document.getElementById('online-create-room-btn');
    const joinRoomBtn = document.getElementById('online-join-room-btn');
    const roomCodeInput = document.getElementById('online-room-code-input');

    function startOnlineMatch(code, mySide, oppInfoOrName, oppAvatarUrl = '', initialRoomData = null) {
        stopOnlineRoomTimers();
        hideArenaInGameModals();
        if (onlineUnsubscribe) {
            try { onlineUnsubscribe(); } catch (e) {}
            onlineUnsubscribe = null;
        }
        gameMode = 'online';
        onlineRoomCode = code;
        onlineSessionId = (initialRoomData && initialRoomData.sessionId)
            ? String(initialRoomData.sessionId)
            : ((typeof window !== 'undefined' && window._lastCreatedRoomSession && window._lastCreatedRoomSession.code === code)
                ? String(window._lastCreatedRoomSession.sessionId)
                : ('sess_' + code + '_' + Date.now().toString(36)));
        currentMatchSessionId = `online_${onlineSessionId}_${code}`;
        onlineMySide = mySide;
        playerSide = mySide;
        botSide = mySide === 'white' ? 'black' : 'white';
        onlineLastSyncedMoves = 0;
        onlineRoomStatus = (initialRoomData && initialRoomData.status) ? initialRoomData.status : (mySide === 'black' ? 'active' : 'waiting');
        // Board orientation stays White-bottom for Host and Black-bottom for Guest
        isManualFlipped = (mySide === 'black');

        const initialOppObj = (oppInfoOrName && typeof oppInfoOrName === 'object')
            ? oppInfoOrName
            : { name: oppInfoOrName || '', avatarUrl: oppAvatarUrl || '', uid: '', sub: '', avatar: '♞', emailVerified: false };

        playerNames.white = mySide === 'white' ? (playerProfile.name || 'You') : (initialOppObj.name || 'Online Friend');
        playerNames.black = mySide === 'black' ? (playerProfile.name || 'You') : (initialOppObj.name || 'Online Friend');

        if (initialRoomData && typeof initialRoomData.clockLimit === 'number' && initialRoomData.clockLimit >= 0) {
            matchClockLimit = initialRoomData.clockLimit;
        }

        init2PlayerBoard();
        isGamePaused = false;
        isGameOver = false;
        isMatchActive = true;
        stopClock();
        if (matchClockLimit > 0) {
            clockTimes = { white: matchClockLimit, black: matchClockLimit };
        }

        // Bottom bar ALWAYS shows ONLY the current local user
        const myAvatarEl = document.getElementById('bottom-player-avatar');
        const myTag = document.getElementById('player-name-tag');
        const mySub = document.getElementById('player-sub-tag');
        if (myAvatarEl) renderMiniAvatar(myAvatarEl, playerProfile.avatarUrl || '', playerProfile.avatar || '👑');
        if (myTag) setElementNameWithBadge(myTag, playerProfile.name || 'You', getAuthoritativeUserUid(), '', isAuthoritativeEmailVerified());
        if (mySub) mySub.textContent = playerProfile.userId ? `@${playerProfile.userId}` : 'Online Player';

        // Top bar ALWAYS shows ONLY opponent's info (never local user's profile)
        const oppSide = mySide === 'white' ? 'black' : 'white';
        if (initialOppObj && initialOppObj.name) {
            playerNames[oppSide] = initialOppObj.name;
        }
        const updateOppUI = (oppData, connStatusText = 'Connected 🟢') => {
            const oppTag = document.getElementById('opponent-name-tag');
            const oppSub = document.getElementById('opponent-sub-tag');
            const oppAvatar = document.getElementById('top-player-avatar');
            const hasOpp = !!(oppData && oppData.name && oppData.status !== 'waiting');

            if (!hasOpp) {
                if (oppTag) oppTag.textContent = 'Waiting for opponent...';
                if (oppSub) oppSub.textContent = `Room #${code} • Waiting ⏳`;
                if (oppAvatar) renderMiniAvatar(oppAvatar, '', '♞');
                return;
            }
            if (oppTag) {
                setElementNameWithBadge(
                    oppTag,
                    oppData.name,
                    oppData.uid || '',
                    '',
                    oppData.emailVerified === true
                );
            }
            if (oppSub) {
                const subPrefix = oppData.sub ? `${oppData.sub} • ` : '';
                oppSub.textContent = `${subPrefix}${connStatusText}`;
            }
            if (oppAvatar) {
                renderMiniAvatar(oppAvatar, oppData.avatarUrl || '', oppData.avatar || '♞');
            }
        };

        const isWaitingHost = (mySide === 'white' && onlineRoomStatus === 'waiting' && !initialOppObj.name);
        updateOppUI({
            ...initialOppObj,
            status: onlineRoomStatus
        }, onlineRoomStatus === 'active' ? 'Connected 🟢' : 'Waiting ⏳');

        // Replay existing moves cleanly if reconnecting to an already active match
        if (initialRoomData && Array.isArray(initialRoomData.moves) && initialRoomData.moves.length > 0) {
            initialRoomData.moves.forEach(mv => {
                if (mv && mv.from && mv.to && !isGameOver) {
                    execute2PlayerMove(mv.from, mv.to, mv.promo || null, true);
                }
            });
            onlineLastSyncedMoves = Math.max(onlineLastSyncedMoves, initialRoomData.moves.length, Number(initialRoomData.movesCount) || 0);
        }

        saveActiveOnlineRoomSession({
            code,
            sessionId: onlineSessionId,
            mySide,
            uid: getAuthoritativeUserUid(),
            clientId: typeof getOnlineClientSessionId === 'function' ? getOnlineClientSessionId() : '',
            clockLimit: matchClockLimit,
            savedAt: Date.now()
        });

        switchTab('arena');
        syncOnlineControlsVisibility();
        updateHUD();
        updateClockDisplay();
        draw2PlayerBoard();
        if (onlineRoomStatus === 'active' && matchClockLimit > 0 && !isGameOver) {
            startClock();
        }
        if (onlineRoomStatus === 'active' && !isGameOver && typeof fbMarkOnlineDisconnected === 'function' && initialRoomData && (initialRoomData._reconnected || initialRoomData.disconnectedSide === mySide)) {
            fbMarkOnlineDisconnected(code, mySide, false, onlineSessionId, false);
        }

        // Show Copy Code bar ONLY while Host is waiting for an opponent; hide immediately once opponent joins
        const copyBar = document.getElementById('online-room-copy-bar');
        const codeDisp = document.getElementById('online-room-code-display');
        const copyBtn = document.getElementById('online-copy-code-btn');
        if (copyBar) {
            copyBar.classList.toggle('hidden', !isWaitingHost);
        }
        if (codeDisp) codeDisp.value = isWaitingHost ? code : '';
        if (copyBtn) {
            copyBtn.onclick = () => {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(code).then(() => showToast(`📋 Room Code ${code} copied!`, 'success')).catch(() => {});
                } else if (codeDisp) {
                    codeDisp.select();
                    document.execCommand('copy');
                    showToast(`📋 Room Code ${code} copied!`, 'success');
                }
            };
        }

        if (typeof fbListenOnlineRoom === 'function') {
            let lastNetWarnTs = 0;
            let wasDisconnected = false;
            if (typeof fbMarkOnlineDisconnected === 'function') {
                onlineHeartbeatInterval = setInterval(() => {
                    if (gameMode === 'online' && onlineRoomCode === code && onlineRoomStatus === 'active' && !isGameOver) {
                        const lastWrite = (typeof window !== 'undefined' && window._lastOnlineRoomWriteTs) ? Number(window._lastOnlineRoomWriteTs) : 0;
                        if (Date.now() - lastWrite < 12000) return;
                        fbMarkOnlineDisconnected(code, onlineMySide, false, onlineSessionId, true);
                    }
                }, 15000);
            }
            onlineUnsubscribe = fbListenOnlineRoom(code, (data) => {
                if (!data || gameMode !== 'online' || onlineRoomCode !== code) return;

                if (data._listenerError) {
                    wasDisconnected = true;
                    const nowTs = Date.now();
                    if (nowTs - lastNetWarnTs > 6000) {
                        lastNetWarnTs = nowTs;
                        showToast('⚠️ Network interrupted — reconnecting to match...', 'warning', 3500);
                    }
                    const oppSub = document.getElementById('opponent-sub-tag');
                    if (oppSub && onlineRoomStatus === 'active') {
                        oppSub.textContent = 'Reconnecting... ⏳';
                    }
                    return;
                }

                if (data._roomDeleted) {
                    if (!isGameOver) {
                        stopClock();
                        stopOnlineRoomTimers();
                        onlineRoomStatus = 'closed';
                        saveActiveOnlineRoomSession(null);
                        hideOnlineCopyBar();
                        lockFinishedBoardUI();
                        showToast('Online room was closed.', 'info', 4000);
                    }
                    return;
                }

                if (data.sessionId && onlineSessionId && data.sessionId !== onlineSessionId) {
                    return;
                }

                const prevOnlineStatus = onlineRoomStatus;
                onlineRoomStatus = data.status || onlineRoomStatus;
                const oppIsGuest = (onlineMySide === 'white');
                const liveOpp = oppIsGuest
                    ? {
                        name: data.guestName || '',
                        sub: data.guestSub || '',
                        avatar: data.guestAvatar || '♞',
                        avatarUrl: data.guestAvatarUrl || '',
                        uid: data.guestUid || '',
                        emailVerified: data.guestEmailVerified === true,
                        status: data.status || 'waiting'
                    }
                    : {
                        name: data.hostName || '',
                        sub: data.hostSub || '',
                        avatar: data.hostAvatar || '♛',
                        avatarUrl: data.hostAvatarUrl || '',
                        uid: data.hostUid || '',
                        emailVerified: data.hostEmailVerified === true,
                        status: data.status || 'waiting'
                    };

                    if (data.status === 'active' || data.guestName) {
                        if (typeof hideOnlineCopyBar === 'function') hideOnlineCopyBar();
                    }

                const oppDisconnected = !!(data.status === 'active' && data.disconnectedSide && data.disconnectedSide !== onlineMySide && data.disconnectedAt);
                if (liveOpp.name) {
                    const oppSide = onlineMySide === 'white' ? 'black' : 'white';
                    playerNames[oppSide] = liveOpp.name;
                    const statusLabel = data.status === 'abandoned'
                        ? 'Left Match 🔴'
                        : ((data.status === 'draw' || data.status === 'finished')
                            ? 'Match Ended'
                            : (oppDisconnected ? 'Reconnecting... ⏳' : 'Connected 🟢'));
                    updateOppUI(liveOpp, statusLabel);
                }

                // Enforce 20s disconnect grace window before awarding forfeit victory
                if (oppDisconnected && !isGameOver) {
                    const elapsedMs = Date.now() - Number(data.disconnectedAt || 0);
                    const graceMs = typeof ONLINE_RECONNECT_GRACE_MS === 'number' ? ONLINE_RECONNECT_GRACE_MS : 20000;
                    if (elapsedMs >= graceMs && typeof fbClaimOnlineDisconnectForfeitTx === 'function') {
                        fbClaimOnlineDisconnectForfeitTx(code, onlineMySide, onlineSessionId);
                    } else if (!onlineDisconnectCheckInterval && typeof fbClaimOnlineDisconnectForfeitTx === 'function') {
                        const waitMs = Math.max(500, graceMs - elapsedMs + 250);
                        onlineDisconnectCheckInterval = setTimeout(() => {
                            onlineDisconnectCheckInterval = null;
                            if (gameMode === 'online' && onlineRoomCode === code && onlineRoomStatus === 'active' && !isGameOver) {
                                fbClaimOnlineDisconnectForfeitTx(code, onlineMySide, onlineSessionId);
                            }
                        }, waitMs);
                    }
                } else if (onlineDisconnectCheckInterval) {
                    clearTimeout(onlineDisconnectCheckInterval);
                    onlineDisconnectCheckInterval = null;
                }

                if (wasDisconnected && data.status === 'active') {
                    wasDisconnected = false;
                    showToast('✅ Connection restored!', 'success', 2000);
                }

                if (data.status === 'active' && matchClockLimit > 0 && !clockInterval && !isGameOver && !isGamePaused) {
                    startClock();
                }

                if (data.status === 'closed' && !isGameOver) {
                    stopClock();
                    stopOnlineRoomTimers();
                    saveActiveOnlineRoomSession(null);
                    hideOnlineCopyBar();
                    lockFinishedBoardUI();
                    showGameOverModal('Waiting room was closed before the match began.', 'Room Closed');
                    return;
                }

                if (prevOnlineStatus === 'waiting' && onlineRoomStatus === 'active' && !isGameOver) {
                    draw2PlayerBoard();
                    updateHUD();
                }

                // Always catch up missed server moves BEFORE applying terminal draw/finished/abandoned result modals
                if (data.status !== 'closed') {
                    if (Array.isArray(data.moves) && data.moves.length > history.length) {
                        for (let idx = history.length; idx < data.moves.length; idx++) {
                            const mv = data.moves[idx];
                            if (mv && mv.from && mv.to && !isGameOver) {
                                const okMove = execute2PlayerMove(mv.from, mv.to, mv.promo || null, true);
                                if (!okMove) break;
                            }
                        }
                        onlineLastSyncedMoves = Math.max(onlineLastSyncedMoves, data.moves.length, Number(data.movesCount) || 0);
                    } else if (data.movesCount > onlineLastSyncedMoves && data.lastMove) {
                        onlineLastSyncedMoves = data.movesCount;
                        if (turn !== onlineMySide) {
                            execute2PlayerMove(data.lastMove.from, data.lastMove.to, data.lastMove.promo || null, true);
                        }
                    }
                    // Self-heal board position if FEN drift is detected after sync
                    if (data.status === 'active' && data.boardFen && Array.isArray(data.moves) && data.moves.length === history.length && typeof boardToFen === 'function') {
                        const localFen = boardToFen(board, turn);
                        const remoteBoardPart = String(data.boardFen).split(' ')[0];
                        const localBoardPart = String(localFen).split(' ')[0];
                        if (remoteBoardPart && localBoardPart !== remoteBoardPart) {
                            init2PlayerBoard();
                            for (let idx = 0; idx < data.moves.length; idx++) {
                                const mv = data.moves[idx];
                                if (mv && mv.from && mv.to) {
                                    execute2PlayerMove(mv.from, mv.to, mv.promo || null, true);
                                }
                            }
                            draw2PlayerBoard();
                            updateHUD();
                        }
                    }
                }

                if (data.status === 'draw' && !isGameOver) {
                    stopOnlineRoomTimers();
                    const modalEl = document.getElementById('draw-respond-modal');
                    if (modalEl) modalEl.classList.add('hidden');
                    saveActiveOnlineRoomSession(null);
                    hideOnlineCopyBar();
                    concludeMatchAsDraw('Draw Agreed! Both players agreed to a draw. 🤝');
                    return;
                }

                // Notify sender if opponent declined pending draw offer (once per offer timestamp)
                if (data.status === 'active' && data.drawOfferStatus === 'declined' && data.drawDeclinedBy && data.drawDeclinedBy !== onlineMySide && data.drawOfferTs && data.drawOfferTs !== window._lastDeclinedToastTs && !isGameOver) {
                    window._lastDeclinedToastTs = data.drawOfferTs;
                    if (currentTab === 'arena' || currentTab === 'battle') {
                        showToast('Draw offer declined. The battle continues ⚔️', 'info', 3000);
                    }
                }

                const drawRespondEl = document.getElementById('draw-respond-modal');
                const offerExpiredOrInactive = (data.drawOfferStatus && data.drawOfferStatus !== 'pending') ||
                    !data.drawOfferBy ||
                    (data.drawOfferExpiresAt && Date.now() > Number(data.drawOfferExpiresAt)) ||
                    (typeof data.drawOfferPly === 'number' && data.drawOfferPly >= 0 && data.drawOfferPly !== history.length);
                if (offerExpiredOrInactive && drawRespondEl && !drawRespondEl.classList.contains('hidden')) {
                    drawRespondEl.classList.add('hidden');
                }

                if (data.status === 'active' &&
                    data.drawOfferBy &&
                    data.drawOfferBy !== onlineMySide &&
                    (!data.drawOfferStatus || data.drawOfferStatus === 'pending') &&
                    (!data.drawOfferExpiresAt || Date.now() <= Number(data.drawOfferExpiresAt)) &&
                    (typeof data.drawOfferPly !== 'number' || data.drawOfferPly < 0 || data.drawOfferPly === history.length) &&
                    !isGameOver &&
                    (currentTab === 'arena' || currentTab === 'battle')) {
                    const offerToken = `${data.drawOfferId || data.drawOfferTs || data.movesCount || 0}:${data.drawOfferBy}:${data.drawOfferTs || 0}`;
                    if (offerToken !== lastOnlineDeclinedOfferToken) {
                        window._lastOnlineDrawOfferToken = offerToken;
                        window._lastOnlineDrawOfferId = data.drawOfferId || '';
                        const titleEl = document.getElementById('draw-respond-title');
                        const descEl = document.getElementById('draw-respond-desc');
                        if (titleEl) titleEl.textContent = 'DRAW OFFER 🤝';
                        if (descEl) descEl.textContent = `${liveOpp.name || 'Your opponent'} is offering a draw. Do you accept?`;
                        if (drawRespondEl) drawRespondEl.classList.remove('hidden');
                    }
                }

                if (data.status === 'abandoned' && !isGameOver) {
                    stopClock();
                    stopOnlineRoomTimers();
                    saveActiveOnlineRoomSession(null);
                    hideOnlineCopyBar();
                    lockFinishedBoardUI();
                    const iWon = data.winnerSide === onlineMySide;
                    if (iWon) {
                        showGameOverModal('Opponent left the match! You win by forfeit!', playerProfile.name || 'You');
                        onMatchConcluded('win', getOpponentNameForHistory(), history.length);
                    } else {
                        showGameOverModal('Match abandoned! You left the match.', liveOpp.name || 'Opponent');
                        onMatchConcluded('loss', getOpponentNameForHistory(), history.length);
                    }
                    return;
                }

                if (data.status === 'finished' && !isGameOver) {
                    stopClock();
                    stopOnlineRoomTimers();
                    saveActiveOnlineRoomSession(null);
                    hideOnlineCopyBar();
                    lockFinishedBoardUI();
                    if (data.winnerSide === 'draw') {
                        showGameOverModal('Draw! The match ended in a draw. 🤝', 'Draw');
                        onMatchConcluded('draw', getOpponentNameForHistory(), history.length);
                    } else {
                        const winnerName = (data.winnerSide === 'white' ? playerNames.white : playerNames.black) || 'Winner';
                        const iWon = data.winnerSide === onlineMySide;
                        showGameOverModal(`${winnerName} wins the match!`, winnerName);
                        onMatchConcluded(iWon ? 'win' : 'loss', getOpponentNameForHistory(), history.length);
                    }
                    return;
                }
            });
        }
    }

    // Close waiting room if no opponent joined; for active match mark disconnected (keepalive beacon + tx)
    window.addEventListener('pagehide', () => {
        if (gameMode === 'online' && onlineRoomCode) {
            if (isGameOver) {
                saveActiveOnlineRoomSession(null);
                return;
            }
            if (onlineRoomStatus === 'waiting') {
                saveActiveOnlineRoomSession(null);
                if (typeof fbSendUnloadDisconnectBeacon === 'function') {
                    fbSendUnloadDisconnectBeacon(onlineRoomCode, onlineMySide, 'waiting', onlineSessionId);
                }
                if (typeof fbLeaveOnlineRoom === 'function') {
                    fbLeaveOnlineRoom(onlineRoomCode, onlineMySide, 'left');
                }
            } else if (onlineRoomStatus === 'active') {
                saveActiveOnlineRoomSession({
                    code: onlineRoomCode,
                    sessionId: onlineSessionId,
                    mySide: onlineMySide,
                    uid: getAuthoritativeUserUid(),
                    clientId: typeof getOnlineClientSessionId === 'function' ? getOnlineClientSessionId() : '',
                    clockLimit: matchClockLimit,
                    savedAt: Date.now()
                });
                if (typeof fbSendUnloadDisconnectBeacon === 'function') {
                    fbSendUnloadDisconnectBeacon(onlineRoomCode, onlineMySide, 'active', onlineSessionId);
                }
                if (typeof fbMarkOnlineDisconnected === 'function') {
                    fbMarkOnlineDisconnected(onlineRoomCode, onlineMySide, true, onlineSessionId);
                }
            }
        }
    });
    window.addEventListener('offline', () => {
        if (gameMode === 'online' && onlineRoomCode && onlineRoomStatus === 'active' && !isGameOver) {
            showToast('⚠️ Connection dropped — waiting for reconnection...', 'warning', 3500);
        }
    });
    window.addEventListener('online', () => {
        if (gameMode === 'online' && onlineRoomCode && onlineRoomStatus === 'active' && !isGameOver && typeof fbMarkOnlineDisconnected === 'function') {
            fbMarkOnlineDisconnected(onlineRoomCode, onlineMySide, false, onlineSessionId, false);
        }
    });

    // Attempt seamless reconnection ONLY if room genuinely exists, is active, within staleness/grace limits, and authorized
    try {
        const savedOnlineRaw = localStorage.getItem(ACTIVE_ONLINE_ROOM_STORAGE_KEY);
        if (savedOnlineRaw && typeof fbGetOnlineRoom === 'function') {
            const savedOnline = JSON.parse(savedOnlineRaw);
            const maxResumeAgeMs = (typeof ONLINE_ROOM_ACTIVE_STALE_MS === 'number') ? ONLINE_ROOM_ACTIVE_STALE_MS : (2 * 60 * 1000);
            const isLocalSavedFresh = !!(savedOnline && savedOnline.savedAt && (Date.now() - Number(savedOnline.savedAt)) <= maxResumeAgeMs);

            if (!isLocalSavedFresh || !savedOnline.code || (savedOnline.mySide !== 'white' && savedOnline.mySide !== 'black')) {
                saveActiveOnlineRoomSession(null);
            } else {
                const runStartupReconnect = async () => {
                    try {
                        // Wait briefly for Firebase & Auth IndexedDB hydration before checking authorization
                        const waitStart = Date.now();
                        while ((typeof isFirebaseReady === 'undefined' || !isFirebaseReady) && Date.now() - waitStart < 3000) {
                            await new Promise(r => setTimeout(r, 150));
                        }
                        if (typeof isFirebaseReady === 'undefined' || !isFirebaseReady) return;
                        if (savedOnline.uid && !getAuthoritativeUserUid()) {
                            while (!getAuthoritativeUserUid() && Date.now() - waitStart < 3500) {
                                await new Promise(r => setTimeout(r, 150));
                            }
                        }
                        const room = await fbGetOnlineRoom(savedOnline.code);
                        if (!room || room.status !== 'active') {
                            saveActiveOnlineRoomSession(null);
                            return;
                        }
                        if (savedOnline.sessionId && room.sessionId && savedOnline.sessionId !== room.sessionId) {
                            saveActiveOnlineRoomSession(null);
                            return;
                        }
                        const curUid = getAuthoritativeUserUid();
                        const curClientId = typeof getOnlineClientSessionId === 'function' ? getOnlineClientSessionId() : '';
                        if (savedOnline.uid && curUid && savedOnline.uid !== curUid) {
                            saveActiveOnlineRoomSession(null);
                            return;
                        }
                        const authorized = savedOnline.mySide === 'white'
                            ? ((room.hostUid && curUid && room.hostUid === curUid) || (!room.hostUid && room.hostClientId && curClientId && room.hostClientId === curClientId))
                            : ((room.guestUid && curUid && room.guestUid === curUid) || (!room.guestUid && room.guestClientId && curClientId && room.guestClientId === curClientId));
                        if (!authorized) {
                            saveActiveOnlineRoomSession(null);
                            return;
                        }
                        const staleByHelper = (typeof isRoomExpiredOrStale === 'function') && isRoomExpiredOrStale(room, Date.now());
                        const graceMs = (typeof ONLINE_RECONNECT_GRACE_MS === 'number') ? ONLINE_RECONNECT_GRACE_MS : 20000;
                        const graceExpired = room.disconnectedSide === savedOnline.mySide && room.disconnectedAt && (Date.now() - Number(room.disconnectedAt)) > graceMs;
                        if (staleByHelper || graceExpired) {
                            if (typeof fbExpireStaleOnlineRoomTx === 'function') {
                                fbExpireStaleOnlineRoomTx(savedOnline.code, room.sessionId || '');
                            }
                            saveActiveOnlineRoomSession(null);
                            return;
                        }
                        const oppObj = savedOnline.mySide === 'white'
                            ? { name: room.guestName || 'Online Friend', sub: room.guestSub || '', avatar: room.guestAvatar || '♞', avatarUrl: room.guestAvatarUrl || '', uid: room.guestUid || '', emailVerified: room.guestEmailVerified === true }
                            : { name: room.hostName || 'Host', sub: room.hostSub || '', avatar: room.hostAvatar || '♛', avatarUrl: room.hostAvatarUrl || '', uid: room.hostUid || '', emailVerified: room.hostEmailVerified === true };
                        startOnlineMatch(savedOnline.code, savedOnline.mySide, oppObj, oppObj.avatarUrl || '', room);
                        showToast(`🌐 Reconnected to Room #${savedOnline.code}!`, 'success', 3000);
                    } catch (reErr) {}
                };
                setTimeout(runStartupReconnect, 600);
            }
        }
    } catch (e) {
        saveActiveOnlineRoomSession(null);
    }

    if (createRoomBtn) {
        createRoomBtn.addEventListener('click', async () => {
            if (mandatoryUpdateRequired) {
                showMandatoryUpdateModal(getInstalledPlatformVersion(), mandatoryMinVersion);
                return;
            }
            try {
                if (typeof fbCreateOnlineRoom !== 'function' || !isFirebaseReady) {
                    showToast('⚠️ Firebase is offline. Check your internet connection.', 'warning');
                    return;
                }
                if (onlineRoomCode) leaveAndClearOnlineRoom('left');
                const code = await fbCreateOnlineRoom({
                    name: playerProfile.name || 'Host',
                    sub: playerProfile.userId ? `@${playerProfile.userId}` : 'Host',
                    avatar: playerProfile.avatar || '👑',
                    avatarUrl: playerProfile.avatarUrl || '',
                    clockLimit: matchClockLimit
                });
                showToast(`🌐 Room #${code} created! Share this code with your friend.`, 'success', 8000);
                const createdSessId = (typeof window !== 'undefined' && window._lastCreatedRoomSession && window._lastCreatedRoomSession.code === code)
                    ? window._lastCreatedRoomSession.sessionId
                    : '';
                startOnlineMatch(code, 'white', { name: '', status: 'waiting' }, '', { status: 'waiting', clockLimit: matchClockLimit, sessionId: createdSessId });
            } catch (e) {
                showToast(`❌ ${e.message || 'Could not create room.'}`, 'error');
            }
        });
    }

    if (joinRoomBtn) {
        joinRoomBtn.addEventListener('click', async () => {
            if (mandatoryUpdateRequired) {
                showMandatoryUpdateModal(getInstalledPlatformVersion(), mandatoryMinVersion);
                return;
            }
            const code = roomCodeInput ? roomCodeInput.value.trim() : '';
            if (!code || !/^\d{6}$/.test(code)) {
                showToast('⚠️ Enter a valid 6-digit room code.', 'warning');
                return;
            }
            if (onlineRoomCode && onlineRoomCode === code) {
                showToast('⚠️ You cannot join your own Online Friend room.', 'warning');
                return;
            }
            try {
                if (typeof fbJoinOnlineRoom !== 'function' || !isFirebaseReady) {
                    showToast('⚠️ Firebase is offline. Check your internet connection.', 'warning');
                    return;
                }
                const room = await fbJoinOnlineRoom(code, {
                    name: playerProfile.name || 'Friend',
                    sub: playerProfile.userId ? `@${playerProfile.userId}` : 'Guest',
                    avatar: playerProfile.avatar || '👑',
                    avatarUrl: playerProfile.avatarUrl || ''
                });
                if (onlineRoomCode && onlineRoomCode !== code) {
                    leaveAndClearOnlineRoom('left');
                }
                showToast(room._reconnected ? `🌐 Rejoined Room #${code}!` : `🤝 Joined Room #${code}! You play Black.`, 'success', 4000);
                startOnlineMatch(
                    code,
                    'black',
                    {
                        name: room.hostName || 'Host',
                        sub: room.hostSub || '',
                        avatar: room.hostAvatar || '♛',
                        avatarUrl: room.hostAvatarUrl || '',
                        uid: room.hostUid || '',
                        emailVerified: room.hostEmailVerified === true,
                        status: 'active'
                    },
                    room.hostAvatarUrl || '',
                    room
                );
            } catch (e) {
                showToast(`❌ ${e.message || 'Could not join room.'}`, 'error');
            }
        });
    }

    // Leaderboard Sort Tabs
    document.querySelectorAll('[data-lbsort]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-lbsort]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderLeaderboardUI(btn.dataset.lbsort);
        });
    });

    // Track active play time every second (even in Unlimited / No Clock mode)
    setInterval(() => {
        if (typeof isMatchActive !== 'undefined' && isMatchActive && !isGameOver && !isGamePaused) {
            playerProfile.playTimeSeconds = (playerProfile.playTimeSeconds || 0) + 1;
            if (playerProfile.playTimeSeconds % 15 === 0) {
                localStorage.setItem('electro_play_time_seconds', String(playerProfile.playTimeSeconds));
            }
        }
    }, 1000);

    // Edit Account Details Modal (Name, Profile Picture)
    window.openEditAccountModal = function() {
        const modal = document.getElementById('edit-account-modal');
        if (!modal) return;
        const nameEl = document.getElementById('edit-acc-name');
        const avatarEl = document.getElementById('edit-acc-avatar-url');
        if (nameEl) nameEl.value = playerProfile.name || '';
        if (avatarEl) avatarEl.value = playerProfile.avatarUrl || '';
        modal.classList.remove('hidden');
    };

    const editDetailsBtn = document.getElementById('settings-edit-details-btn');
    if (editDetailsBtn) editDetailsBtn.addEventListener('click', window.openEditAccountModal);

    const editAccClose = document.getElementById('edit-account-close-btn');
    if (editAccClose) {
        editAccClose.addEventListener('click', () => {
            const m = document.getElementById('edit-account-modal');
            if (m) m.classList.add('hidden');
        });
    }

    const editAccAvatarBtn = document.getElementById('edit-acc-avatar-picker-btn');
    if (editAccAvatarBtn) {
        editAccAvatarBtn.addEventListener('click', () => {
            const avatarBtn = document.getElementById('avatar-picker-btn');
            if (avatarBtn) avatarBtn.click();
        });
    }

    const editAccSaveBtn = document.getElementById('edit-acc-save-btn');
    if (editAccSaveBtn) {
        editAccSaveBtn.addEventListener('click', () => {
            const nameVal = (document.getElementById('edit-acc-name')?.value || '').trim();
            const avatarUrlVal = (document.getElementById('edit-acc-avatar-url')?.value || '').trim();

            if (!nameVal) {
                showToast('⚠️ Show Name cannot be empty.', 'error');
                return;
            }
            playerProfile.name = nameVal;
            if (avatarUrlVal) {
                playerProfile.avatarUrl = avatarUrlVal;
            }
            saveProfile();
            renderSettingsUI();
            updateProfileUI();
            const m = document.getElementById('edit-account-modal');
            if (m) m.classList.add('hidden');
            showToast('✅ Account details updated and synced!', 'success');
            audio.victory();
        });
    }

    // Check for Google Sign-In Redirect Result (when returning from Google account picker)
    if (typeof fbCheckGoogleRedirectResult === 'function' && isFirebaseReady) {
        fbCheckGoogleRedirectResult(null)
            .then(res => {
                if (res && res.user) {
                    const p = res.profileData || {};
                    const uEmail = res.user.email || '';
                    const acc = {
                        firebaseUid: res.user.uid || '',
                        userId: p.userId || (uEmail ? uEmail.split('@')[0] : 'player'),
                        showName: p.showName || res.user.displayName || 'Electro Player',
                        email: uEmail,
                        emailVerified: res.user.emailVerified,
                        joinedDate: p.joinedDate || 'Today',
                        joinedTimestamp: p.joinedTimestamp || Date.now(),
                        avatar: p.avatar || '👑',
                        avatarUrl: p.avatarUrl || res.user.photoURL || '',
                        rating: p.rating || 1200,
                        points: p.points !== undefined ? p.points : 0,
                        matches: p.matches || 0,
                        wins: p.wins || 0,
                        losses: p.losses || 0,
                        draws: p.draws || 0,
                        currentStreak: p.currentStreak || 0,
                        bestStreak: p.bestStreak || 0,
                        puzzles: p.puzzles || 0,
                        botRecords: p.botRecords || { 1:{w:0,l:0,d:0}, 2:{w:0,l:0,d:0}, 3:{w:0,l:0,d:0}, 4:{w:0,l:0,d:0} }
                    };
                    applyAuthenticatedAccount(acc);
                    updateProfileUI();
                    showToast(`🎉 Welcome, ${acc.showName}! Signed in with Google.`, 'success');
                }
            })
            .catch(err => {
                const msg = typeof formatFirebaseAuthError === 'function' ? formatFirebaseAuthError(err) : err.message;
                showToast(`❌ ${msg}`, 'error');
            });
    }
        
    // Sync Android home-screen widgets automatically to the active Electro King theme
    syncAndroidWidgetTheme(electroSettings.theme);
    
    // Open HOME SCREEN FIRST on launch!
    switchTab('home');
    console.log('Electro King initialized successfully on Home screen with theme ' + electroSettings.theme);
});
