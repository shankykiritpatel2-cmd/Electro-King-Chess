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
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.ctx = new AudioContext();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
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
let playerProfile = {
    firebaseUid: localStorage.getItem('electro_firebase_uid') || '',
    name: localStorage.getItem('electro_player_name') || 'Player',
    avatar: localStorage.getItem('electro_profile_avatar') || '👑',
    avatarUrl: localStorage.getItem('electro_profile_avatar_url') || '',
    matches: parseInt(localStorage.getItem('electro_stat_matches') || '0', 10),
    wins: parseInt(localStorage.getItem('electro_stat_wins') || '0', 10),
    losses: parseInt(localStorage.getItem('electro_stat_losses') || '0', 10),
    draws: parseInt(localStorage.getItem('electro_stat_draws') || '0', 10),
    currentStreak: parseInt(localStorage.getItem('electro_stat_current_streak') || '0', 10),
    bestStreak: parseInt(localStorage.getItem('electro_stat_best_streak') || '0', 10),
    rating: parseInt(localStorage.getItem('electro_player_rating') || '1200', 10),
    puzzles: parseInt(localStorage.getItem('electro_puzzles_solved') || '0', 10),
    playTimeSeconds: parseInt(localStorage.getItem('electro_play_time_seconds') || '0', 10),
    botRecords: {
        1: { w: 0, l: 0, d: 0 },
        2: { w: 0, l: 0, d: 0 },
        3: { w: 0, l: 0, d: 0 },
        4: { w: 0, l: 0, d: 0 }
    }
};

const BOT_INFO = {
    1: { name: 'Easy (Sparky)', title: 'Easy', elo: 600, icon: '⚡' },
    2: { name: 'Medium (CyberKnight)', title: 'Medium', elo: 1200, icon: '🛡️' },
    3: { name: 'Difficult (VoltQueen)', title: 'Difficult', elo: 1700, icon: '👑' },
    4: { name: 'Hard (ElectroKing)', title: 'Hard', elo: 2200, icon: '🌌' }
};

function getRatingTitle(elo) {
    if (elo >= 2000) return 'Electro Grandmaster 🌌';
    if (elo >= 1600) return 'Volt Master 👑';
    if (elo >= 1200) return 'Electro Knight 🛡️';
    return 'Spark Novice ⚡';
}

function recordMatchHistory(opponent, result, moves) {
    try {
        let historyList = JSON.parse(localStorage.getItem('electro_game_history') || '[]');
        const today = new Date();
        const dateStr = today.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        historyList.unshift({
            opponent: opponent || 'Opponent',
            result: result || 'Completed',
            moves: moves || 1,
            date: dateStr,
            mode: gameMode === 'ai' ? 'vs Computer' : 'Pass & Play'
        });
        if (historyList.length > 20) historyList = historyList.slice(0, 20);
        localStorage.setItem('electro_game_history', JSON.stringify(historyList));
    } catch (e) {
        console.error('Error saving game history:', e);
    }
}

function onMatchConcluded(result, opponentName, moveCount) {
    playerProfile.matches = (playerProfile.matches || 0) + 1;
    if (result === 'win') {
        playerProfile.wins = (playerProfile.wins || 0) + 1;
        playerProfile.currentStreak = (playerProfile.currentStreak || 0) + 1;
        if (playerProfile.currentStreak > (playerProfile.bestStreak || 0)) {
            playerProfile.bestStreak = playerProfile.currentStreak;
        }
        playerProfile.rating = Math.max(400, (playerProfile.rating || 1200) + 16);
        if (gameMode === 'ai') {
            if (!playerProfile.botRecords) playerProfile.botRecords = { 1:{w:0,l:0,d:0}, 2:{w:0,l:0,d:0}, 3:{w:0,l:0,d:0}, 4:{w:0,l:0,d:0} };
            if (!playerProfile.botRecords[difficulty]) playerProfile.botRecords[difficulty] = { w: 0, l: 0, d: 0 };
            playerProfile.botRecords[difficulty].w = (playerProfile.botRecords[difficulty].w || 0) + 1;
        }
        recordMatchHistory(opponentName, 'Victory', moveCount);
        audio.victory();
        triggerHaptic('victory');
    } else if (result === 'loss') {
        playerProfile.losses = (playerProfile.losses || 0) + 1;
        playerProfile.currentStreak = 0;
        playerProfile.rating = Math.max(400, (playerProfile.rating || 1200) - 16);
        if (gameMode === 'ai') {
            if (!playerProfile.botRecords) playerProfile.botRecords = { 1:{w:0,l:0,d:0}, 2:{w:0,l:0,d:0}, 3:{w:0,l:0,d:0}, 4:{w:0,l:0,d:0} };
            if (!playerProfile.botRecords[difficulty]) playerProfile.botRecords[difficulty] = { w: 0, l: 0, d: 0 };
            playerProfile.botRecords[difficulty].l = (playerProfile.botRecords[difficulty].l || 0) + 1;
        }
        recordMatchHistory(opponentName, 'Defeat', moveCount);
        audio.defeat();
        triggerHaptic('check');
    } else {
        playerProfile.draws = (playerProfile.draws || 0) + 1;
        if (gameMode === 'ai') {
            if (!playerProfile.botRecords) playerProfile.botRecords = { 1:{w:0,l:0,d:0}, 2:{w:0,l:0,d:0}, 3:{w:0,l:0,d:0}, 4:{w:0,l:0,d:0} };
            if (!playerProfile.botRecords[difficulty]) playerProfile.botRecords[difficulty] = { w: 0, l: 0, d: 0 };
            playerProfile.botRecords[difficulty].d = (playerProfile.botRecords[difficulty].d || 0) + 1;
        }
        recordMatchHistory(opponentName, 'Draw', moveCount);
        triggerHaptic('move');
    }
    saveProfile();
    checkAndUnlockAchievements();
}

// --- ELECTRO SETTINGS & HAPTIC ENGINE ---
let initialTheme = localStorage.getItem('electro_chess_theme');
if (!initialTheme || !['cyber', 'obsidian', 'gold', 'matrix'].includes(initialTheme)) {
    initialTheme = 'cyber';
}
localStorage.setItem('electro_chess_theme', initialTheme);

const electroSettings = {
    theme: initialTheme,
    sound: (localStorage.getItem('electro_chess_sound')) !== 'false',
    vibration: (localStorage.getItem('electro_chess_vibration')) !== 'false',
    coords: (localStorage.getItem('electro_chess_coords')) !== 'false',
    evalBar: (localStorage.getItem('electro_chess_eval')) !== 'false'
};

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
    if (typeof fbSavePreferences === 'function' && typeof isFirebaseReady !== 'undefined' && isFirebaseReady) {
        fbSavePreferences({
            theme: electroSettings.theme,
            sound: electroSettings.sound,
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
let aiElo = parseInt(localStorage.getItem('electro_ai_elo') || '800', 10);
let difficulty = aiElo < 600 ? 1 : (aiElo < 1300 ? 2 : (aiElo < 2000 ? 3 : 4));

function getEloRankInfo(elo) {
    const e = Math.max(100, Math.min(2800, parseInt(elo, 10) || 800));
    let title = 'Beginner';
    if (e >= 2400) title = 'Grandmaster';
    else if (e >= 2000) title = 'Master';
    else if (e >= 1600) title = 'Expert';
    else if (e >= 1200) title = 'Intermediate';
    else if (e >= 800) title = 'Club Player';
    else if (e >= 400) title = 'Novice';

    const ratio = (e - 100) / 2700;
    const skill = Math.round(ratio * 20);
    const depth = Math.max(1, Math.round(1 + ratio * 13));
    const movetime = Math.round(150 + ratio * 1050);
    return { elo: e, title, skill, depth, movetime };
}
let playerNames = { white: playerProfile.name, black: 'CyberKnight 🛡️' };
let isGameOver = false;
let isGamePaused = false;
let isMatchActive = false;
let pendingPromotion = null;
let activeHint = null;
let clockInterval = null;
let clockTimes = { white: 0, black: 0 };
let matchClockLimit = 0; // Default: 0 = NONE (Untimed!)
let moveHistoryNotation = [];
let aiMoveTimeout = null;

const BOT_PERSONALITIES = {
    1: { name: 'Sparky ⚡', rating: '~600 Elo', icon: '⚡' },
    2: { name: 'CyberKnight 🛡️', rating: '~1200 Elo', icon: '🛡️' },
    3: { name: 'VoltQueen 👑', rating: '~1700 Elo', icon: '👑' },
    4: { name: 'ElectroKing 🌌', rating: '~2200 Elo', icon: '🌌' }
};

// Puzzles & Openings State
let currentPuzzleIdx = 0;
let currentOpeningIdx = 0;
let openingStep = 0;

// =========================================================
// 1. BOARD INITIALIZATION & CORE 2-PLAYER ENGINE
// =========================================================

function init2PlayerBoard() {
    board = Array(8).fill(null).map(() => Array(8).fill(null));
    
    const backRow = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    for (let c = 0; c < 8; c++) {
        board[0][c] = { type: backRow[c], color: 'black', hasMoved: false };
        board[1][c] = { type: 'p', color: 'black', hasMoved: false };
        board[6][c] = { type: 'p', color: 'white', hasMoved: false };
        board[7][c] = { type: backRow[c], color: 'white', hasMoved: false };
    }
}

function cloneBoard(b) {
    return b.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function onBoard(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function getPseudoLegalMoves(r, c, b = board, allowCastling = true) {
    const piece = b[r][c];
    if (!piece) return [];
    const moves = [];
    const color = piece.color;
    const opp = color === 'white' ? 'black' : 'white';
    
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
        
        // Diagonal captures
        [-1, 1].forEach(dc => {
            const tr = r + dir, tc = c + dc;
            if (onBoard(tr, tc) && b[tr][tc] && b[tr][tc].color === opp) {
                moves.push({ r: tr, c: tc });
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

function getLegalMoves(r, c, b = board) {
    const piece = b[r][c];
    if (!piece) return [];
    const pseudo = getPseudoLegalMoves(r, c, b);
    
    return pseudo.filter(m => {
        const nextB = cloneBoard(b);
        nextB[m.r][m.c] = nextB[r][c];
        nextB[r][c] = null;
        
        if (m.isCastling === 'kingside') {
            nextB[r][5] = nextB[r][7];
            nextB[r][7] = null;
        } else if (m.isCastling === 'queenside') {
            nextB[r][3] = nextB[r][0];
            nextB[r][0] = null;
        }
        
        return !isKingInCheck(piece.color, nextB);
    });
}

function getAllLegalMoves(color, b = board) {
    const all = [];
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (b[r][c] && b[r][c].color === color) {
                const moves = getLegalMoves(r, c, b);
                moves.forEach(m => all.push({ from: { r, c }, to: m }));
            }
        }
    }
    return all;
}

// =========================================================
// 2. 2-PLAYER BOARD RENDERING & INTERACTION
// =========================================================

function draw2PlayerBoard() {
    const boardEl = document.getElementById('chessboard');
    if (!boardEl) return;
    boardEl.innerHTML = '';
    
    const isFlipped = (playerSide === 'black' && gameMode === 'ai') || isManualFlipped;
    const kingInCheckPos = isKingInCheck(turn, board) ? findKing(turn, board) : null;
    const legalMovesForSelected = selectedSquare ? getLegalMoves(selectedSquare.r, selectedSquare.c) : [];
    
    for (let rIdx = 0; rIdx < 8; rIdx++) {
        for (let cIdx = 0; cIdx < 8; cIdx++) {
            const r = isFlipped ? 7 - rIdx : rIdx;
            const c = isFlipped ? 7 - cIdx : cIdx;
            
            const sq = document.createElement('div');
            const isLight = (r + c) % 2 === 0;
            sq.className = `square ${isLight ? 'light' : 'dark'}`;
            sq.dataset.r = r;
            sq.dataset.c = c;
            
            if (selectedSquare && selectedSquare.r === r && selectedSquare.c === c) {
                sq.classList.add('selected');
            }
            if (lastMove && ((lastMove.from.r === r && lastMove.from.c === c) || (lastMove.to.r === r && lastMove.to.c === c))) {
                sq.classList.add('last-move');
            }
            if (kingInCheckPos && kingInCheckPos.r === r && kingInCheckPos.c === c) {
                sq.classList.add('check-danger');
            }
            if (activeHint && activeHint.r === r && activeHint.c === c) {
                sq.classList.add('hint-square');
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
                const canDrag = !isGameOver && !isGamePaused && (gameMode !== 'ai' || turn !== botSide) && (piece.color === turn);
                if (canDrag) {
                    pEl.classList.add('draggable');
                    pEl.setAttribute('draggable', 'true');
                    pEl.addEventListener('dragstart', (e) => {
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
    if (isGameOver || isGamePaused) return;
    if (gameMode === 'ai' && turn === botSide) return;
    if (gameMode === 'online' && turn !== onlineMySide) {
        showToast('⏳ Waiting for opponent\'s move...', 'info', 1500);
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
let onlineMySide = 'white';
let onlineUnsubscribe = null;
let onlineLastSyncedMoves = 0;

function checkDailyLoginStreak() {
    try {
        const today = getTodayKolkataDateStr();
        const lastDate = localStorage.getItem('electro_last_login_date') || '';
        if (lastDate === today) return;
        let streak = parseInt(localStorage.getItem('electro_login_streak') || '0', 10);
        const yest = new Date();
        yest.setDate(yest.getDate() - 1);
        const yestStr = yest.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
        streak = (lastDate === yestStr) ? (streak + 1) : 1;
        localStorage.setItem('electro_last_login_date', today);
        localStorage.setItem('electro_login_streak', String(streak));
        const bonus = 25 + Math.min(streak, 7) * 10;
        playerProfile.points = (playerProfile.points || 0) + bonus;
        saveProfile();
        renderMainMenuUI();
        setTimeout(() => {
            showToast(`🔥 Daily Login Streak: Day ${streak}! +${bonus} pts`, 'success', 5000);
        }, 1200);
    } catch (e) {}
}

function execute2PlayerMove(from, to, promoPiece = null, isRemoteOnlineMove = false) {
    const movingPiece = board[from.r][from.c];
    if (!movingPiece) return;
    
    const capturedPiece = board[to.r][to.c];
    
    history.push({
        board: cloneBoard(board),
        turn,
        lastMove,
        captured: { white: [...captured.white], black: [...captured.black] },
        clockTimes: { ...clockTimes }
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
    
    // Handle Castling Rook move
    if (to.isCastling === 'kingside') {
        board[from.r][5] = { ...board[from.r][7], hasMoved: true };
        board[from.r][7] = null;
    } else if (to.isCastling === 'queenside') {
        board[from.r][3] = { ...board[from.r][0], hasMoved: true };
        board[from.r][0] = null;
    }
    
    let effectivePromo = promoPiece;
    if (!effectivePromo && movingPiece.type === 'p' && (to.r === 0 || to.r === 7)) {
        effectivePromo = 'q';
    }
    const finalPiece = effectivePromo ? { type: effectivePromo, color: movingPiece.color, hasMoved: true } : { ...movingPiece, hasMoved: true };
    board[to.r][to.c] = finalPiece;
    board[from.r][from.c] = null;

    if (gameMode === 'online' && !isRemoteOnlineMove && onlineRoomCode && typeof fbSendOnlineMove === 'function') {
        onlineLastSyncedMoves = history.length;
        fbSendOnlineMove(onlineRoomCode, { from, to, promo: effectivePromo || null }, history.length);
    }
    
    lastMove = { from, to, piece: finalPiece };
    addMoveHistoryNotation(from, to, finalPiece, capturedPiece !== null);
    
    turn = turn === 'white' ? 'black' : 'white';
    updateHUD();
    draw2PlayerBoard();
    
    if (isKingInCheck(turn, board)) {
        audio.check();
        triggerHaptic('check');
    }
    
    const nextLegals = getAllLegalMoves(turn, board);
    if (nextLegals.length === 0) {
        isGameOver = true;
        stopClock();
        if (isKingInCheck(turn, board)) {
            const winner = turn === 'white' ? 'black' : 'white';
            const winnerName = playerNames[winner];
            
            // Defeat Lightning on King's square
            const kingSq = findKing(turn, board);
            triggerDefeatLightning2P(kingSq);
            
            setTimeout(() => {
                showGameOverModal(`Checkmate! ${winnerName} reigns victorious!`, winnerName);
            }, 650);
            
            if (winner === playerSide) {
                onMatchConcluded('win', playerNames[botSide || 'black'], history.length);
            } else {
                onMatchConcluded('loss', playerNames[botSide || 'black'], history.length);
            }
        } else {
            showGameOverModal('Stalemate! The match ends in a draw.', 'Draw');
            onMatchConcluded('draw', playerNames[botSide || 'black'], history.length);
        }
        return;
    }
    
    if (gameMode === 'ai' && turn === botSide && !isGameOver) {
        aiMoveTimeout = setTimeout(make2PlayerAIMove, 450);
    }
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

function aiRootSearch(b, color, depth, useQSearch = true) {
    const allMoves = aiGetAllLegalMoves(color, b);
    if (allMoves.length === 0) return null;
    const opp = color === 'white' ? 'black' : 'white';
    const ordered = aiOrderMoves(allMoves, b);

    let scored = [];
    for (let i = 0; i < ordered.length; i++) {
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

function boardToFen(b, activeTurn) {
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
    if (b[7][4] && b[7][4].type === 'k' && !b[7][4].hasMoved) {
        if (b[7][7] && b[7][7].type === 'r' && !b[7][7].hasMoved) castling += 'K';
        if (b[7][0] && b[7][0].type === 'r' && !b[7][0].hasMoved) castling += 'Q';
    }
    if (b[0][4] && b[0][4].type === 'k' && !b[0][4].hasMoved) {
        if (b[0][7] && b[0][7].type === 'r' && !b[0][7].hasMoved) castling += 'k';
        if (b[0][0] && b[0][0].type === 'r' && !b[0][0].hasMoved) castling += 'q';
    }
    if (!castling) castling = '-';
    const turnChar = activeTurn === 'white' ? 'w' : 'b';
    const fullMove = Math.max(1, Math.floor((history ? history.length : 0) / 2) + 1);
    return `${fen} ${turnChar} ${castling} - 0 ${fullMove}`;
}

let sfWorker = null;
let sfReady = false;
let sfPendingCallback = null;

function initStockfishWorker() {
    if (sfWorker) return sfWorker;
    try {
        sfWorker = new Worker('stockfish.js');
        sfWorker.onmessage = function(e) {
            const line = typeof e.data === 'string' ? e.data : '';
            if (line === 'uciok' || line === 'readyok') {
                sfReady = true;
            } else if (line.startsWith('bestmove ')) {
                const parts = line.split(/\s+/);
                const uciMove = parts[1];
                const cb = sfPendingCallback;
                sfPendingCallback = null;
                if (cb) cb(uciMove);
            }
        };
        sfWorker.onerror = function(err) {
            console.warn('Stockfish worker error:', err);
            const cb = sfPendingCallback;
            sfPendingCallback = null;
            if (cb) cb(null);
        };
        sfWorker.postMessage('uci');
        sfWorker.postMessage('isready');
    } catch (err) {
        console.warn('Could not start Stockfish Web Worker:', err);
        sfWorker = null;
    }
    return sfWorker;
}

function resetStockfishGame() {
    sfPendingCallback = null;
    if (sfWorker) {
        sfWorker.postMessage('stop');
        sfWorker.postMessage('ucinewgame');
        sfWorker.postMessage('isready');
    }
}

function make2PlayerAIMove() {
    if (isGameOver || isGamePaused || turn !== botSide) return;
    const allMoves = getAllLegalMoves(botSide, board);
    if (allMoves.length === 0) return;

    const worker = initStockfishWorker();
    if (!worker) {
        const fallback = allMoves[Math.floor(Math.random() * allMoves.length)];
        execute2PlayerMove(fallback.from, fallback.to);
        return;
    }

    const sfConfig = getEloRankInfo(aiElo);

    const fen = boardToFen(board, botSide);
    let sfHandled = false;
    const sfFallbackTimer = setTimeout(() => {
        if (sfHandled || isGameOver || isGamePaused || turn !== botSide) return;
        sfHandled = true;
        sfPendingCallback = null;
        const fallback = allMoves[Math.floor(Math.random() * allMoves.length)];
        execute2PlayerMove(fallback.from, fallback.to);
    }, 1500);

    sfPendingCallback = (uciMove) => {
        if (sfHandled) return;
        sfHandled = true;
        clearTimeout(sfFallbackTimer);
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
        const finalMove = chosen || allMoves[Math.floor(Math.random() * allMoves.length)];
        execute2PlayerMove(finalMove.from, finalMove.to, promo);
    };

    worker.postMessage(`setoption name Skill Level value ${sfConfig.skill}`);
    worker.postMessage(`position fen ${fen}`);
    worker.postMessage(`go depth ${sfConfig.depth} movetime ${sfConfig.movetime}`);
}

function addMoveHistoryNotation(from, to, piece, isCapture) {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    const pLetter = piece.type === 'p' ? '' : piece.type.toUpperCase();
    const dest = `${files[to.c]}${ranks[to.r]}`;
    const notation = isCapture ? (pLetter ? `${pLetter}x${dest}` : `${files[from.c]}x${dest}`) : `${pLetter}${dest}`;
    
    moveHistoryNotation.push(notation);
    renderMoveHistoryChips();

    // Check for 10 identical moves (5 repetitions of the same 2-ply cycle)
    const len = moveHistoryNotation.length;
    if (len >= 10 && !isGameOver) {
        const isTenIdentical =
            moveHistoryNotation[len - 1] === moveHistoryNotation[len - 5] &&
            moveHistoryNotation[len - 2] === moveHistoryNotation[len - 6] &&
            moveHistoryNotation[len - 5] === moveHistoryNotation[len - 9] &&
            moveHistoryNotation[len - 6] === moveHistoryNotation[len - 10];
        if (isTenIdentical) {
            const drawModalEl = document.getElementById('draw-modal');
            const drawDescEl = document.getElementById('draw-modal-desc');
            if (drawDescEl) drawDescEl.textContent = '10 identical moves detected! Would you like to declare a Draw?';
            if (drawModalEl) drawModalEl.classList.remove('hidden');
            showToast('🤝 10 identical moves! You can declare a Draw.', 'info', 5000);
        }
    }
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
    
    // Sort captured pieces by value descending (Q -> R -> B -> N -> P)
    const sortPieces = (a, b) => (PIECE_VALUES[b.type] || 0) - (PIECE_VALUES[a.type] || 0);
    const whiteCapturedSorted = [...captured.white].sort(sortPieces);
    const blackCapturedSorted = [...captured.black].sort(sortPieces);
    
    const capWhite = document.getElementById('captured-by-white');
    const capBlack = document.getElementById('captured-by-black');
    if (capWhite) {
        capWhite.innerHTML = whiteCapturedSorted.map(p => `<div class="captured-piece-mini">${getPieceSvg('black', p.type)}</div>`).join('');
    }
    if (capBlack) {
        capBlack.innerHTML = blackCapturedSorted.map(p => `<div class="captured-piece-mini">${getPieceSvg('white', p.type)}</div>`).join('');
    }
    
    // Material advantage calculation
    const whiteScore = captured.white.reduce((acc, p) => acc + (PIECE_VALUES[p.type] || 0), 0);
    const blackScore = captured.black.reduce((acc, p) => acc + (PIECE_VALUES[p.type] || 0), 0);
    const diff = whiteScore - blackScore;
    
    const advWhite = document.getElementById('advantage-white');
    const advBlack = document.getElementById('advantage-black');
    if (advWhite && advBlack) {
        if (diff > 0) {
            advWhite.textContent = `+${diff}`;
            advWhite.classList.remove('hidden');
            advBlack.classList.add('hidden');
        } else if (diff < 0) {
            advBlack.textContent = `+${Math.abs(diff)}`;
            advBlack.classList.remove('hidden');
            advWhite.classList.add('hidden');
        } else {
            advWhite.classList.add('hidden');
            advBlack.classList.add('hidden');
        }
    }
    
    const clkW = document.getElementById('clock-white');
    const clkB = document.getElementById('clock-black');
    if (clkW) clkW.classList.toggle('active', turn === 'white' && matchClockLimit > 0);
    if (clkB) clkB.classList.toggle('active', turn === 'black' && matchClockLimit > 0);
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
        playerProfile.playTimeSeconds = (playerProfile.playTimeSeconds || 0) + 1;
        clockTimes[turn]--;
        updateClockDisplay();
        
        if (clockTimes[turn] <= 0) {
            stopClock();
            isGameOver = true;
            const winner = turn === 'white' ? 'black' : 'white';
            const winnerName = playerNames[winner];
            showGameOverModal(`Time expired! ${winnerName} wins on time!`, winnerName);
            audio.defeat();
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
    
    const format = t => {
        const m = Math.floor(Math.max(0, t) / 60);
        const s = Math.max(0, t) % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };
    const tw = document.getElementById('time-white');
    const tb = document.getElementById('time-black');
    if (tw) tw.textContent = format(clockTimes.white);
    if (tb) tb.textContent = format(clockTimes.black);
}

// Pause and Resume APIs for Android lifecycle and UI
function pauseGame() {
    isGamePaused = true;
    stopClock();
    if (aiMoveTimeout) {
        clearTimeout(aiMoveTimeout);
        aiMoveTimeout = null;
    }
    const banner = document.getElementById('turn-message');
    if (banner && isMatchActive && (currentTab === 'arena' || currentTab === 'battle')) {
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
        aiMoveTimeout = setTimeout(make2PlayerAIMove, 400);
    }
}

function handleAndroidBack() {
    // If an overlay modal is active, close it
    const openModal = document.querySelector('.modal-overlay:not(.hidden)');
    if (openModal) {
        openModal.classList.add('hidden');
        if (openModal.id === 'pause-modal') resumeGame();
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
        pauseGame();
    } else if (isMatchActive && !isGameOver && (currentTab === 'arena' || currentTab === 'battle')) {
        resumeGame();
    }
});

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

function fenToBoard(fen) {
    const b = Array(8).fill(null).map(() => Array(8).fill(null));
    const parts = fen.trim().split(/\s+/)[0].split('/');
    for (let r = 0; r < 8; r++) {
        let c = 0;
        const rowStr = parts[r];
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
    return b;
}

// 5 VERIFIED TIERED PUZZLE POOLS FOR DAILY CALENDAR ROTATION & PRACTICE MODE
const PUZZLE_POOL_1 = [
    {
        id: "m1_backrank_a",
        title: "Back-Rank Corridor",
        category: "Back-Rank",
        difficulty: "Mate in 1",
        level: "Easy",
        turn: "⚪ White to move — Find Checkmate in 1",
        fen: "6k1/5ppp/8/8/8/8/8/R6K w - - 0 1",
        moves: [{ from: coordToRC("a1"), to: coordToRC("a8") }],
        hints: [
            "Look for a Rook move.",
            "Look at the opponent's weak back rank.",
            "Think about whether the enemy King has any escape squares behind its pawns."
        ],
        points: 25
    },
    {
        id: "m1_scholars",
        title: "Scholar's Strike",
        category: "Scholar's",
        difficulty: "Mate in 1",
        level: "Easy",
        turn: "⚪ White to move — Find Checkmate in 1",
        fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1",
        moves: [{ from: coordToRC("f3"), to: coordToRC("f7") }],
        hints: [
            "Look for a Queen move.",
            "Consider your opponent's weakest pawn near the King.",
            "Your Bishop and Queen are already aiming at the same target."
        ],
        points: 25
    },
    {
        id: "m1_smothered",
        title: "Smothered Ambush",
        category: "Smothered",
        difficulty: "Mate in 1",
        level: "Easy",
        turn: "⚪ White to move — Find Checkmate in 1",
        fen: "6rk/6pp/8/4N3/8/8/8/7K w - - 0 1",
        moves: [{ from: coordToRC("e5"), to: coordToRC("f7") }],
        hints: [
            "Look for a Knight move.",
            "Notice how the enemy King is boxed in by its own pieces.",
            "Look for a possible check that cannot be captured or blocked."
        ],
        points: 25
    },
    {
        id: "m1_arabian",
        title: "Arabian Corner Net",
        category: "Arabian",
        difficulty: "Mate in 1",
        level: "Easy",
        turn: "⚪ White to move — Find Checkmate in 1",
        fen: "7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1",
        moves: [{ from: coordToRC("b7"), to: coordToRC("h7") }],
        hints: [
            "Look for a Rook move.",
            "Your Knight is already controlling key escape squares around the King.",
            "Think about how your Rook and Knight can work together right next to the enemy King."
        ],
        points: 25
    },
    {
        id: "m1_anastasia",
        title: "Anastasia's Corridor",
        category: "Anastasia",
        difficulty: "Mate in 1",
        level: "Easy",
        turn: "⚪ White to move — Find Checkmate in 1",
        fen: "7k/4N1pp/8/8/R7/8/8/6K1 w - - 0 1",
        moves: [{ from: coordToRC("a4"), to: coordToRC("a8") }],
        hints: [
            "Look for a Rook move.",
            "Your Knight is guarding important escape squares on the kingside.",
            "Look at the open back rank for a decisive check."
        ],
        points: 25
    },
    {
        id: "m1_lawn_mower",
        title: "Double Rook Finish",
        category: "Lawn Mower",
        difficulty: "Mate in 1",
        level: "Easy",
        turn: "⚪ White to move — Find Checkmate in 1",
        fen: "7k/R7/1R6/8/8/8/8/7K w - - 0 1",
        moves: [{ from: coordToRC("b6"), to: coordToRC("b8") }],
        hints: [
            "Look for a Rook move.",
            "One of your Rooks is already cutting off the 7th rank.",
            "Use your other Rook to seal the remaining rank."
        ],
        points: 25
    }
];

const PUZZLE_POOL_2 = [
    {
        id: "m1_epaulette",
        title: "Epaulette Squeeze",
        category: "Epaulette",
        difficulty: "Mate in 1",
        level: "Medium",
        turn: "⚪ White to move — Find Checkmate in 1",
        fen: "3rkr2/3p1p2/8/3Q4/8/8/8/7K w - - 0 1",
        moves: [{ from: coordToRC("d5"), to: coordToRC("e5") }],
        hints: [
            "Look for a Queen move.",
            "Notice how the opponent's Rooks block the King's sideways escape.",
            "Look for a central check along the file."
        ],
        points: 25
    },
    {
        id: "m1_bodens_move",
        title: "Boden's Criss-Cross",
        category: "Boden's",
        difficulty: "Mate in 1",
        level: "Medium",
        turn: "⚪ White to move — Find Checkmate in 1",
        fen: "2kr4/3p4/8/1B6/5B2/8/8/7K w - - 0 1",
        moves: [{ from: coordToRC("b5"), to: coordToRC("a6") }],
        hints: [
            "Look for a Bishop move.",
            "Your other Bishop is already slicing across a key diagonal.",
            "Think about criss-crossing both Bishops against the enemy King."
        ],
        points: 25
    },
    {
        id: "m1_corner_kiss",
        title: "Corner Queen Net",
        category: "Queen Net",
        difficulty: "Mate in 1",
        level: "Medium",
        turn: "⚪ White to move — Find Checkmate in 1",
        fen: "7k/5P1p/8/8/8/8/8/6QK w - - 0 1",
        moves: [{ from: coordToRC("g1"), to: coordToRC("g8") }],
        hints: [
            "Look for a Queen move.",
            "Your advanced pawn is taking away an important escape square.",
            "Look for a back-rank check supported by your pawn."
        ],
        points: 25
    },
    {
        id: "m1_balestra",
        title: "Bishop & Queen Net",
        category: "Balestra",
        difficulty: "Mate in 1",
        level: "Medium",
        turn: "⚪ White to move — Find Checkmate in 1",
        fen: "k7/2B5/8/8/8/8/8/1Q5K w - - 0 1",
        moves: [{ from: coordToRC("b1"), to: coordToRC("b8") }],
        hints: [
            "Look for a Queen move.",
            "Your Bishop is already guarding a key square next to the cornered King.",
            "Deliver a supported check along the edge of the board."
        ],
        points: 25
    },
    {
        id: "m1_rook_exchange_mate",
        title: "Back-Rank Capture",
        category: "Back-Rank",
        difficulty: "Mate in 1",
        level: "Medium",
        turn: "⚪ White to move — Find Checkmate in 1",
        fen: "3r2k1/5ppp/8/8/8/8/8/3R3K w - - 0 1",
        moves: [{ from: coordToRC("d1"), to: coordToRC("d8") }],
        hints: [
            "Look for a Rook move.",
            "Consider capturing the defender on the back rank.",
            "Think about whether the enemy King has any air behind its pawns."
        ],
        points: 25
    },
    {
        id: "m1_backrank_queen",
        title: "Queen Infiltration",
        category: "Back-Rank",
        difficulty: "Mate in 1",
        level: "Medium",
        turn: "⚪ White to move — Find Checkmate in 1",
        fen: "k7/pp6/8/8/8/8/8/2Q4K w - - 0 1",
        moves: [{ from: coordToRC("c1"), to: coordToRC("c8") }],
        hints: [
            "Look for a Queen move.",
            "Look at the opponent's trapped King behind its own pawns.",
            "Look for a possible check along the open file to the back rank."
        ],
        points: 25
    }
];

const PUZZLE_POOL_3 = [
    {
        id: "m2_kinghunt",
        title: "King Hunt Finish",
        category: "King Hunt",
        difficulty: "Mate in 2",
        level: "Hard",
        turn: "⚪ White to move — Find Checkmate in 2",
        fen: "6k1/5ppp/8/6N1/2B5/5Q2/8/7K w - - 0 1",
        moves: [
            { from: coordToRC("f3"), to: coordToRC("f7") },
            { from: coordToRC("g8"), to: coordToRC("h8") },
            { from: coordToRC("f7"), to: coordToRC("g8") }
        ],
        hints: [
            "Your Queen, Bishop, and Knight are all aimed toward the enemy King.",
            "Look for a forcing check that drives the King into the corner.",
            "Think about how your Bishop and Knight can support a close-range Queen finish."
        ],
        points: 50
    },
    {
        id: "m2_bishopdeflect",
        title: "Bishop-Queen Deflection",
        category: "Deflection",
        difficulty: "Mate in 2",
        level: "Hard",
        turn: "⚪ White to move — Find Checkmate in 2",
        fen: "4r1k1/5ppp/8/8/2B5/5Q2/8/4R2K w - - 0 1",
        moves: [
            { from: coordToRC("f3"), to: coordToRC("f7") },
            { from: coordToRC("g8"), to: coordToRC("h8") },
            { from: coordToRC("f7"), to: coordToRC("e8") }
        ],
        hints: [
            "Look for a Queen move to start the attack.",
            "Your Bishop supports a forcing check near the King.",
            "Once the King steps aside, look at the undefended back-rank piece."
        ],
        points: 50
    },
    {
        id: "m2_doublerook",
        title: "Double Rook Decoy",
        category: "Deflection",
        difficulty: "Mate in 2",
        level: "Hard",
        turn: "⚪ White to move — Find Checkmate in 2",
        fen: "r3r1k1/3Q1ppp/8/8/8/8/8/4R2K w - - 0 1",
        moves: [
            { from: coordToRC("e1"), to: coordToRC("e8") },
            { from: coordToRC("a8"), to: coordToRC("e8") },
            { from: coordToRC("d7"), to: coordToRC("e8") }
        ],
        hints: [
            "Consider whether a Rook sacrifice could help.",
            "Look at the defenders guarding the enemy back rank.",
            "Think about deflecting a defender so your Queen can follow up."
        ],
        points: 50
    }
];

const PUZZLE_POOL_4 = [
    {
        id: "m2_overload",
        title: "Battery Overload",
        category: "Overload",
        difficulty: "Mate in 2",
        level: "Hard",
        turn: "⚪ White to move — Find Checkmate in 2",
        fen: "2r1r1k1/5ppp/8/8/8/8/4QPPP/4R2K w - - 0 1",
        moves: [
            { from: coordToRC("e2"), to: coordToRC("e8") },
            { from: coordToRC("c8"), to: coordToRC("e8") },
            { from: coordToRC("e1"), to: coordToRC("e8") }
        ],
        hints: [
            "Look at your Queen and Rook lined up on the same file.",
            "Consider whether a sacrifice could overload the back-rank defenders.",
            "Lead with the piece that lets your second heavy piece deliver the final blow."
        ],
        points: 50
    },
    {
        id: "m2_anastasia_sac",
        title: "Anastasia Sacrifice",
        category: "Anastasia",
        difficulty: "Mate in 2",
        level: "Hard",
        turn: "⚪ White to move — Find Checkmate in 2",
        fen: "7k/4N1pp/8/8/R6Q/8/8/7K w - - 0 1",
        moves: [
            { from: coordToRC("h4"), to: coordToRC("h7") },
            { from: coordToRC("h8"), to: coordToRC("h7") },
            { from: coordToRC("a4"), to: coordToRC("h4") }
        ],
        hints: [
            "Think about attacking the opponent's King by breaking open its pawn shield.",
            "Consider whether a Queen sacrifice could force the King onto an open file.",
            "Your Knight controls the escape squares while your Rook waits to swing across."
        ],
        points: 50
    },
    {
        id: "m2_flank_battery",
        title: "Flank Battery Deflection",
        category: "Deflection",
        difficulty: "Mate in 2",
        level: "Hard",
        turn: "⚪ White to move — Find Checkmate in 2",
        fen: "1r2r1k1/5ppp/8/8/8/8/4QPPP/4R2K w - - 0 1",
        moves: [
            { from: coordToRC("e2"), to: coordToRC("e8") },
            { from: coordToRC("b8"), to: coordToRC("e8") },
            { from: coordToRC("e1"), to: coordToRC("e8") }
        ],
        hints: [
            "Notice how your Queen and Rook form a battery.",
            "Consider whether a sacrifice on the back rank lures away a defender.",
            "Follow up with your remaining heavy piece."
        ],
        points: 50
    }
];

const PUZZLE_POOL_5 = [
    {
        id: "m3_battery_dualrook",
        title: "Dual Rook Battery",
        category: "Overload",
        difficulty: "Mate in 3",
        level: "Expert",
        turn: "⚪ White to move — Find Checkmate in 3",
        fen: "5rk1/5ppp/8/8/2B5/8/8/3R1R1K w - - 0 1",
        moves: [
            { from: coordToRC("c4"), to: coordToRC("f7") },
            { from: coordToRC("f8"), to: coordToRC("f7") },
            { from: coordToRC("d1"), to: coordToRC("d8") },
            { from: coordToRC("f7"), to: coordToRC("f8") },
            { from: coordToRC("d8"), to: coordToRC("f8") }
        ],
        hints: [
            "Your Bishop could be important here to start the combination.",
            "Consider whether a sacrifice can lure the defending Rook away from the back rank.",
            "Look for a back-rank check once the defender is distracted."
        ],
        points: 75
    },
    {
        id: "m3_philidor_hunt",
        title: "Philidor Smothered Clearance",
        category: "Philidor",
        difficulty: "Mate in 3",
        level: "Expert",
        turn: "⚪ White to move — Find Checkmate in 3",
        fen: "5rk1/5ppp/8/6N1/2B5/1Q6/8/7K w - - 0 1",
        moves: [
            { from: coordToRC("c4"), to: coordToRC("f7") },
            { from: coordToRC("g8"), to: coordToRC("h8") },
            { from: coordToRC("f7"), to: coordToRC("g8") },
            { from: coordToRC("f8"), to: coordToRC("g8") },
            { from: coordToRC("g5"), to: coordToRC("f7") }
        ],
        hints: [
            "Look for a forcing Bishop check first.",
            "Think about how a clearance sacrifice can trap the enemy King in the corner.",
            "Look for a Knight finish once the King's escape is completely blocked."
        ],
        points: 75
    }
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

function getExtraPuzzleUnlockedStorageKey() {
    const dateStr = getTodayKolkataDateStr();
    const userKey = getCurrentUserStorageKey();
    return `electro_extra_puzzle_unlocked_${userKey}_${dateStr}`;
}

function isExtraPuzzleUnlockedToday() {
    try {
        return localStorage.getItem(getExtraPuzzleUnlockedStorageKey()) === '1';
    } catch (e) {
        return false;
    }
}

function unlockExtraDailyPuzzleToday() {
    try {
        localStorage.setItem(getExtraPuzzleUnlockedStorageKey(), '1');
        PUZZLES = getDailyPuzzlesForToday();
        currentPuzzleIdx = 5;
        pzMode = 'daily';
        pzCurrentStep = 0;
        pzHintLevel = 0;
        renderCurrentPuzzle();
        if (typeof fbLogEvent === 'function') fbLogEvent('extra_daily_puzzle_unlocked');
    } catch (e) {}
}

function getDailyPuzzlesForToday(customDateStr = null) {
    const dateStr = customDateStr || getTodayKolkataDateStr();
    const parts = dateStr.split('-');
    const year = parseInt(parts[0], 10) || 2026;
    const month = parseInt(parts[1], 10) || 11;
    const day = parseInt(parts[2], 10) || 22;
    // Sequential calendar day seed guaranteed to change every single day
    const daySeq = (year * 366) + (month * 31) + day;

    const p1 = PUZZLE_POOL_1[(daySeq * 7) % PUZZLE_POOL_1.length];
    const p2 = PUZZLE_POOL_2[(daySeq * 11) % PUZZLE_POOL_2.length];
    const p3 = PUZZLE_POOL_3[(daySeq * 13) % PUZZLE_POOL_3.length];
    const p4 = PUZZLE_POOL_4[(daySeq * 17) % PUZZLE_POOL_4.length];
    const p5 = PUZZLE_POOL_5[(daySeq * 19) % PUZZLE_POOL_5.length];

    const list = [p1, p2, p3, p4, p5];
    if (isExtraPuzzleUnlockedToday()) {
        const usedIds = new Set(list.map(p => p.id));
        const bonusPool = ALL_PUZZLES_DB.filter(p => !usedIds.has(p.id));
        const p6 = bonusPool.length > 0 ? bonusPool[(daySeq * 23) % bonusPool.length] : PUZZLE_POOL_5[(daySeq + 1) % PUZZLE_POOL_5.length];
        list.push({ ...p6, title: `Bonus #6: ${p6.title}` });
    }
    return list;
}

let PUZZLES = getDailyPuzzlesForToday();
let pzCurrentStep = 0; // Tracks multi-move step index
let pzHintLevel = 0;   // Tracks progressive contextual hint index (0..2)
let pzMode = 'daily';  // 'daily' | 'practice'
let pzPracticeDiff = 'all';
let pzPracticePool = [...ALL_PUZZLES_DB];
let pzPracticeIdx = 0;
let lastPracticePuzzleId = null;

function selectRandomPracticePuzzle(diff = pzPracticeDiff) {
    pzPracticeDiff = diff;
    let pool = diff === 'all'
        ? ALL_PUZZLES_DB
        : ALL_PUZZLES_DB.filter(p => p.level === diff);
    if (pool.length === 0) pool = ALL_PUZZLES_DB;

    // Avoid immediate repetition when multiple puzzles exist
    let candidates = pool.length > 1
        ? pool.filter(p => p.id !== lastPracticePuzzleId)
        : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    pzPracticePool = pool;
    pzPracticeIdx = pool.findIndex(p => p.id === chosen.id);
    if (pzPracticeIdx < 0) pzPracticeIdx = 0;
    lastPracticePuzzleId = chosen.id;
    pzCurrentStep = 0;
    pzHintLevel = 0;
}

function getActivePuzzle() {
    if (pzMode === 'practice') {
        return pzPracticePool[pzPracticeIdx] || ALL_PUZZLES_DB[0];
    }
    PUZZLES = getDailyPuzzlesForToday();
    return PUZZLES[currentPuzzleIdx];
}

function getCurrentUserStorageKey() {
    return (playerProfile && playerProfile.userId) ? playerProfile.userId.toLowerCase().trim() : 'guest';
}

function getDailyPuzzleStorageKey() {
    const dateStr = getTodayKolkataDateStr();
    const userKey = getCurrentUserStorageKey();
    return `electro_daily_puzzles_${userKey}_${dateStr}`;
}

function getCompletedPuzzlesToday() {
    try {
        const key = getDailyPuzzleStorageKey();
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        return [];
    }
}

function isPuzzleCompletedToday(idx) {
    const completed = getCompletedPuzzlesToday();
    return completed.includes(idx);
}

function markPuzzleCompletedToday(idx) {
    try {
        const key = getDailyPuzzleStorageKey();
        const completed = getCompletedPuzzlesToday();
        if (!completed.includes(idx)) {
            completed.push(idx);
            localStorage.setItem(key, JSON.stringify(completed));
            playerProfile.puzzles = (playerProfile.puzzles || 0) + 1;
            const pz = PUZZLES[idx];
            if (pz && pz.points) {
                playerProfile.points = (playerProfile.points || 0) + pz.points;
            }
            saveProfile();
            refreshDailyPuzzlesUI();
            if (completed.length === PUZZLES.length) {
                updatePuzzleStreakOnCompletion();
            }
            renderMainMenuUI();
        }
    } catch (e) {}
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

function refreshDailyPuzzlesUI() {
    renderPuzzleProgressPills();
    renderPuzzleStreak();
    renderCurrentPuzzle();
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
    if (streakSubEl) {
        if (completedList.length === PUZZLES.length) {
            streakSubEl.innerHTML = '🔥 All 5 daily puzzles cleared today! Streak safely secured.';
        } else {
            const left = PUZZLES.length - completedList.length;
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
            currentPuzzleIdx = idx;
            pzCurrentStep = 0;
            pzHintLevel = 0;
            renderCurrentPuzzle();
        });
        
        container.appendChild(pill);
    });
}

function renderCurrentPuzzle() {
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
    if (unlockExtraCard) {
        const alreadyUnlocked = isExtraPuzzleUnlockedToday();
        unlockExtraCard.classList.toggle('hidden', pzMode !== 'daily' || alreadyUnlocked);
        if (pzMode === 'daily' && !alreadyUnlocked) {
            const freeSolved = Math.min(5, completedList.length);
            const ready = freeSolved >= 5;
            if (unlockExtraTitle) {
                unlockExtraTitle.textContent = ready
                    ? '🎁 Unlock 1 Extra Bonus Puzzle'
                    : `🔒 Bonus Puzzle #6 (${freeSolved}/5 Free Solved)`;
            }
            if (unlockExtraDesc) {
                unlockExtraDesc.textContent = ready
                    ? 'You solved all 5 free daily puzzles! Watch a rewarded Google Ad to unlock Puzzle #6 today.'
                    : `Solve all 5 free daily puzzles first (${5 - freeSolved} left), then watch a rewarded Google Ad to unlock 1 extra puzzle today.`;
            }
            if (unlockExtraBtn) {
                unlockExtraBtn.disabled = !ready;
                unlockExtraBtn.textContent = ready ? '🎬 Watch Ad & Unlock' : `🔒 ${freeSolved}/5 Solved`;
            }
        }
    }
    
    if (feedbackEl) {
        if (pzMode === 'daily' && completedList.length === PUZZLES.length && isCompleted) {
            feedbackEl.innerHTML = '<span style="color:#22c55e;">🏆 All 5 Daily Puzzles Solved Today! You can still replay from the starting position.</span>';
        } else if (isCompleted) {
            feedbackEl.innerHTML = '<span style="color:#22c55e;">✅ Solved Today! Replay from the starting position anytime.</span>';
        } else {
            feedbackEl.textContent = '';
        }
    }
    
    turnText.textContent = pz.turn;
    boardEl.innerHTML = '';
    
    // ALWAYS initialize the visible board from the original unsolved puzzle starting FEN!
    // Never reveal or pre-play the solution position when opening a puzzle.
    pzCurrentStep = 0;
    pzHintLevel = 0;
    let pzBoard = fenToBoard(pz.fen);
    
    let pzSelected = null;
    let isProcessingReply = false;
    let isSolvedThisSession = false;
    
    function drawPzBoard() {
        boardEl.innerHTML = '';
        const pzLegalMoves = (pzSelected && typeof getLegalMoves === 'function')
            ? getLegalMoves(pzSelected.r, pzSelected.c, pzBoard)
            : [];
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const sq = document.createElement('div');
                const isLight = (r + c) % 2 === 0;
                sq.className = `square ${isLight ? 'light' : 'dark'}`;
                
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
                    if (!isSolvedThisSession && !isProcessingReply && piece.color === 'white') {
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
                        if (targetPiece && targetPiece.color === 'white') {
                            pzSelected = { r: targetR, c: targetC };
                            drawPzBoard();
                            return;
                        }

                        // Validate legal chess move before checking against solution
                        const legalMoves = typeof getLegalMoves === 'function'
                            ? getLegalMoves(pzSelected.r, pzSelected.c, pzBoard)
                            : [];
                        const isLegalChessMove = legalMoves.some(m => m.r === targetR && m.c === targetC);
                        if (!isLegalChessMove) {
                            showToast('⚠️ Illegal chess move! Choose a legal move.', 'warning');
                            pzSelected = null;
                            drawPzBoard();
                            return;
                        }
                        
                        const expectedMove = pz.moves[pzCurrentStep];
                        if (expectedMove &&
                            pzSelected.r === expectedMove.from.r && pzSelected.c === expectedMove.from.c &&
                            targetR === expectedMove.to.r && targetC === expectedMove.to.c) {
                            
                            // User move is correct!
                            pzBoard[targetR][targetC] = pzBoard[pzSelected.r][pzSelected.c];
                            pzBoard[pzSelected.r][pzSelected.c] = null;
                            pzSelected = null;
                            pzCurrentStep++;
                            
                            // Check if puzzle is now fully solved
                            if (pzCurrentStep >= pz.moves.length) {
                                isSolvedThisSession = true;
                                drawPzBoard();
                                if (pzMode === 'daily') {
                                    markPuzzleCompletedToday(currentPuzzleIdx);
                                } else {
                                    playerProfile.puzzles = (playerProfile.puzzles || 0) + 1;
                                    playerProfile.points = (playerProfile.points || 0) + (pz.points || 25);
                                    saveProfile();
                                }
                                audio.victory();
                                triggerHaptic('victory');
                                if (feedbackEl) {
                                    feedbackEl.innerHTML = `<span style="color:#22c55e;">🎉 Checkmate! Solved (+${pz.points || 25} pts).</span>`;
                                }
                                showToast(`🎉 Checkmate! Puzzle Solved! (+${pz.points || 25} pts)`, 'success');
                                return;
                            }
                            
                            // Opponent has a forced reply move
                            audio.move();
                            triggerHaptic('move');
                            drawPzBoard();
                            isProcessingReply = true;
                            if (feedbackEl) feedbackEl.innerHTML = '<span style="color:var(--primary);">⚡ Great move! Opponent responding...</span>';
                            
                            setTimeout(() => {
                                const oppMove = pz.moves[pzCurrentStep];
                                if (oppMove && pzBoard[oppMove.from.r] && pzBoard[oppMove.from.r][oppMove.from.c]) {
                                    pzBoard[oppMove.to.r][oppMove.to.c] = pzBoard[oppMove.from.r][oppMove.from.c];
                                    pzBoard[oppMove.from.r][oppMove.from.c] = null;
                                }
                                pzCurrentStep++;
                                audio.move();
                                triggerHaptic('check');
                                isProcessingReply = false;
                                if (feedbackEl) feedbackEl.innerHTML = '<span style="color:var(--yellow);">⚪ Your turn! Continue the combination.</span>';
                                drawPzBoard();
                            }, 500);

                        } else {
                            showToast('❌ Incorrect move. Try another tactical idea!', 'error');
                            if (feedbackEl) feedbackEl.innerHTML = '<span style="color:#ef4444;">❌ Not the strongest move — board reset. Use Hint for strategic guidance.</span>';
                            audio.defeat();
                            triggerHaptic('check');
                            pzSelected = null;
                            pzCurrentStep = 0;
                            pzBoard = fenToBoard(pz.fen);
                            drawPzBoard();
                        }
                    } else {
                        const curPiece = pzBoard[targetR][targetC];
                        if (curPiece && curPiece.color === 'white') {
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

    if (avatarEl) avatarEl.textContent = playerProfile.avatar || '👑';
    if (nameEl) nameEl.textContent = playerProfile.name || 'Player';
    if (userIdEl) userIdEl.textContent = `@${playerProfile.userId || 'player'}`;
    if (joinedEl) joinedEl.textContent = `Member Since: ${playerProfile.joinedDate || 'Nov 22, 2026'}`;
    
    if (ratingEl) ratingEl.textContent = playerProfile.rating || 1200;
    if (pointsEl) pointsEl.textContent = playerProfile.points || 0;
    
    const streakData = getPuzzleStreakData();
    if (streakEl) streakEl.textContent = `🔥 ${streakData.streak || 0}`;
    
    if (winrateEl) {
        const m = playerProfile.matches || 0;
        const w = playerProfile.wins || 0;
        winrateEl.textContent = m > 0 ? `${Math.round((w / m) * 100)}%` : '0%';
    }

    if (dateLabelEl) {
        const todayStr = getTodayKolkataDateStr();
        const d = new Date(todayStr + "T00:00:00");
        dateLabelEl.textContent = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    }

    if (dailyPillsEl) {
        const completed = getCompletedPuzzlesToday();
        dailyPillsEl.innerHTML = '';
        for (let i = 0; i < 5; i++) {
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

    if (accUserId) accUserId.textContent = playerProfile.userId ? `@${playerProfile.userId}` : 'Guest (Not Linked)';
    if (accShowName) accShowName.textContent = playerProfile.name || 'Guest';
    
    if (accEmail) {
        accEmail.textContent = playerProfile.email || 'No email linked';
    }
    if (emailBadge) {
        emailBadge.textContent = playerProfile.emailVerified ? '✅ Verified' : '⚠️ Unverified';
        emailBadge.className = playerProfile.emailVerified ? 'badge-verified' : 'auth-status-badge unverified';
    }
    const showEmailActions = !!(playerProfile.userId && playerProfile.email && !playerProfile.emailVerified);
    if (resendEmailBtn) resendEmailBtn.classList.toggle('hidden', !showEmailActions);
    if (refreshEmailBtn) refreshEmailBtn.classList.toggle('hidden', !showEmailActions);

    if (accJoined) accJoined.textContent = playerProfile.joinedDate || 'Today';
    if (syncStatus) {
        syncStatus.textContent = playerProfile.userId ? '🟢 Active • Multi-Device Ready' : '🟡 Local Only • Link Account to Sync';
    }

    syncSettingsCheckboxes();
}

// =========================================================
// 6. NAVIGATION & TAB SWITCHING
// =========================================================

function switchTab(tabId) {
    currentTab = tabId;
    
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
    ['modal-sound-toggle', 'pref-sound-toggle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = electroSettings.sound;
    });
    ['modal-vibrate-toggle', 'pref-vibrate-toggle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = electroSettings.vibration;
    });
    ['modal-coords-toggle', 'pref-coords-toggle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = electroSettings.coords;
    });
    ['modal-eval-toggle', 'pref-eval-toggle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = electroSettings.evalBar;
    });
    const evalWrapper = document.getElementById('eval-bar-wrapper');
    if (evalWrapper) evalWrapper.style.display = electroSettings.evalBar ? 'flex' : 'none';
    audio.enabled = electroSettings.sound;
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

function openAuthModal(defaultTab = 'register') {
    const authModal = document.getElementById('auth-modal');
    if (!authModal) return;
    if (window.AndroidBridge && typeof window.AndroidBridge.hideBannerAd === 'function') {
        window.AndroidBridge.hideBannerAd();
    }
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
            const orientSec = document.getElementById('home-orientation-section');
            if (orientSec) orientSec.style.gridColumn = '';
        });
        modeLocalBtn.addEventListener('click', () => {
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
            const orientSec = document.getElementById('home-orientation-section');
            if (orientSec) orientSec.style.gridColumn = '';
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
                if (startBtnRow) startBtnRow.classList.add('hidden');
                const orientSec = document.getElementById('home-orientation-section');
                if (orientSec) orientSec.style.gridColumn = '2';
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
    const eloSlider = document.getElementById('ai-elo-slider');
    const eloDisplay = document.getElementById('ai-elo-display');
    const randomEloBtn = document.getElementById('ai-random-elo-btn');

    const updateAiEloUI = (newElo) => {
        const info = getEloRankInfo(newElo);
        aiElo = info.elo;
        difficulty = aiElo < 600 ? 1 : (aiElo < 1300 ? 2 : (aiElo < 2000 ? 3 : 4));
        localStorage.setItem('electro_ai_elo', String(aiElo));
        if (eloSlider) eloSlider.value = String(aiElo);
        if (eloDisplay) eloDisplay.textContent = `${aiElo} Elo • ${info.title}`;
    };

    if (eloSlider) {
        updateAiEloUI(aiElo);
        eloSlider.addEventListener('input', () => {
            updateAiEloUI(eloSlider.value);
        });
    }
    if (randomEloBtn) {
        randomEloBtn.addEventListener('click', () => {
            const steps = Math.floor((2800 - 100) / 100) + 1;
            const randElo = 100 + Math.floor(Math.random() * steps) * 100;
            updateAiEloUI(randElo);
            if (typeof showToast === 'function') {
                const info = getEloRankInfo(randElo);
                showToast(`🎲 Random Opponent: ${randElo} Elo (${info.title})`);
            }
        });
    }
    
        
    // COMMENCE BATTLE ⚔️ (HOME START BUTTON)
    const homeStartBtn = document.getElementById('home-start-btn');
    if (homeStartBtn) {
        homeStartBtn.addEventListener('click', () => {
            // Save player name
            const nameInput = document.getElementById('home-player-name');
            const customName = nameInput?.value?.trim();
            if (customName) {
                playerProfile.name = customName;
                saveProfile();
            refreshDailyPuzzlesUI();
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
            
            if (aiMoveTimeout) {
                clearTimeout(aiMoveTimeout);
                aiMoveTimeout = null;
            }
            
            // In vs AI mode: if it's player's turn, undo both AI and player moves
            if (gameMode === 'ai' && history.length >= 2 && turn === playerSide) {
                history.pop();
                if (moveHistoryNotation.length > 0) moveHistoryNotation.pop();
                const prev = history.pop();
                board = prev.board;
                turn = prev.turn;
                lastMove = prev.lastMove;
                captured = prev.captured;
                clockTimes = prev.clockTimes;
                if (moveHistoryNotation.length > 0) moveHistoryNotation.pop();
            } else {
                const prev = history.pop();
                board = prev.board;
                turn = prev.turn;
                lastMove = prev.lastMove;
                captured = prev.captured;
                clockTimes = prev.clockTimes;
                if (moveHistoryNotation.length > 0) moveHistoryNotation.pop();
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
            if (isGameOver || isGamePaused) return;
            const legals = getAllLegalMoves(turn, board);
            if (legals.length > 0) {
                const m = legals[Math.floor(Math.random() * legals.length)];
                activeHint = m.from;
                draw2PlayerBoard();
                audio.powerup();
                triggerHaptic('move');
                showToast('💡 Hint: Consider moving the highlighted piece!');
                setTimeout(() => {
                    activeHint = null;
                    draw2PlayerBoard();
                }, 3000);
            }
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
            if (drawModal) drawModal.classList.remove('hidden');
        });
    }
    if (drawCancelBtn) {
        drawCancelBtn.addEventListener('click', () => {
            if (drawModal) drawModal.classList.add('hidden');
        });
    }
    if (drawConfirmBtn) {
        drawConfirmBtn.addEventListener('click', () => {
            if (drawModal) drawModal.classList.add('hidden');
            if (isGameOver || isGamePaused) return;
            
            if (gameMode === 'online' && onlineRoomCode && typeof fbDb !== 'undefined' && fbDb) {
                fbDb.collection('rooms').doc(String(onlineRoomCode)).update({ drawOfferBy: onlineMySide }).catch(() => {});
                showToast('🤝 Draw offer sent to your opponent!', 'info', 4000);
                return;
            }
            if (gameMode === 'ai') {
                const vals = { p: 1, n: 3, b: 3.1, r: 5, q: 9, k: 0 };
                let score = 0;
                for (let r = 0; r < 8; r++) {
                    for (let c = 0; c < 8; c++) {
                        const p = board[r][c];
                        if (p) score += (p.color === botSide ? 1 : -1) * vals[p.type];
                    }
                }
        const info = getEloRankInfo(aiElo);
        const bot = { name: `${info.title} Bot`, rating: `${info.elo} Elo` };
                if (score <= 0.8) {
                    isGameOver = true;
                    stopClock();
                    showGameOverModal(`Draw Agreed! ${bot.name} accepted your draw offer. 🤝`, 'Draw');
                    audio.victory();
                    triggerHaptic('victory');
                    playerProfile.matches++;
                    saveProfile();
            refreshDailyPuzzlesUI();
                } else {
                    showToast(`${bot.name} declined: "I fight for checkmate!" ⚡`, 'info');
                    audio.defeat();
                    triggerHaptic('check');
                }
            } else {
                const nextPlayer = turn === 'white' ? playerNames.black : playerNames.white;
                const desc = document.getElementById('draw-respond-desc');
                if (desc) desc.textContent = `${playerNames[turn]} has offered a draw. Does ${nextPlayer} accept?`;
                if (drawRespondModal) drawRespondModal.classList.remove('hidden');
            }
        });
    }
    if (drawAcceptBtn) {
        drawAcceptBtn.addEventListener('click', () => {
            if (drawRespondModal) drawRespondModal.classList.add('hidden');
            isGameOver = true;
            stopClock();
            if (gameMode === 'online' && onlineRoomCode && typeof fbLeaveOnlineRoom === 'function') {
                fbLeaveOnlineRoom(onlineRoomCode, onlineMySide);
            }
            showGameOverModal('Draw Agreed! Both players agreed to a draw. 🤝', 'Draw');
            audio.victory();
            triggerHaptic('victory');
            playerProfile.matches++;
            saveProfile();
            refreshDailyPuzzlesUI();
        });
    }
    if (drawDeclineBtn) {
        drawDeclineBtn.addEventListener('click', () => {
            if (drawRespondModal) drawRespondModal.classList.add('hidden');
            showToast('Draw offer declined! The battle rages on ⚔️');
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
                const oppName = turn === 'white' ? playerNames.black : playerNames.white;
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
            isGameOver = true;
            stopClock();
            if (gameMode === 'online' && onlineRoomCode && typeof fbLeaveOnlineRoom === 'function') {
                fbLeaveOnlineRoom(onlineRoomCode, onlineMySide);
            }
            const winnerColor = turn === 'white' ? 'black' : 'white';
            const winnerName = playerNames[winnerColor];
            showGameOverModal(`${playerNames[turn]} resigned! ${winnerName} claims victory!`, winnerName);
            if (winnerColor === playerSide) {
                onMatchConcluded('win', playerNames[turn === 'white' ? 'black' : 'white'], history.length);
            } else {
                onMatchConcluded('loss', playerNames[turn === 'white' ? 'black' : 'white'], history.length);
            }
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
    
    // Android Home Screen Widget Customizer & Native Sync
    const widgetCard = document.getElementById('widget-preview-card');
    const widgetTitleText = document.getElementById('wp-title-text');
    const widgetSubText = document.getElementById('wp-sub-text');
    const widgetTitleInput = document.getElementById('widget-title-input');
    const widgetSubInput = document.getElementById('widget-sub-input');
    const widgetPresetChips = document.querySelectorAll('#widget-preset-chips .widget-preset-chip');
    const widgetStyleBtns = document.querySelectorAll('#widget-style-toggle-grid button');
    const widgetSaveBtn = document.getElementById('widget-save-btn');
    const wpPlayBtn = document.getElementById('wp-play-btn');
    const wpPuzzleBtn = document.getElementById('wp-puzzle-btn');

    // Load saved widget settings
    let savedWidgetTitle = localStorage.getItem('electro_widget_title') || 'ELECTRO KING ⚡';
    let savedWidgetSub = localStorage.getItem('electro_widget_subtitle') || '⚡ Ready to Battle';
    let savedWidgetStyle = localStorage.getItem('electro_widget_style') || 'cyber';

    if (widgetTitleInput) widgetTitleInput.value = savedWidgetTitle;
    if (widgetTitleText) widgetTitleText.textContent = savedWidgetTitle;
    if (widgetSubInput) widgetSubInput.value = savedWidgetSub;
    if (widgetSubText) widgetSubText.textContent = savedWidgetSub;
    if (widgetCard) widgetCard.className = `widget-preview-item style-${savedWidgetStyle}`;

    // Select active style button
    if (widgetStyleBtns.length > 0) {
        widgetStyleBtns.forEach(btn => {
            if (btn.dataset.wstyle === savedWidgetStyle) btn.classList.add('active');
            else btn.classList.remove('active');
        });
    }

    // Live Title Input
    if (widgetTitleInput) {
        widgetTitleInput.addEventListener('input', (e) => {
            const val = e.target.value.trim() || 'ELECTRO KING ⚡';
            if (widgetTitleText) widgetTitleText.textContent = val;
        });
    }

    // Live Subtitle Input
    if (widgetSubInput) {
        widgetSubInput.addEventListener('input', (e) => {
            const val = e.target.value.trim() || '⚡ Ready to Battle';
            if (widgetSubText) widgetSubText.textContent = val;
            if (widgetPresetChips.length > 0) {
                widgetPresetChips.forEach(chip => {
                    chip.classList.toggle('active', chip.dataset.preset === e.target.value);
                });
            }
        });
    }

    // Preset Chips
    if (widgetPresetChips.length > 0) {
        widgetPresetChips.forEach(chip => {
            chip.addEventListener('click', () => {
                widgetPresetChips.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                const preset = chip.dataset.preset;
                if (widgetSubInput) widgetSubInput.value = preset;
                if (widgetSubText) widgetSubText.textContent = preset;
                triggerHaptic('move');
            });
        });
    }

    // Style Selector Buttons
    if (widgetStyleBtns.length > 0) {
        widgetStyleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                widgetStyleBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                savedWidgetStyle = btn.dataset.wstyle || 'cyber';
                if (widgetCard) widgetCard.className = `widget-preview-item style-${savedWidgetStyle}`;
                triggerHaptic('move');
            });
        });
    }

    // Save and Apply to Android Widgets
    if (widgetSaveBtn) {
        widgetSaveBtn.addEventListener('click', () => {
            const title = (widgetTitleInput ? widgetTitleInput.value.trim() : '') || 'ELECTRO KING ⚡';
            const subtitle = (widgetSubInput ? widgetSubInput.value.trim() : '') || '⚡ Ready to Battle';
            const style = savedWidgetStyle || 'cyber';

            localStorage.setItem('electro_widget_title', title);
            localStorage.setItem('electro_widget_subtitle', subtitle);
            localStorage.setItem('electro_widget_style', style);

            if (window.AndroidBridge && typeof window.AndroidBridge.updateAndroidWidgets === 'function') {
                window.AndroidBridge.updateAndroidWidgets(title, subtitle, style);
            }
            showToast('⚡ Widget Settings Saved! Applied to Preview.', 'success');
            triggerHaptic('strike');
        });
    }

    // Interactive Preview Buttons
    if (wpPlayBtn) wpPlayBtn.addEventListener('click', () => switchTab('home'));
    if (wpPuzzleBtn) wpPuzzleBtn.addEventListener('click', () => switchTab('puzzles'));
    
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
    
    // Settings Checkbox Sync
    bindCheckbox('modal-sound-toggle', 'sound', () => { audio.enabled = electroSettings.sound; });
    bindCheckbox('pref-sound-toggle', 'sound', () => { audio.enabled = electroSettings.sound; });
    bindCheckbox('modal-vibrate-toggle', 'vibration');
    bindCheckbox('pref-vibrate-toggle', 'vibration');
    bindCheckbox('modal-coords-toggle', 'coords', () => draw2PlayerBoard());
    bindCheckbox('pref-coords-toggle', 'coords', () => draw2PlayerBoard());
    bindCheckbox('modal-eval-toggle', 'evalBar', () => {
        const ew = document.getElementById('eval-bar-wrapper');
        if (ew) ew.style.display = electroSettings.evalBar ? 'flex' : 'none';
    });
    bindCheckbox('pref-eval-toggle', 'evalBar', () => {
        const ew = document.getElementById('eval-bar-wrapper');
        if (ew) ew.style.display = electroSettings.evalBar ? 'flex' : 'none';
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
            switchTab('home');
        });
    }
    
        
    // 5 Daily Puzzles & Practice Mode Action Buttons
    const puzzlePrevBtn = document.getElementById('puzzle-prev-btn');
    const puzzleNextBtn = document.getElementById('puzzle-next-btn');
    const puzzleResetBtn = document.getElementById('puzzle-reset-btn');
    const puzzleHintBtn = document.getElementById('puzzle-hint-btn');
    const pzModeDailyBtn = document.getElementById('pz-mode-daily');
    const pzModePracticeBtn = document.getElementById('pz-mode-practice');
    const pzDiffFilters = document.getElementById('puzzle-diff-filters');

    if (pzModeDailyBtn && pzModePracticeBtn) {
        pzModeDailyBtn.addEventListener('click', () => {
            pzMode = 'daily';
            pzCurrentStep = 0;
            pzHintLevel = 0;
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
        puzzlePrevBtn.addEventListener('click', () => {
            pzCurrentStep = 0;
            pzHintLevel = 0;
            if (pzMode === 'practice') {
                pzPracticeIdx = (pzPracticeIdx + pzPracticePool.length - 1) % pzPracticePool.length;
            } else {
                currentPuzzleIdx = (currentPuzzleIdx + PUZZLES.length - 1) % PUZZLES.length;
            }
            renderCurrentPuzzle();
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
                    callback({
                        id: 'sf_inf_' + Date.now(),
                        title: 'Stockfish Infinite Mate',
                        category: 'Stockfish Generated',
                        difficulty: 'Mate in 1',
                        level: 'Infinite',
                        turn: '⚪ White to move — Find Checkmate in 1',
                        fen: fen,
                        moves: [{ from: { r: fr, c: fc }, to: { r: tr, c: tc } }],
                        points: 30,
                        hints: ['Look for a forcing checkmate in 1 move!', 'Use your Queen or Rook to trap the Black King.']
                    });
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
        puzzleNextBtn.addEventListener('click', () => {
            pzCurrentStep = 0;
            pzHintLevel = 0;
            if (currentPuzzleIdx >= PUZZLES.length - 1) {
                showToast('⚡ Generating new Stockfish puzzle...', 'info', 2500);
                generateStockfishInfinitePuzzle((sfPz) => {
                    if (sfPz) {
                        PUZZLES.push(sfPz);
                        currentPuzzleIdx = PUZZLES.length - 1;
                    } else {
                        currentPuzzleIdx = (currentPuzzleIdx + 1) % PUZZLES.length;
                    }
                    renderCurrentPuzzle();
                });
            } else {
                currentPuzzleIdx = (currentPuzzleIdx + 1) % PUZZLES.length;
                renderCurrentPuzzle();
            }
        });
    }
    if (puzzleResetBtn) {
        puzzleResetBtn.addEventListener('click', () => {
            pzCurrentStep = 0;
            pzHintLevel = 0;
            renderCurrentPuzzle();
        });
    }
    if (puzzleHintBtn) {
        puzzleHintBtn.addEventListener('click', () => {
            const pz = getActivePuzzle();
            if (!pz) return;
            const hintsArr = Array.isArray(pz.hints) && pz.hints.length > 0
                ? pz.hints
                : ['Look for a tactical opportunity.', 'Think about attacking the opponent\'s king.', 'Look for a possible check.'];
            const idx = Math.min(pzHintLevel, hintsArr.length - 1);
            const hintMsg = hintsArr[idx];
            const feedbackEl = document.getElementById('puzzle-feedback');
            if (feedbackEl) {
                feedbackEl.innerHTML = `<span style="color:var(--yellow);">💡 Hint ${idx + 1}/${hintsArr.length}: ${hintMsg}</span>`;
            }
            showToast(`💡 Hint ${idx + 1}: ${hintMsg}`, 'info', 12000);
            if (pzHintLevel < hintsArr.length - 1) pzHintLevel++;
            audio.powerup();
        });
    }

    const puzzleUnlockExtraBtn = document.getElementById('puzzle-unlock-extra-btn');
    if (puzzleUnlockExtraBtn) {
        puzzleUnlockExtraBtn.addEventListener('click', () => {
            if (isExtraPuzzleUnlockedToday()) {
                showToast('✅ Bonus Daily Puzzle #6 is already unlocked for today!', 'info');
                return;
            }
            if (window.AndroidBridge && typeof window.AndroidBridge.showRewardedAd === 'function') {
                window.AndroidBridge.showRewardedAd('extra_puzzle');
            } else {
                showToast('ℹ️ Rewarded Google Ads to unlock the bonus puzzle run inside the Electro King Android app.', 'info');
            }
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
            if (authModal) authModal.classList.add('hidden');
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
        if (playerProfile && !playerProfile.userId) {
            return { ...playerProfile };
        }
        return null;
    }

    function applyAuthenticatedAccount(accData, options = {}) {
        const silent = !!(options && options.silent);
        const db = getAccountsDB();
        const sanitized = { ...accData };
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
        setActiveAccount(sanitized);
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

    // Forgot Password Handler
    const forgotPwdBtn = document.getElementById('auth-forgot-password-btn');
    if (forgotPwdBtn) {
        forgotPwdBtn.addEventListener('click', async () => {
            const prefill = loginIdInput && loginIdInput.value.includes('@') ? loginIdInput.value.trim() : '';
            const email = prompt('Enter your registered Email address (Outlook, Hotmail, Live, Yahoo, Gmail, etc.):', prefill);
            if (!email || !email.includes('@')) {
                showToast('⚠️ Please enter a valid email address.', 'warning');
                return;
            }
            try {
                if (typeof fbSendPasswordReset === 'function' && isFirebaseReady) {
                    await fbSendPasswordReset(email.trim());
                    showToast(`📧 Password reset email dispatched to ${email}! Check your inbox (and Spam/Junk folder).`, 'success');
                    audio.powerup();
                } else {
                    showToast('⚠️ Password reset service is offline.', 'warning');
                }
            } catch (e) {
                const msg = typeof formatFirebaseAuthError === 'function' ? formatFirebaseAuthError(e) : e.message;
                showToast(`❌ ${msg}`, 'error');
            }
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

    // Cloud Key Import (Transfer Data to Another Device)
    if (loginImportKeyBtn) {
        loginImportKeyBtn.addEventListener('click', () => {
            const key = prompt('Paste your ELECTRO KING Cloud Sync Key:');
            if (!key) return;
            try {
                const jsonStr = decodeURIComponent(escape(atob(key.trim())));
                const imported = JSON.parse(jsonStr);
                if (imported && imported.userId && imported.showName) {
                    const db = getAccountsDB();
                    const idx = db.findIndex(a => a.userId.toLowerCase() === imported.userId.toLowerCase());
                    if (idx >= 0) db[idx] = imported;
                    else db.push(imported);
                    saveAccountsDB(db);
                    setActiveAccount(imported);
                    if (authModal) authModal.classList.add('hidden');
                    if (typeof switchTab === 'function') switchTab('home');
                    showToast(`⚡ Cloud profile restored for ${imported.showName}!`, 'success');
                    audio.victory();
                    renderMainMenuUI();
                    renderSettingsUI();
                    updateProfileUI();
                } else {
                    showToast('❌ Invalid Cloud Key format.', 'error');
                }
            } catch (err) {
                showToast('❌ Failed to decode Cloud Key. Please check the code.', 'error');
            }
        });
    }

    function resetToCleanGuestProfile() {
        isResettingToGuest = true;
        try {
            if (typeof fbSignOut === 'function') {
                Promise.resolve(fbSignOut()).catch(() => {});
            }
            localStorage.removeItem('electro_active_user_id');
            localStorage.removeItem('electro_firebase_uid');
            localStorage.removeItem('electro_profile_avatar_url');
            localStorage.removeItem('electro_profile_avatar');
            playerProfile.firebaseUid = '';
            playerProfile.userId = '';
            playerProfile.name = 'Guest Player';
            playerProfile.email = '';
            playerProfile.phone = '';
            playerProfile.emailVerified = false;
            playerProfile.phoneVerified = false;
            playerProfile.avatar = '👑';
            playerProfile.avatarUrl = '';
            playerProfile.joinedDate = 'Today';
            playerProfile.points = 0;
            saveProfile();
        } finally {
            isResettingToGuest = false;
        }
        if (typeof applyProfileAvatarUI === 'function') applyProfileAvatarUI();
        renderMainMenuUI();
        renderSettingsUI();
        updateProfileUI();
        refreshDailyPuzzlesUI();
        if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
    }

    // Guest Mode Continue
    if (guestContinueBtn) {
        guestContinueBtn.addEventListener('click', () => {
            if (authModal) authModal.classList.add('hidden');
            resetToCleanGuestProfile();
            if (typeof switchTab === 'function') switchTab('home');
            showToast('⚡ Continuing in Guest Mode. Create an account with any Email anytime to sync across devices!', 'info');
        });
    }

    // Export Cloud Key button in Settings
    const exportKeyBtn = document.getElementById('settings-export-key-btn');
    if (exportKeyBtn) {
        exportKeyBtn.addEventListener('click', () => {
            const acc = getActiveAccount() || playerProfile;
            try {
                const key = btoa(unescape(encodeURIComponent(JSON.stringify(acc))));
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(key).then(() => {
                        showToast('📋 Cloud Sync Key copied to clipboard! Paste it on any device to log in.', 'success');
                    }).catch(() => {
                        prompt('Copy your Cloud Sync Key below:', key);
                    });
                } else {
                    prompt('Copy your Cloud Sync Key below:', key);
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
            openAuthModal('login');
        });
    }

    // Logout button in Settings
    const logoutBtn = document.getElementById('settings-logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to log out of your ELECTRO KING account?')) {
                resetToCleanGuestProfile();
                showToast('👋 Logged out. Returning to Login / Sign In menu...', 'info');
                openAuthModal('login');
            }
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
            openAuthModal('login');
        });
    }

    // Top-right Settings button on Profile Screen
    const profileTopSettingsBtn = document.getElementById('profile-top-settings-btn');
    if (profileTopSettingsBtn) {
        profileTopSettingsBtn.addEventListener('click', () => {
            if (typeof switchTab === 'function') switchTab('settings');
        });
    }

    // Edit Name button on Profile Screen
    const profileAuthBtn = document.getElementById('profile-auth-btn');
    if (profileAuthBtn) {
        profileAuthBtn.addEventListener('click', () => {
            const current = playerProfile.name || 'Player';
            const newName = prompt('Enter your player display name:', current);
            if (newName && newName.trim().length > 0) {
                playerProfile.name = newName.trim().substring(0, 30);
                saveProfile();
            refreshDailyPuzzlesUI();
                updateProfileUI();
                renderMainMenuUI();
                renderSettingsUI();
                showToast(`✅ Display name updated to ${playerProfile.name}!`, 'success');
            }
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

    // Instant Quick Play buttons against 4 Bots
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
                difficulty = item.diff;
                playerSide = 'white';
                botSide = 'black';
                matchClockLimit = 0;
                playerNames = {
                    white: playerProfile.name || 'Player',
                    black: BOT_PERSONALITIES[item.diff].name
                };
                switchTab('arena');
                startNew2PlayerGame();
                showToast(`⚔️ Commencing Quick Play battle vs ${BOT_PERSONALITIES[item.diff].name}!`, 'info');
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

    // Preferences & Reset Statistics Handlers
    const orientSelect = document.getElementById('pref-orientation-select');
    if (orientSelect) {
        orientSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            isManualFlipped = val === 'black';
            localStorage.setItem('electro_board_orientation', val);
            draw2PlayerBoard();
            showToast(isManualFlipped ? 'Board Flipped (Black View) 🔄' : 'Board Standard (White View) 🔄');
            triggerHaptic('move');
        });
    }

    const restoreDefaultsBtn = document.getElementById('pref-restore-defaults-btn');
    if (restoreDefaultsBtn) {
        restoreDefaultsBtn.addEventListener('click', () => {
            applyTheme('cyber');
            showToast('Default appearance restored: ⚡ Electro Theme', 'success');
            triggerHaptic('move');
        });
    }

    const resetStatsBtn = document.getElementById('pref-reset-stats-btn');
    const resetStatsModal = document.getElementById('reset-stats-modal');
    const resetConfirmBtn = document.getElementById('reset-stats-confirm-btn');
    const resetCancelBtn = document.getElementById('reset-stats-cancel-btn');

    if (resetStatsBtn && resetStatsModal) {
        resetStatsBtn.addEventListener('click', () => {
            resetStatsModal.classList.remove('hidden');
            triggerHaptic('move');
        });
    }
    if (resetCancelBtn && resetStatsModal) {
        resetCancelBtn.addEventListener('click', () => {
            resetStatsModal.classList.add('hidden');
        });
    }
    if (resetConfirmBtn && resetStatsModal) {
        resetConfirmBtn.addEventListener('click', () => {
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
            switchTab('home');
        });
    }
    if (restartBtn) {
        restartBtn.addEventListener('click', () => {
            document.getElementById('gameover-modal').classList.add('hidden');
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
        // Do not intercept keystrokes if player is typing in an input field
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) return;

        // Escape: close topmost open modal or return to home
        if (e.key === 'Escape') {
            const openModals = document.querySelectorAll('.modal-overlay:not(.hidden)');
            if (openModals.length > 0) {
                openModals.forEach(m => m.classList.add('hidden'));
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

        // Z or U or Ctrl+Z: Undo Move
        if ((e.key === 'z' || e.key === 'Z' || e.key === 'u' || e.key === 'U') && !e.shiftKey) {
            const undoBtn = document.getElementById('undo-btn');
            if (undoBtn) undoBtn.click();
            e.preventDefault();
            return;
        }

        // H: Tactical Hint
        if (e.key === 'h' || e.key === 'H') {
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
    
    const bot = BOT_PERSONALITIES[difficulty] || BOT_PERSONALITIES[2];
    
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
        
        if (oppAvatar) oppAvatar.textContent = '⚫';
        if (oppTag) oppTag.textContent = playerNames.black;
        if (oppSub) oppSub.textContent = 'Black Army';
        if (myAvatar) myAvatar.textContent = '⚪';
        if (myTag) myTag.textContent = playerNames.white;
        if (mySub) mySub.textContent = 'White Army';
    } else {
        const pName = playerProfile.name || 'Player';
        playerNames[playerSide] = pName;
        playerNames[botSide] = bot.name;
        
        const oppAvatar = document.getElementById('top-player-avatar');
        const oppTag = document.getElementById('opponent-name-tag');
        const oppSub = document.getElementById('opponent-sub-tag');
        const myAvatar = document.getElementById('bottom-player-avatar');
        const myTag = document.getElementById('player-name-tag');
        const mySub = document.getElementById('player-sub-tag');
        
        if (oppAvatar) oppAvatar.textContent = bot.icon;
        if (oppTag) oppTag.textContent = bot.name;
        if (oppSub) oppSub.textContent = `AI Bot • ${bot.rating}`;
        if (myAvatar) myAvatar.textContent = '👑';
        if (myTag) myTag.textContent = pName;
        if (mySub) mySub.textContent = playerProfile.userId ? `@${playerProfile.userId}` : 'Player';
    }
    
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
        aiMoveTimeout = setTimeout(make2PlayerAIMove, 500);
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
        id: 'knight_slayer',
        icon: '🛡️',
        title: 'Knight Offline',
        desc: 'Defeat CyberKnight (~1200 Elo)',
        check: (p) => Boolean(p.botRecords && p.botRecords[2] && p.botRecords[2].w >= 1)
    },
    {
        id: 'king_subdued',
        icon: '🌌',
        title: 'Electro Overload',
        desc: 'Defeat ElectroKing (~2200 Elo)',
        check: (p) => Boolean(p.botRecords && p.botRecords[4] && p.botRecords[4].w >= 1)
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
    ELECTRO_ACHIEVEMENTS.forEach(ach => {
        const isUnlocked = Boolean(ach.check(playerProfile));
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
                uid: a.firebaseUid || '',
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
        deduped.push({
            id: (p.id || '').toLowerCase(),
            uid: p.uid || '',
            name: cleanName,
            points: Number(p.points) || 0,
            wins: Number(p.wins) || 0
        });
    });
    players = deduped;

    const myUid = playerProfile.firebaseUid || ((typeof fbAuth !== 'undefined' && fbAuth && fbAuth.currentUser) ? fbAuth.currentUser.uid : '');
    const myId = (playerProfile.userId || '').toLowerCase();
    const isSignedInAccount = !!(myUid || myId) && playerProfile.name && playerProfile.name !== 'Guest Player';
    if (isSignedInAccount) {
        const myEntry = {
            id: myId || myUid.toLowerCase(),
            uid: myUid || '',
            name: playerProfile.name || myId,
            points: Number(playerProfile.points) || 0,
            wins: Number(playerProfile.wins) || 0
        };
        const idx = players.findIndex(p => (myUid && p.uid && p.uid === myUid) || (myId && p.id && p.id === myId));
        if (idx >= 0) {
            players[idx] = {
                ...players[idx],
                name: myEntry.name,
                points: myEntry.points,
                wins: myEntry.wins
            };
        } else {
            players.push(myEntry);
        }
    }

    const field = currentLeaderboardSort === 'wins' ? 'wins' : 'points';
    players.sort((a, b) =>
        ((b[field] || 0) - (a[field] || 0)) ||
        ((b.points || 0) - (a.points || 0)) ||
        ((b.wins || 0) - (a.wins || 0)) ||
        String(a.name || '').localeCompare(String(b.name || ''))
    );

    const myRank = isSignedInAccount
        ? (players.findIndex(p => (myUid && p.uid && p.uid === myUid) || (myId && p.id && p.id === myId)) + 1)
        : 0;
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

            const left = document.createElement('div');
            left.className = 'history-item-left';
            const title = document.createElement('span');
            title.className = 'history-item-title';
            title.textContent = `${medals[idx] || `#${idx + 1}`} ${p.name}${isMe ? ' (You)' : ''}`;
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
    if (menuTacticsEl) menuTacticsEl.textContent = String(playerProfile.puzzles || 0);
    if (menuAppearancesEl) menuAppearancesEl.textContent = String(playerProfile.matches || 0);

    const menuLast5El = document.getElementById('menu-last-5-matches');
    if (menuLast5El) {
        try {
            const games5 = JSON.parse(localStorage.getItem('electro_game_history') || '[]').slice(0, 5);
            if (games5.length === 0) {
                menuLast5El.innerHTML = '<div class="history-empty-state"><span>⚔️ No matches played yet.</span></div>';
            } else {
                menuLast5El.innerHTML = '';
                games5.forEach(g => {
                    const row = document.createElement('div');
                    row.className = 'history-item';
                    const res = (g.result || 'draw').toUpperCase();
                    row.innerHTML = `
                        <div class="history-item-left">
                            <span class="history-item-title">${g.opponent || 'Opponent'}</span>
                            <span class="history-item-meta">${g.mode || 'Match'} • ${g.date || ''}</span>
                        </div>
                        <span class="history-result-badge ${g.result === 'win' ? 'win' : ''}">${res}</span>
                    `;
                    menuLast5El.appendChild(row);
                });
            }
        } catch (e) {}
    }

    const listEl = document.getElementById('profile-history-list');
    if (!listEl) return;
    try {
        const games = JSON.parse(localStorage.getItem('electro_game_history') || '[]');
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
                const badgeClass = g.result === 'Victory' ? 'win' : (g.result === 'Defeat' ? 'loss' : 'draw');
                item.innerHTML = `
                    <div class="history-item-left">
                        <span class="history-item-title">${g.opponent}</span>
                        <span class="history-item-meta">${g.date} • ${g.mode} • ${g.moves} moves</span>
                    </div>
                    <span class="history-result-badge ${badgeClass}">${g.result}</span>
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

function setActiveAccount(acc) {
    if (!acc) return;
    const fUid = acc.firebaseUid || acc.uid || '';
    if (fUid) {
        localStorage.setItem('electro_firebase_uid', fUid);
        playerProfile.firebaseUid = fUid;
    }
    localStorage.setItem('electro_active_user_id', acc.userId);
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
    if (acc.botRecords) playerProfile.botRecords = acc.botRecords;
    
    saveProfile();
    refreshDailyPuzzlesUI();
}

function purgeLegacyData() {
    try {
        const activeId = localStorage.getItem('electro_active_user_id');
        if (activeId === 'viaan_patel' || activeId === 'viaan') {
            localStorage.removeItem('electro_active_user_id');
        }
        let list = getAccountsDB();
        if (Array.isArray(list)) {
            // Remove any accounts that had fake .chess email
            const filtered = list.filter(a => !(a.email && a.email.toLowerCase().includes('.chess')));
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
    let acc = getActiveAccount();
    if (acc) {
        setActiveAccount(acc);
    } else {
        // No active account logged in: clean guest state
        const savedName = localStorage.getItem('electro_player_name');
        playerProfile.userId = '';
        playerProfile.name = (savedName && savedName !== 'Player') ? savedName : 'Guest Player';
        playerProfile.email = '';
        playerProfile.emailVerified = false;
        playerProfile.phone = '';
        playerProfile.phoneVerified = false;
        playerProfile.joinedDate = 'Today';
        playerProfile.joinedTimestamp = Date.now();
        playerProfile.avatar = localStorage.getItem('electro_profile_avatar') || '👑';
        playerProfile.avatarUrl = '';
        localStorage.removeItem('electro_profile_avatar_url');
        playerProfile.rating = parseInt(localStorage.getItem('electro_player_rating') || '1200', 10);
        playerProfile.points = 0;
        playerProfile.matches = parseInt(localStorage.getItem('electro_stat_matches') || '0', 10);
        playerProfile.wins = parseInt(localStorage.getItem('electro_stat_wins') || '0', 10);
        playerProfile.losses = parseInt(localStorage.getItem('electro_stat_losses') || '0', 10);
        playerProfile.draws = parseInt(localStorage.getItem('electro_stat_draws') || '0', 10);
        playerProfile.currentStreak = parseInt(localStorage.getItem('electro_stat_current_streak') || '0', 10);
        playerProfile.bestStreak = parseInt(localStorage.getItem('electro_stat_best_streak') || '0', 10);
        playerProfile.puzzles = parseInt(localStorage.getItem('electro_puzzles_solved') || '0', 10);
        if (!playerProfile.botRecords) {
            playerProfile.botRecords = { 1:{w:0,l:0,d:0}, 2:{w:0,l:0,d:0}, 3:{w:0,l:0,d:0}, 4:{w:0,l:0,d:0} };
        }
        
        saveProfile();
        refreshDailyPuzzlesUI();

        // Prompt user with Log In / Sign In Menu immediately on launch (only after consent is accepted)
        if (hasValidLegalConsent()) {
            setTimeout(() => {
                const hasAccounts = getAccountsDB().length > 0;
                openAuthModal(hasAccounts ? 'login' : 'register');
            }, 200);
        }
    }

    const orientSelect = document.getElementById('pref-orientation-select');
    if (orientSelect) {
        const savedOrient = localStorage.getItem('electro_board_orientation') || 'white';
        orientSelect.value = savedOrient;
        isManualFlipped = savedOrient === 'black';
    }
    
    const homeInput = document.getElementById('home-player-name');
    if (homeInput) homeInput.value = playerProfile.name;
    
    updateProfileUI();
    renderMainMenuUI();
    renderSettingsUI();
}

function saveProfile() {
    if (playerProfile.name) {
        localStorage.setItem('electro_player_name', playerProfile.name);
    }
    if (playerProfile.avatar) {
        localStorage.setItem('electro_profile_avatar', playerProfile.avatar);
    }
    if (playerProfile.avatarUrl !== undefined) {
        localStorage.setItem('electro_profile_avatar_url', playerProfile.avatarUrl);
    }
    localStorage.setItem('electro_stat_matches', String(playerProfile.matches || 0));
    localStorage.setItem('electro_stat_wins', String(playerProfile.wins || 0));
    localStorage.setItem('electro_stat_losses', String(playerProfile.losses || 0));
    localStorage.setItem('electro_stat_draws', String(playerProfile.draws || 0));
    localStorage.setItem('electro_stat_current_streak', String(playerProfile.currentStreak || 0));
    localStorage.setItem('electro_stat_best_streak', String(playerProfile.bestStreak || 0));
    localStorage.setItem('electro_player_rating', String(playerProfile.rating || 1200));
    localStorage.setItem('electro_puzzles_solved', String(playerProfile.puzzles || 0));
    localStorage.setItem('electro_play_time_seconds', String(playerProfile.playTimeSeconds || 0));
        
    if (playerProfile.botRecords) {
        localStorage.setItem('electro_bot_records', JSON.stringify(playerProfile.botRecords));
    }

    // Sync active record into accounts database
    if (playerProfile.userId) {
        const db = getAccountsDB();
        const idx = db.findIndex(a => a.userId && a.userId.toLowerCase() === playerProfile.userId.toLowerCase());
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
            saveAccountsDB(db);
        }
    }

    // Sync to Cloud Firestore only for real signed-in users (never overwrite during logout/Guest Mode)
    if (!isResettingToGuest && playerProfile.userId && playerProfile.name !== 'Guest Player' &&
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
    const botDefeatedCount = document.getElementById('bot-total-defeated');
    
    if (pName) pName.textContent = playerProfile.name;
    if (pRating) {
        const r = playerProfile.rating || 1200;
        pRating.textContent = `⚡ ${r} Elo • ${getRatingTitle(r)}`;
    }
    if (statMatches) statMatches.textContent = playerProfile.matches || 0;
    if (statWins) statWins.textContent = playerProfile.wins || 0;
    if (statLosses) statLosses.textContent = playerProfile.losses || 0;
    if (statDraws) statDraws.textContent = playerProfile.draws || 0;
    if (statWinrate) {
        const m = playerProfile.matches || 0;
        const w = playerProfile.wins || 0;
        statWinrate.textContent = m > 0 ? `${Math.round((w / m) * 100)}%` : '0%';
    }
    if (statCurrentStreak) statCurrentStreak.textContent = playerProfile.currentStreak || 0;
    if (statBestStreak) statBestStreak.textContent = playerProfile.bestStreak || 0;
    if (statPuzzles) statPuzzles.textContent = playerProfile.puzzles || 0;
    if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
    
    // Opponent Computer Records
    let totalBotsDefeated = 0;
    if (playerProfile.botRecords) {
        for (let d = 1; d <= 4; d++) {
            const el = document.getElementById(`rec-bot-${d}`);
            if (el && playerProfile.botRecords[d]) {
                const rec = playerProfile.botRecords[d];
                el.textContent = `${rec.w || 0}W - ${rec.l || 0}L - ${rec.d || 0}D`;
                if ((rec.w || 0) > 0) totalBotsDefeated++;
            }
        }
    }
    if (botDefeatedCount) botDefeatedCount.textContent = `${totalBotsDefeated} / 4 Defeated`;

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
        showToast('✅ Welcome to ELECTRO KING!', 'success');
        audio.powerup();

        // If user is not logged into an account yet, show the Login/Sign In menu now
        if (!getActiveAccount()) {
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
    clientId: '', // Paste your approved Google AdSense Publisher ID (e.g. 'ca-pub-xxxxxxxxxxxxxxxx')
    slots: {
        home: '',    // AdSense slot ID for Home Dashboard
        profile: ''  // AdSense slot ID for Profile Screen
    }
};

function initWebAdSense() {
    // Never run AdSense inside Android WebView (Android uses native AdMob SDK)
    if (window.AndroidBridge) return;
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
        try {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch (e) {}
    });
}

// Verified Native Android AdMob Rewarded Ad Callback
window.onAdMobRewardEarned = function(rewardType, amount) {
    if (rewardType === 'extra_puzzle') {
        unlockExtraDailyPuzzleToday();
        showToast('🎉 Bonus Daily Puzzle #6 unlocked! Good luck!', 'success');
        audio.victory();
        return;
    }
    const pts = parseInt(amount, 10) || 50;
    playerProfile.points = (playerProfile.points || 0) + pts;
    saveProfile();
    updateProfileUI();
    showToast(`🎉 +${pts} Bonus Chess Points awarded!`, 'success');
    if (typeof fbLogEvent === 'function') fbLogEvent('rewarded_ad_claim', { type: rewardType || 'points', amount: pts });
    audio.victory();
};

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
    loadProfile();
    checkDailyLoginStreak();

    // Book-Style Intro (First Launch) & What's New (Once Per Update)
    const APP_RELEASE_VERSION = '2.0.7';

    // Real-time Firebase Auth session sync (Web & Android): restores cloud profile & guarantees global leaderboard registration
    if (typeof fbAttachAuthListener === 'function') {
        fbAttachAuthListener(async (user) => {
            if (!user) {
                if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
                return;
            }
            try {
                let cloudData = typeof fbLoadProfileFromCloud === 'function' ? await fbLoadProfileFromCloud(user.uid) : null;
                if (!cloudData && typeof syncGoogleUserToFirestore === 'function') {
                    cloudData = await syncGoogleUserToFirestore(user, null);
                }
                if (cloudData) {
                    const repairedName = (cloudData.showName && cloudData.showName !== 'Guest Player')
                        ? cloudData.showName
                        : (user.displayName || cloudData.userId || 'Electro Player');
                    const isSameLocalUser = !!(playerProfile.userId && (
                        (playerProfile.firebaseUid && playerProfile.firebaseUid === user.uid) ||
                        (cloudData.userId && playerProfile.userId.toLowerCase() === String(cloudData.userId).toLowerCase())
                    ));
                    const mergedPts = isSameLocalUser ? Math.max(Number(cloudData.points) || 0, Number(playerProfile.points) || 0) : (Number(cloudData.points) || 0);
                    const mergedWins = isSameLocalUser ? Math.max(Number(cloudData.wins) || 0, Number(playerProfile.wins) || 0) : (Number(cloudData.wins) || 0);
                    const mergedMatches = isSameLocalUser ? Math.max(Number(cloudData.matches) || 0, Number(playerProfile.matches) || 0) : (Number(cloudData.matches) || 0);

                    const syncedAcc = {
                        firebaseUid: user.uid,
                        userId: cloudData.userId || (user.email ? user.email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '') : user.uid.slice(0, 12)),
                        showName: repairedName,
                        email: cloudData.email || user.email || '',
                        emailVerified: !!(user.emailVerified || cloudData.emailVerified),
                        joinedDate: cloudData.joinedDate || 'Today',
                        joinedTimestamp: cloudData.joinedTimestamp || Date.now(),
                        avatar: cloudData.avatar || '👑',
                        avatarUrl: cloudData.avatarUrl || user.photoURL || '',
                        rating: cloudData.rating || 1200,
                        points: mergedPts,
                        matches: mergedMatches,
                        wins: mergedWins,
                        losses: isSameLocalUser ? Math.max(Number(cloudData.losses) || 0, Number(playerProfile.losses) || 0) : (Number(cloudData.losses) || 0),
                        draws: isSameLocalUser ? Math.max(Number(cloudData.draws) || 0, Number(playerProfile.draws) || 0) : (Number(cloudData.draws) || 0),
                        currentStreak: isSameLocalUser ? Math.max(Number(cloudData.currentStreak) || 0, Number(playerProfile.currentStreak) || 0) : (Number(cloudData.currentStreak) || 0),
                        bestStreak: isSameLocalUser ? Math.max(Number(cloudData.bestStreak) || 0, Number(playerProfile.bestStreak) || 0) : (Number(cloudData.bestStreak) || 0),
                        puzzles: isSameLocalUser ? Math.max(Number(cloudData.puzzles) || 0, Number(playerProfile.puzzles) || 0) : (Number(cloudData.puzzles) || 0),
                        botRecords: cloudData.botRecords || { 1:{w:0,l:0,d:0}, 2:{w:0,l:0,d:0}, 3:{w:0,l:0,d:0}, 4:{w:0,l:0,d:0} }
                    };

                    if (typeof setActiveAccount === 'function') {
                        const db = typeof getAccountsDB === 'function' ? getAccountsDB() : [];
                        const idx = db.findIndex(a => (a.firebaseUid === user.uid) || (a.userId && syncedAcc.userId && a.userId.toLowerCase() === syncedAcc.userId.toLowerCase()));
                        if (idx >= 0) db[idx] = syncedAcc;
                        else db.push(syncedAcc);
                        if (typeof saveAccountsDB === 'function') saveAccountsDB(db);
                        isResettingToGuest = true;
                        setActiveAccount(syncedAcc);
                        isResettingToGuest = false;
                    }
                    if (typeof fbSaveProfile === 'function') {
                        await fbSaveProfile({ ...playerProfile, ...syncedAcc, name: syncedAcc.showName });
                    }
                    updateProfileUI();
                    renderMainMenuUI();
                    renderSettingsUI();
                    if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
                }
            } catch (authSyncErr) {
                console.warn('Auth session leaderboard sync warning:', authSyncErr);
            }
        });
    }

    // Optional Force-Update Check via Firestore (appConfig/settings.minVersion)
    setTimeout(async () => {
        try {
            if (typeof isFirebaseReady !== 'undefined' && isFirebaseReady && typeof fbDb !== 'undefined' && fbDb) {
                const cfg = await fbDb.collection('appConfig').doc('settings').get();
                if (cfg.exists && cfg.data() && cfg.data().minVersion) {
                    const minV = String(cfg.data().minVersion).split('.').map(Number);
                    const curV = APP_RELEASE_VERSION.split('.').map(Number);
                    const needsUpdate = (curV[0] < minV[0]) ||
                        (curV[0] === minV[0] && curV[1] < minV[1]) ||
                        (curV[0] === minV[0] && curV[1] === minV[1] && (curV[2] || 0) < (minV[2] || 0));
                    if (needsUpdate) {
                        const ov = document.createElement('div');
                        ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(5,8,18,0.97);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;color:#fff;';
                        ov.innerHTML = '<h2 style="color:#00f3ff;margin-bottom:10px;">⚡ Update Required</h2><p style="max-width:320px;color:#cbd5e1;margin-bottom:20px;">A newer version of Electro King Chess is available. Please update to continue playing.</p><a href="https://play.google.com/store/apps/details?id=com.electroking.chess" target="_blank" style="background:linear-gradient(135deg,#00f3ff,#8b5cf6);color:#080c14;font-weight:800;padding:12px 24px;border-radius:10px;text-decoration:none;">Update on Google Play</a>';
                        document.body.appendChild(ov);
                    }
                }
            }
        } catch (e) {}
    }, 2500);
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

    // Online Friend Match (Create & Join Room)
    const createRoomBtn = document.getElementById('online-create-room-btn');
    const joinRoomBtn = document.getElementById('online-join-room-btn');
    const roomCodeInput = document.getElementById('online-room-code-input');

    function startOnlineMatch(code, mySide, oppName, oppAvatarUrl = '') {
        if (onlineUnsubscribe) { onlineUnsubscribe(); onlineUnsubscribe = null; }
        gameMode = 'online';
        onlineRoomCode = code;
        onlineMySide = mySide;
        onlineLastSyncedMoves = 0;
        isManualFlipped = (mySide === 'black');
        playerNames.white = mySide === 'white' ? (playerProfile.name || 'You') : (oppName || 'Friend');
        playerNames.black = mySide === 'black' ? (playerProfile.name || 'You') : (oppName || 'Friend');
        init2PlayerBoard();
        isGamePaused = false;
        isGameOver = false;
        isMatchActive = true;
        switchTab('arena');
        updateHUD();
        draw2PlayerBoard();

        const updateOppUI = (name, avatarUrl) => {
            const oppTag = document.getElementById('opponent-name-tag');
            const oppSub = document.getElementById('opponent-sub-tag');
            const oppAvatar = document.getElementById('top-player-avatar');
            if (oppTag && name) oppTag.textContent = name;
            if (oppSub) oppSub.textContent = 'Online Friend';
            if (oppAvatar) {
                oppAvatar.innerHTML = avatarUrl
                    ? `<img src="${avatarUrl}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`
                    : '👑';
            }
        };
        updateOppUI(oppName, oppAvatarUrl);

        const copyBar = document.getElementById('online-room-copy-bar');
        const codeDisp = document.getElementById('online-room-code-display');
        const copyBtn = document.getElementById('online-copy-code-btn');
        if (copyBar) copyBar.classList.remove('hidden');
        if (codeDisp) codeDisp.value = code;
        if (copyBtn) {
            copyBtn.onclick = () => {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(code).then(() => showToast(`📋 Room Code ${code} copied!`, 'success'));
                } else if (codeDisp) {
                    codeDisp.select();
                    document.execCommand('copy');
                    showToast(`📋 Room Code ${code} copied!`, 'success');
                }
            };
        }

        if (typeof fbListenOnlineRoom === 'function') {
            onlineUnsubscribe = fbListenOnlineRoom(code, (data) => {
                if (!data || gameMode !== 'online' || onlineRoomCode !== code) return;
                const liveOppName = onlineMySide === 'white' ? data.guestName : data.hostName;
                const liveOppAvatar = onlineMySide === 'white' ? data.guestAvatarUrl : data.hostAvatarUrl;
                if (liveOppName) updateOppUI(liveOppName, liveOppAvatar || '');
                if (data.status === 'abandoned' && !isGameOver) {
                    isGameOver = true;
                    isMatchActive = false;
                    const iWon = data.winnerSide === onlineMySide;
                    if (iWon) {
                        playerProfile.wins = (playerProfile.wins || 0) + 1;
                        playerProfile.matches = (playerProfile.matches || 0) + 1;
                        playerProfile.points = (playerProfile.points || 0) + 50;
                        saveProfile();
                        showGameOverModal('Opponent left the match! You win by forfeit!', playerProfile.name || 'You');
                        audio.victory();
                    }
                    return;
                }
                if (data.movesCount > onlineLastSyncedMoves && data.lastMove) {
                    onlineLastSyncedMoves = data.movesCount;
                    if (turn !== onlineMySide) {
                        execute2PlayerMove(data.lastMove.from, data.lastMove.to, data.lastMove.promo || null, true);
                    }
                }
            });
        }
    }

    if (createRoomBtn) {
        createRoomBtn.addEventListener('click', async () => {
            try {
                if (typeof fbCreateOnlineRoom !== 'function' || !isFirebaseReady) {
                    showToast('⚠️ Firebase is offline. Check your internet connection.', 'warning');
                    return;
                }
                const code = await fbCreateOnlineRoom(playerProfile.name || 'Host', playerProfile.avatarUrl || '');
                showToast(`🌐 Room #${code} created! Share this code with your friend.`, 'success', 8000);
                startOnlineMatch(code, 'white', 'Waiting for friend...', '');
            } catch (e) {
                showToast(`❌ ${e.message || 'Could not create room.'}`, 'error');
            }
        });
    }

    if (joinRoomBtn) {
        joinRoomBtn.addEventListener('click', async () => {
            const code = roomCodeInput ? roomCodeInput.value.trim() : '';
            if (!code || code.length < 6) {
                showToast('⚠️ Enter a valid 6-digit room code.', 'warning');
                return;
            }
            try {
                if (typeof fbJoinOnlineRoom !== 'function' || !isFirebaseReady) {
                    showToast('⚠️ Firebase is offline. Check your internet connection.', 'warning');
                    return;
                }
                const room = await fbJoinOnlineRoom(code, playerProfile.name || 'Friend', playerProfile.avatarUrl || '');
                showToast(`🤝 Joined Room #${code}! You play Black.`, 'success', 4000);
                startOnlineMatch(code, 'black', room.hostName || 'Host', room.hostAvatarUrl || '');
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
        fbCheckGoogleRedirectResult(playerProfile && !playerProfile.userId ? { ...playerProfile } : null)
            .then(res => {
                if (res && res.user) {
                    const p = res.profileData || {};
                    const uEmail = res.user.email || '';
                    const acc = {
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
        
    // Sync widgets to native Android with official Electro King branding
    if (window.AndroidBridge && typeof window.AndroidBridge.updateAndroidWidgets === 'function') {
        const title = localStorage.getItem('electro_widget_title') || 'ELECTRO KING ⚡';
        const subtitle = localStorage.getItem('electro_widget_subtitle') || '⚡ Ready to Battle';
        const style = localStorage.getItem('electro_widget_style') || 'cyber';
        window.AndroidBridge.updateAndroidWidgets(title, subtitle, style);
    }
    
    // Open HOME SCREEN FIRST on launch!
    switchTab('home');
    console.log('Electro King initialized successfully on Home screen with theme ' + electroSettings.theme);
});
