/**
 * Procedural Web Audio API sound synthesizer.
 * Generates tactile Lego brick snaps, sparkles, chimes, and celebrations offline.
 */

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function initAudioContext() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume();
  }
  return ctx;
}



/**
 * Tactile plastic Lego click/snap sound
 */
export function playLegoSnap(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Sharp click transient
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(480, now);
  osc.frequency.exponentialRampToValueAtTime(120, now + 0.05);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1800, now);
  filter.Q.setValueAtTime(3, now);

  gain.gain.setValueAtTime(0.7, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.06);

  // Secondary plastic resonance
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(820, now + 0.01);
  osc2.frequency.exponentialRampToValueAtTime(300, now + 0.07);

  gain2.gain.setValueAtTime(0.3, now + 0.01);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

  osc2.connect(gain2);
  gain2.connect(ctx.destination);

  osc2.start(now + 0.01);
  osc2.stop(now + 0.07);
}

/**
 * Cheerful success chime (C5 -> E5 -> G5 -> C6 arpeggio)
 */
export function playSuccessChime(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
  const now = ctx.currentTime;

  notes.forEach((freq, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + index * 0.08);

    gain.gain.setValueAtTime(0, now + index * 0.08);
    gain.gain.linearRampToValueAtTime(0.25, now + index * 0.08 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.08 + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + index * 0.08);
    osc.stop(now + index * 0.08 + 0.35);
  });
}

/**
 * Gentle, encouraging wobble/boing sound for incorrect retry
 */
export function playGentleWobble(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(260, now);
  osc.frequency.linearRampToValueAtTime(180, now + 0.15);
  osc.frequency.linearRampToValueAtTime(220, now + 0.25);
  osc.frequency.linearRampToValueAtTime(140, now + 0.4);

  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.4);
}

/**
 * Short, gentle double-pulse ("dı-dıt") for quick incorrect selection feedback
 */
export function playDiDit(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // First pulse: "dı" (~220Hz, gentle sine, 0.07s)
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(220, now);
  osc1.frequency.exponentialRampToValueAtTime(175, now + 0.07);

  gain1.gain.setValueAtTime(0.25, now);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc1.start(now);
  osc1.stop(now + 0.07);

  // Second pulse: "dıt" (~160Hz, gentle sine, 0.08s, after a 0.04s gap)
  const t2 = now + 0.11;
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(165, t2);
  osc2.frequency.exponentialRampToValueAtTime(130, t2 + 0.08);

  gain2.gain.setValueAtTime(0.25, t2);
  gain2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.08);

  osc2.connect(gain2);
  gain2.connect(ctx.destination);
  osc2.start(t2);
  osc2.stop(t2 + 0.08);
}

/**
 * Star collect sparkle sound
 */
export function playStarSparkle(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const pitches = [880, 1174.66, 1396.91, 1760];

  pitches.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.05);

    gain.gain.setValueAtTime(0.2, now + idx * 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + idx * 0.05);
    osc.stop(now + idx * 0.05 + 0.25);
  });
}

/**
 * Level complete victory fanfare
 */
export function playFanfare(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Trumpet-like chords
  const chords = [
    { time: 0.00, notes: [523.25, 659.25], dur: 0.18 },
    { time: 0.20, notes: [523.25, 659.25], dur: 0.18 },
    { time: 0.40, notes: [523.25, 659.25], dur: 0.18 },
    { time: 0.65, notes: [659.25, 783.99, 1046.50], dur: 0.70 }
  ];

  chords.forEach(c => {
    c.notes.forEach(freq => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + c.time);

      gain.gain.setValueAtTime(0.2, now + c.time);
      gain.gain.exponentialRampToValueAtTime(0.001, now + c.time + c.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + c.time);
      osc.stop(now + c.time + c.dur);
    });
  });
}

/**
 * Subtle UI button tap
 */
export function playTap(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(500, now);
  osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);

  gain.gain.setValueAtTime(0.15, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.04);
}

/**
 * Walkie-talkie 2-tone radio transmission chirp
 */
export function playRadioBeep(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Tone 1: 880 Hz (A5)
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(880, now);
  gain1.gain.setValueAtTime(0.2, now);
  gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.07);
  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc1.start(now);
  osc1.stop(now + 0.07);

  // Tone 2: 1760 Hz (A6, octave higher)
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(1760, now + 0.07);
  gain2.gain.setValueAtTime(0.25, now + 0.07);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  osc2.connect(gain2);
  gain2.connect(ctx.destination);
  osc2.start(now + 0.07);
  osc2.stop(now + 0.16);
}

// Aliases for convenience
export function playSnap(isMuted = false) { return playLegoSnap(isMuted); }
export function playVictoryFanfare(isMuted = false) { return playFanfare(isMuted); }
export function playSparkle(isMuted = false) { return playStarSparkle(isMuted); }
export function playSuccess(isMuted = false) { return playSuccessChime(isMuted); }
export function playWobble(isMuted = false) { return playGentleWobble(isMuted); }
export function playWrong(isMuted = false) { return playDiDit(isMuted); }

/**
 * Bouncy cartoon spring boing sound (FM-modulated elastic wobble)
 */
export function playBoing(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
  osc.frequency.exponentialRampToValueAtTime(240, now + 0.25);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.38);

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(18, now);
  lfoGain.gain.setValueAtTime(45, now);

  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  lfo.start(now);
  osc.stop(now + 0.43);
  lfo.stop(now + 0.43);
}

/**
 * Rapid chirpy giggle hops when Leo is tickled or celebrating
 */
export function playGiggle(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const hops = [620, 760, 900, 1080];
  hops.forEach((freq, idx) => {
    const t = now + idx * 0.06;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.045);

    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.06);
  });
}

/**
 * Goofy cartoon trombone / raspberry toot sound
 */
export function playSillyToot(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  [0, 0.14].forEach((offset, idx) => {
    const t = now + offset;
    const dur = idx === 0 ? 0.11 : 0.24;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(idx === 0 ? 155 : 135, t);
    osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 92 : 68, t + dur);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(idx === 0 ? 560 : 420, t);
    filter.Q.setValueAtTime(2.4, t);

    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  });
}

/**
 * Bubbly cork pop for funny clicks & hat swaps
 */
export function playComicPop(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(780, now + 0.075);

  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.09);
}

/**
 * Nasal cartoon double "QUACK-QUACK!" formant sweep
 */
export function playDuckQuack(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  [0, 0.15].forEach((offset, idx) => {
    const t = now + offset;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(idx === 0 ? 330 : 350, t);
    osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 225 : 210, t + 0.11);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, t);
    filter.frequency.exponentialRampToValueAtTime(620, t + 0.11);
    filter.Q.setValueAtTime(3.2, t);

    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.13);
  });
}

/**
 * Sci-fi "BLEEP-BLOOP-ZAP!" alien / robot frequency hops
 */
export function playRobotBleep(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const hops = [
    { start: 680, end: 1120, t: 0, dur: 0.065 },
    { start: 1240, end: 520, t: 0.075, dur: 0.075 },
    { start: 840, end: 1480, t: 0.16, dur: 0.09 },
  ];
  hops.forEach((h) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(h.start, now + h.t);
    osc.frequency.exponentialRampToValueAtTime(h.end, now + h.t + h.dur);

    gain.gain.setValueAtTime(0.14, now + h.t);
    gain.gain.exponentialRampToValueAtTime(0.001, now + h.t + h.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + h.t);
    osc.stop(now + h.t + h.dur + 0.01);
  });
}

/**
 * Cartoon slide-whistle arc ("WHEEE-OOOP!")
 */
export function playCartoonSlideWhistle(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(1480, now + 0.18);
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.36);

  gain.gain.setValueAtTime(0.26, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.39);
}

/**
 * Playful double squeaky-toy / rubber-duck chirp
 */
export function playSqueakyToy(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  [0, 0.11].forEach((offset, idx) => {
    const t = now + offset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(idx === 0 ? 1150 : 1280, t);
    osc.frequency.exponentialRampToValueAtTime(1820, t + 0.04);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.085);

    gain.gain.setValueAtTime(0.24, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.095);
  });
}

/**
 * Classic comedy rimshot ("BA-DUM-TSS!") for joke punchlines
 */
export function playBaDumTss(isMuted = false) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  triggerKick(ctx, now);
  triggerKick(ctx, now + 0.14);

  const bufferSize = Math.floor(ctx.sampleRate * 0.28);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(4200, now + 0.28);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.22, now + 0.28);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now + 0.28);
}

/**
 * Unified comedy SFX dispatcher
 */
export function playCartoonSfx(sfxName, isMuted = false) {
  if (isMuted) return;
  switch (sfxName) {
    case 'boing':
      playBoing(false);
      break;
    case 'giggle':
      playGiggle(false);
      break;
    case 'toot':
      playSillyToot(false);
      break;
    case 'quack':
      playDuckQuack(false);
      break;
    case 'robot':
      playRobotBleep(false);
      break;
    case 'slide':
      playCartoonSlideWhistle(false);
      break;
    case 'squeak':
      playSqueakyToy(false);
      break;
    case 'badumtss':
      playBaDumTss(false);
      break;
    case 'pop':
    default:
      playComicPop(false);
      break;
  }
}

// Cheerful upbeat Web Audio Kids Song Synthesizer (marimba melody + bass + beat)
let songTimerId = null;
let songStepIndex = 0;

const MELODY_PATTERNS = [
  // Catchy major pentatonic kids pop groove (Hz, null = rest)
  [523.25, null, 659.25, 783.99, 880.0, null, 783.99, 659.25, 587.33, null, 659.25, 783.99, 659.25, null, 523.25, null],
  [523.25, 587.33, 659.25, null, 783.99, null, 880.0, 783.99, 698.46, null, 659.25, 587.33, 523.25, null, 783.99, null],
  [659.25, null, 783.99, 880.0, 1046.5, null, 880.0, 783.99, 698.46, 659.25, 587.33, null, 523.25, 659.25, 523.25, null],
];

const BASS_PATTERN = [
  130.81, null, null, null, 196.0, null, null, null,
  174.61, null, null, null, 196.0, null, 130.81, null,
];

function triggerKick(ctx, now) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(135, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
  gain.gain.setValueAtTime(0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.14);
}

function triggerClap(ctx, now) {
  const bufferSize = Math.floor(ctx.sampleRate * 0.05);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1800, now);
  filter.Q.setValueAtTime(1.2, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

function triggerMarimbaNote(ctx, freq, now, duration = 0.22, volume = 0.18) {
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);

  overtone.type = 'sine';
  overtone.frequency.setValueAtTime(freq * 2, now);

  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.05, now);
  overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.6);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  overtone.connect(overtoneGain);
  overtoneGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  overtone.start(now);
  osc.stop(now + duration + 0.02);
  overtone.stop(now + duration + 0.02);
}

export function stopKidsSongBeat() {
  if (songTimerId) {
    clearInterval(songTimerId);
    songTimerId = null;
  }
  songStepIndex = 0;
}

export function startKidsSongBeat(isMuted = false, patternIdx = 0, onBeatStep = null) {
  stopKidsSongBeat();
  if (isMuted) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  const melody = MELODY_PATTERNS[patternIdx % MELODY_PATTERNS.length];
  const stepMs = 235; // ~128 BPM eighth-note groove

  const tick = () => {
    const step = songStepIndex % 16;
    const now = ctx.currentTime;

    // Kick on 0, 4, 8, 12; cheerful clap on 4, 12 (backbeat) & light tick on offbeats
    if (step % 4 === 0) {
      triggerKick(ctx, now);
    }
    if (step === 4 || step === 12) {
      triggerClap(ctx, now);
    }

    const bassFreq = BASS_PATTERN[step];
    if (bassFreq) {
      triggerMarimbaNote(ctx, bassFreq, now, 0.32, 0.16);
    }

    const melodyFreq = melody[step];
    if (melodyFreq) {
      triggerMarimbaNote(ctx, melodyFreq, now, 0.2, 0.17);
    }

    if (onBeatStep) {
      onBeatStep(songStepIndex);
    }
    songStepIndex += 1;
  };

  tick();
  songTimerId = setInterval(tick, stepMs);
}

