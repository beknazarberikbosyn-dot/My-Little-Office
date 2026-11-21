'use strict';
/* Синтезированные звуки и чиптюн-музыка на WebAudio — без внешних файлов */
const Sfx = (() => {
  let ac = null, master = null, sfxBus = null, musBus = null;
  let muted = false, musicOn = false, chaos = 0;
  let step = 0, nextT = 0, timer = null, noiseBuf = null, track = 'office';
  const MUS_VOL = { office: 0.16, calm: 0.3 };

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination);
      sfxBus = ac.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
      musBus = ac.createGain(); musBus.gain.value = 0.16; musBus.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; }
  }

  function tone(freq, dur, type = 'square', vol = 0.2, when = 0, dest, slide = 0) {
    if (!ac) return;
    const t = ac.currentTime + when;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.linearRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sfxBus);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol = 0.3, when = 0, freq = 1200, dest, type = 'lowpass') {
    if (!ac) return;
    const t = ac.currentTime + when;
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || sfxBus);
    s.start(t); s.stop(t + dur + 0.02);
  }

  const S = {
    click() { tone(720, 0.04, 'square', 0.08); },
    hover() { tone(980, 0.02, 'square', 0.03); },
    open() { tone(520, 0.05, 'square', 0.1); tone(780, 0.07, 'square', 0.1, 0.05); },
    close() { tone(600, 0.05, 'square', 0.09); tone(420, 0.07, 'square', 0.09, 0.05); },
    pickup() { tone(400, 0.06, 'triangle', 0.2, 0, null, 200); },
    stamp() { noise(0.14, 0.7, 0, 420); tone(85, 0.16, 'sine', 0.7); tone(60, 0.2, 'triangle', 0.4, 0.02); },
    paper() { noise(0.18, 0.18, 0, 4000, null, 'highpass'); },
    coin() { tone(988, 0.07, 'square', 0.12); tone(1319, 0.16, 'square', 0.12, 0.07); },
    good() { tone(523, 0.08, 'square', 0.12); tone(659, 0.08, 'square', 0.12, 0.08); tone(784, 0.16, 'square', 0.12, 0.16); },
    bad() { tone(330, 0.14, 'sawtooth', 0.14); tone(220, 0.26, 'sawtooth', 0.14, 0.13); },
    alarm() { for (let i = 0; i < 4; i++) tone(i % 2 ? 660 : 880, 0.12, 'square', 0.1, i * 0.13); },
    ring() { for (let i = 0; i < 8; i++) tone(i % 2 ? 1175 : 1397, 0.05, 'square', 0.07, i * 0.055); },
    blip() { tone(1500 + Math.random() * 300, 0.018, 'square', 0.025); },
    step() { noise(0.03, 0.05, 0, 700); },
    duck() { tone(900, 0.08, 'square', 0.08, 0, null, -400); tone(820, 0.1, 'square', 0.07, 0.09, null, -380); },
    shout() { tone(220 + Math.random() * 80, 0.18, 'sawtooth', 0.05, 0, null, 120); },
    fanfare() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 'square', 0.12, i * 0.12));
      tone(1047, 0.5, 'triangle', 0.15, 0.5);
    },
    doom() { [392, 349, 311, 262].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.12, i * 0.28)); },
    tally() { tone(1200, 0.03, 'square', 0.06); },
    meow() { tone(720, 0.12, 'triangle', 0.08, 0, null, 260); tone(980, 0.18, 'triangle', 0.07, 0.11, null, -420); },
    purr() { for (let i = 0; i < 6; i++) noise(0.06, 0.12, i * 0.07, 180); },
    flush() { noise(0.6, 0.18, 0, 900); },
    knock() { noise(0.05, 0.4, 0, 500); noise(0.05, 0.4, 0.14, 500); noise(0.05, 0.35, 0.28, 500); },
    /* пролог: переход сквозь время и гудок паровоза */
    warp() { tone(180, 1.5, 'sine', 0.1, 0, null, 900); tone(270, 1.3, 'triangle', 0.05, 0.12, null, 1100); noise(1.3, 0.05, 0, 2400, null, 'bandpass'); },
    whistle() { [0, 0.6].forEach(d => { tone(740, 0.5, 'sine', 0.07, d); tone(932, 0.5, 'sine', 0.05, d); }); noise(0.8, 0.04, 0.1, 5000, null, 'highpass'); },
  };

  /* ---------- Музыка: простой бодрый луп в духе пиксельных ферм ---------- */
  const N = m => 440 * Math.pow(2, (m - 69) / 12);
  // 4 такта × 8 восьмых
  const LEAD = [
    65, 0, 69, 0, 72, 0, 69, 72,   67, 0, 72, 0, 76, 74, 72, 0,
    69, 0, 74, 0, 77, 0, 74, 72,   70, 69, 67, 0, 65, 0, 0, 0,
    65, 0, 69, 72, 77, 0, 76, 0,   74, 0, 72, 0, 70, 69, 67, 0,
    69, 72, 74, 0, 72, 0, 69, 0,   67, 0, 64, 0, 65, 0, 0, 0,
  ];
  const BASS = [41, 48, 50, 46, 41, 46, 45, 48];

  /* ---------- Спокойная мелодия пролога: I–V–vi–IV, мягкие треугольники и арфа-арпеджио ---------- */
  const CALM_CH = [[60, 64, 67], [59, 62, 67], [57, 60, 64], [57, 60, 65], [60, 64, 67], [59, 62, 67], [57, 60, 65], [55, 59, 62]];
  const CALM_BASS = [48, 43, 45, 41, 48, 43, 41, 43];
  const CALM_MEL = [
    76, 0, 0, 79, 0, 0, 76, 74,   74, 0, 0, 0, 71, 0, 74, 0,
    72, 0, 0, 76, 0, 0, 74, 72,   69, 0, 0, 0, 0, 0, 72, 0,
    76, 0, 79, 0, 81, 0, 79, 76,  74, 0, 0, 79, 0, 0, 74, 0,
    72, 0, 74, 0, 76, 0, 72, 69,  71, 0, 0, 0, 74, 0, 0, 0,
  ];
  function schedCalm(i, dur, t0) {
    const bar = Math.floor(i / 8) % 8, k = i % 8, ch = CALM_CH[bar];
    const m = CALM_MEL[i % CALM_MEL.length];
    if (m) {
      tone(N(m), dur * 2.4, 'triangle', 0.17, t0, musBus);
      tone(N(m), dur * 1.6, 'sine', 0.05, t0 + dur * 3, musBus);   /* мягкое эхо */
    }
    tone(N(ch[[0, 1, 2, 1][k % 4]] + (k >= 4 ? 12 : 0)), dur * 1.8, 'sine', 0.06, t0, musBus);
    if (k === 0) {
      tone(N(CALM_BASS[bar]), dur * 7, 'triangle', 0.2, t0, musBus);
      ch.forEach(n => tone(N(n - 12), dur * 8, 'sine', 0.03, t0, musBus));
    }
    if (k === 4) tone(N(CALM_BASS[bar] + 7), dur * 3, 'triangle', 0.1, t0, musBus);
  }

  function sched() {
    if (!ac || !musicOn) return;
    while (nextT < ac.currentTime + 0.2) {
      if (track === 'calm') {
        const dur = 60 / 78 / 2;
        schedCalm(step % 64, dur, Math.max(0, nextT - ac.currentTime));
        step++;
        nextT += dur;
        continue;
      }
      const bpm = 100 + chaos * 0.55;
      const dur = 60 / bpm / 2;
      const i = step % LEAD.length;
      const m = LEAD[i];
      const crazy = chaos > 60;
      const t0 = nextT - ac.currentTime;
      if (m) {
        const det = crazy ? (Math.random() - 0.5) * chaos * 0.25 : 0;
        tone(N(m) + det, dur * 0.9, crazy ? 'sawtooth' : 'square', crazy ? 0.09 : 0.11, Math.max(0, t0), musBus);
      }
      if (i % 2 === 0) {
        const b = BASS[Math.floor(i / 8) % BASS.length];
        tone(N(b), dur * 1.8, 'triangle', 0.25, Math.max(0, t0), musBus);
      }
      if (chaos > 35 && i % 2 === 1) noise(0.04, 0.08 + chaos / 900, Math.max(0, t0), 6000, musBus, 'highpass');
      if (chaos > 65 && i % 4 === 0) { tone(110, 0.12, 'sine', 0.35, Math.max(0, t0), musBus, -60); }
      step++;
      nextT += dur;
    }
  }

  function startMusic() {
    if (!ac) return;
    musicOn = true;
    nextT = ac.currentTime + 0.1;
    if (!timer) timer = setInterval(sched, 50);
  }
  function stopMusic() { musicOn = false; }
  /* Смена мелодии: 'office' — бодрый офисный луп, 'calm' — спокойная тема пролога. Плавный кроссфейд */
  function setTrack(name) {
    if (track === name) return;
    if (!ac || !musicOn) {
      track = name; step = 0;
      if (musBus) { musBus.gain.cancelScheduledValues(0); musBus.gain.value = MUS_VOL[name]; }
      return;
    }
    const g = musBus.gain, now = ac.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0.0001, now + 0.5);
    setTimeout(() => {
      track = name; step = 0; nextT = ac.currentTime + 0.05;
      const n = ac.currentTime;
      g.cancelScheduledValues(n); g.setValueAtTime(0.0001, n); g.linearRampToValueAtTime(MUS_VOL[name], n + 0.8);
    }, 520);
  }

  function play(name) { if (!ac || muted) return; try { S[name] && S[name](); } catch (e) { /* звук — не критично */ } }
  function setMuted(m) {
    muted = m;
    if (master) master.gain.value = m ? 0 : 0.55;
  }
  return {
    init, play, startMusic, stopMusic, setTrack,
    setChaos: c => { chaos = c; },
    toggleMute() { setMuted(!muted); return muted; },
    isMuted: () => muted,
  };
})();
