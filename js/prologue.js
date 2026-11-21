'use strict';
/* Пролог: пиксельная кат-сцена об эволюции лидерства — от пещеры до офиса «Кря Индастриз».
   Всё рисуется кодом, как и остальная игра. Клик / пробел — следующая фраза, Esc — пропустить. */
const Prologue = (() => {
  const $ = id => document.getElementById(id);
  const R = (x, y, w, h, c) => Spr.R(x, y, w, h, c);
  const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const ease = q => (q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2);
  const easeOut = q => 1 - Math.pow(1 - q, 3);
  const TOP = 16, BOT = 228;           /* кинематографические полосы сверху и снизу */
  const CPS = 42, FADE = 0.9, WARP = 2.8;

  let C = null, done = null, t = 0, si = 0, li = 0, lt = 0, st = 0, outT = -1, mode = 'off', wt = 0;
  let capKey = '', eraOn = false, whistled = false;

  /* ---------- Аксессуары поверх головы (hy — верх головы) ---------- */
  function headband(x, hy) { R(x - 4, hy + 1, 8, 1, '#c0392b'); R(x + 3, hy - 4, 1, 5, '#f3e2a0'); R(x + 4, hy - 5, 1, 3, '#e8c070'); }
  function laurel(x, hy) {
    const g = '#4f8f32', l = '#7ac04a';
    R(x - 5, hy + 1, 1, 3, g); R(x + 4, hy + 1, 1, 3, g); R(x - 4, hy - 1, 8, 1, g);
    R(x - 3, hy - 2, 1, 1, l); R(x, hy - 2, 1, 1, l); R(x + 2, hy - 2, 1, 1, l); R(x - 5, hy, 1, 1, l); R(x + 4, hy, 1, 1, l);
  }
  function crown(x, hy) {
    R(x - 4, hy - 3, 8, 3, '#ffd23f'); R(x - 4, hy - 5, 1, 2, '#ffd23f'); R(x - 1, hy - 5, 2, 2, '#ffd23f'); R(x + 3, hy - 5, 1, 2, '#ffd23f');
    R(x - 4, hy - 1, 8, 1, '#c79a1a'); R(x - 1, hy - 2, 2, 1, '#c0392b');
  }
  function tophat(x, hy) {
    R(x - 4, hy - 8, 8, 7, '#1a1a1e'); R(x - 3, hy - 7, 1, 4, '#3a3a44');
    R(x - 4, hy - 3, 8, 1, '#7a1f1f'); R(x - 6, hy - 1, 12, 1, '#1a1a1e');
  }
  function helmet(x, hy) {
    R(x - 5, hy - 2, 10, 4, '#c8a040'); R(x - 5, hy + 2, 1, 4, '#c8a040'); R(x + 4, hy + 2, 1, 4, '#c8a040');
    R(x - 3, hy - 5, 6, 3, '#c0392b'); R(x - 2, hy - 6, 4, 1, '#c0392b');
  }
  function sash(x, top, col) { for (let k = 0; k < 5; k++) R(x - 5 + k * 2, top + k * 2 - 1, 2, 2, col); }

  /* ---------- 1. Пещера ---------- */
  const MAMMOTH = Spr.bake([
    '.........########.........',
    '......###oooooooo###......',
    '....##ooooooooooooooo##...',
    '...#oooooooooooooooooooo#.',
    '..#o#ooooooooooooooooooo#.',
    '..#oooooooooooooooooooooo#',
    '.#oowwooooooooooooooooooo#',
    '.#o#.ww#oooooooooooooooo#.',
    '#oo#...w#ooooooooooooooo#.',
    '#o#.....#oo#oooooooo#oo#..',
    '#o#.....#oo#.#oooo#.#oo#..',
    '.#......#oo#.#oo#.#.#oo#..',
    '........#oo#.#oo#...#oo#..',
    '........####.####...####..',
  ], { '#': '#2a160c', o: '#b0442a', w: '#efe2c0' });
  const FUR = ['#8a6038', '#7a5030', '#9a7046', '#6e4a2a', '#866040'];
  const CSKIN = ['#c08a5e', '#d9a47a', '#9a6640', '#eec39a', '#b07a50'];
  const caveLook = i => ({
    skin: CSKIN[i % 5], hair: ['#2b1d14', '#4a2f1c', '#1b1b22', '#7a4a24'][i % 4], hairStyle: i % 2 ? 'long' : 'spiky',
    shirt: FUR[i % 5], skirt: U.shade(FUR[i % 5], -22), pants: CSKIN[i % 5], beard: i === 1 || i === 3,
  });
  const CHIEF = { skin: '#d9a47a', hair: '#3a2414', hairStyle: 'long', shirt: '#a8743e', skirt: '#5a3a20', pants: '#d9a47a', beard: true };
  const TRIBE = [[46, 210], [76, 214], [106, 210], [134, 216], [204, 214]];

  function handprint(x, y, c) {
    R(x, y + 4, 5, 5, c); R(x, y + 1, 1, 3, c); R(x + 1, y, 1, 4, c); R(x + 2, y, 1, 4, c); R(x + 3, y + 1, 1, 3, c); R(x + 5, y + 5, 1, 2, c);
  }
  function hunter(x, y, s) {
    const k = '#22140c';
    R(x, y, 3, 3, k); R(x + 1, y + 3, 1, 6, k); R(x - 1, y + 5, 5, 1, k);
    R(x, y + 9, 1, 4, k); R(x + 2, y + 9, 1, 4, k);
    for (let j = 0; j < 6; j++) R(x + 1 + s * (2 + j), y + 7 - j * 2, 1, 2, '#3a2414');
    R(x + 1 + s * 8, y - 5, 1, 2, '#b0442a');
  }
  function dotted(x1, y1, x2, y2, c) {
    const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 3);
    for (let i = 0; i <= n; i += 1) R(U.lerp(x1, x2, i / n), U.lerp(y1, y2, i / n), 1, 1, c);
    R(x2 - 1, y2 - 1, 3, 3, c);
  }
  function caveArt(pp) {
    const items = [
      [0.0, () => C.drawImage(MAMMOTH, 352, 66, 52, 28)],
      [0.2, () => hunter(312, 116, 1)],
      [0.3, () => hunter(330, 130, 1)],
      [0.4, () => hunter(430, 114, -1)],
      [0.5, () => hunter(412, 132, -1)],
      [0.6, () => dotted(320, 110, 352, 90, '#d08a3a')],
      [0.68, () => dotted(338, 124, 362, 98, '#d08a3a')],
      [0.76, () => dotted(426, 108, 404, 90, '#d08a3a')],
      [0.84, () => dotted(410, 126, 394, 98, '#d08a3a')],
      [0.92, () => { for (let a = 0; a < 40; a++) { const g = (a / 40) * Math.PI * 2; R(378 + Math.cos(g) * 64, 100 + Math.sin(g) * 40, 1, 1, '#e8b060'); } }],
    ];
    items.forEach(([th, f]) => {
      const a = U.clamp((pp - th) / 0.07, 0, 1);
      if (a <= 0) return;
      C.save(); C.globalAlpha = a; f(); C.restore();
    });
  }
  function fire(x, y, big) {
    R(x - 15, y + 1, 4, 3, '#4a4440'); R(x + 12, y + 1, 4, 3, '#4a4440');
    R(x - 12, y, 24, 3, '#5a3a20'); R(x - 10, y - 2, 20, 2, '#6e4a2a');
    const n = big ? 7 : 3, w = big ? 3 : 2;
    for (let k = 0; k < n; k++) {
      const edge = 1 - Math.abs(k - (n - 1) / 2) / (n / 2 + 0.5);
      const h = (big ? 6 : 3) + (Math.sin(t * 10 + k * 1.9) * 0.5 + 0.5) * (big ? 12 : 5) * edge;
      const fx = x - (n * w) / 2 + k * w;
      R(fx, y - 2 - h, w, h, k % 2 ? '#ff8a1c' : '#ffb02a');
      R(fx, y - 2 - h * 0.55, w, h * 0.55, '#ffe06a');
    }
    if (big) for (let i = 0; i < 7; i++) {
      const ph = (t * 0.7 + rnd(i)) % 1;
      R(x + Math.sin(i * 3 + t * 2) * 8, y - 14 - ph * 60, 1, 1, `rgba(255,180,70,${1 - ph})`);
    }
  }
  function glow(x, y, r, a) {
    const g = C.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, `rgba(255,150,60,${a})`); g.addColorStop(1, 'rgba(255,120,40,0)');
    C.save(); C.globalCompositeOperation = 'lighter'; C.fillStyle = g; C.fillRect(x - r, y - r, r * 2, r * 2); C.restore();
  }
  function cave(p) {
    R(0, 0, W, H, '#120a08');
    R(0, TOP, W, BOT - TOP, '#25180f');
    for (let i = 0; i < 160; i++) R(rnd(i) * W | 0, TOP + (rnd(i + 400) * 186 | 0), 4 + (rnd(i + 800) * 16 | 0), 2 + (rnd(i + 1200) * 3 | 0), ['#33231a', '#1e130c', '#2c1d14'][i % 3]);
    /* выход из пещеры: ночь */
    R(0, 44, 46, 120, '#0e1630');
    for (let i = 0; i < 18; i++) if ((Math.floor(t * 2 + i) % 7) !== 0) R(rnd(i + 30) * 36 | 0, 48 + (rnd(i + 60) * 90 | 0), 1, 1, '#cfe0ff');
    R(12, 60, 8, 8, '#f4f0d8'); R(15, 59, 7, 8, '#0e1630');
    R(0, 140, 46, 24, '#1a2a2a'); for (let x = 0; x < 46; x += 6) R(x, 134 + (rnd(x) * 8 | 0), 4, 10, '#13201f');
    for (let y = 40; y < 166; y += 6) R(38 + (rnd(y) * 8 | 0), y, 14, 6, '#25180f');
    R(0, 36, 54, 8, '#25180f');
    /* стена для рисунка */
    R(282, 40, 180, 128, '#5e4230'); R(278, 48, 4, 112, '#5e4230'); R(462, 50, 4, 104, '#5e4230'); R(288, 36, 166, 4, '#5e4230'); R(290, 168, 160, 4, '#5e4230');
    for (let i = 0; i < 70; i++) R(282 + (rnd(i + 50) * 178 | 0), 40 + (rnd(i + 90) * 126 | 0), 2, 1, i % 2 ? '#6c4c38' : '#523826');
    handprint(298, 48, '#9a4a2a'); handprint(440, 144, '#7a3a20'); handprint(450, 52, '#9a4a2a');
    const pp = U.clamp(p * 1.7, 0, 1);
    caveArt(pp);
    /* сталактиты */
    for (let x = 0; x < W; x += 18) { const h = 4 + (rnd(x + 7) * 18 | 0); R(x + 2, TOP, 12, h, '#1a100a'); R(x + 5, TOP + h, 6, 4, '#1a100a'); R(x + 7, TOP + h + 4, 2, 3, '#1a100a'); }
    /* пол и камень вождя */
    R(0, 198, W, BOT - 198, '#2e1e14'); R(0, 198, W, 2, '#3e2a1c');
    for (let i = 0; i < 30; i++) R(rnd(i + 70) * W, 202 + rnd(i + 20) * 24, 3, 1, '#3a2618');
    R(248, 172, 48, 28, '#4a3424'); R(252, 168, 40, 4, '#4a3424'); R(252, 168, 40, 1, '#5e4430'); R(250, 196, 46, 3, '#2a1a10');
    /* факел на стене */
    R(466, 98, 3, 14, '#6e4a2a'); fire(467, 98, false);
    fire(168, 206, true);
    /* племя */
    const cheer = p > 0.8;
    TRIBE.forEach(([x, y], i) => {
      const L = caveLook(i);
      const right = i < 4;
      const bob = !cheer && Math.floor(t * 1.3 + i * 0.7) % 5 === 0 ? 1 : 0;
      Spr.person(x, y + bob, L, { sit: true, dir: right ? 'right' : 'left', arms: cheer && Math.floor(t * 3 + i) % 2 ? 'up' : 'down', frame: Math.floor(t * 4 + i), mood: cheer ? 'happy' : 'normal' });
    });
    /* вождь: сперва рисует, потом объясняет план племени */
    const cx = 272, cy = 170;
    if (pp < 1) {
      Spr.person(cx, cy, CHIEF, { dir: 'right', arms: 'point', high: true, frame: Math.floor(t * 4) });
      if (Math.floor(t * 8) % 3 === 0) R(cx + 12, cy - 22 + (Math.floor(t * 8) % 4), 1, 1, '#2a160c');
    } else if (Math.floor(t / 1.6) % 2) {
      Spr.person(cx, cy, CHIEF, { dir: 'right', arms: 'point', high: true, frame: 0 });
    } else {
      Spr.person(cx, cy, CHIEF, { dir: 'down', arms: 'up', frame: Math.floor(t * 3), mood: 'happy' });
    }
    headband(cx, cy - 24);
    /* свет костра и тьма по углам */
    const r = 150 + Math.sin(t * 7) * 6 + Math.sin(t * 13) * 3;
    glow(168, 196, r, 0.2); glow(467, 92, 60, 0.12);
    const d = C.createRadialGradient(250, 150, 90, 250, 150, 300);
    d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,0.62)');
    C.fillStyle = d; C.fillRect(0, TOP, W, BOT - TOP);
  }

  /* ---------- 2. Древний Рим ---------- */
  const SSKIN = ['#eec39a', '#d9a47a', '#f1c9a5', '#c08a5e', '#e8b88a', '#f6d2b0'];
  const senLook = i => ({
    skin: SSKIN[i % 6], hair: ['#8a8a8a', '#1b1b22', '#e0e0e0', '#4a2f1c', '#8a8a8a', '#2b1d14'][i % 6], hairStyle: i % 3 === 2 ? 'bald' : 'short',
    shirt: '#f4f0e6', skirt: '#ece4d2', pants: SSKIN[i % 6], beard: i === 4 || i === 9,
  });
  const EMPEROR = { skin: '#eec39a', hair: '#4a2f1c', shirt: '#f4f0e6', jacket: '#7a1a3a', skirt: '#f4f0e6', pants: '#eec39a' };
  const LEGION = { skin: '#d9a47a', hair: '#2b1d14', shirt: '#a8241c', skirt: '#8a1a14', pants: '#d9a47a' };
  const COLS = [16, 84, 152, 220, 288, 356, 424];

  function rome(p) {
    R(0, TOP, W, BOT - TOP, '#e9dfc8');
    /* проёмы между колоннами: небо, холмы, кипарисы, акведук */
    for (let i = 0; i < COLS.length - 1; i++) {
      const gx = COLS[i] + 16, gw = COLS[i + 1] - gx;
      R(gx, 56, gw, 94, '#9fd0ee'); R(gx, 104, gw, 46, '#b8dcf0');
      const cl = ((i * 37 + t * 4) % (gw + 30)) - 20;
      R(gx + cl, 70 + (i % 3) * 8, 18, 4, '#ffffff'); R(gx + cl + 4, 67 + (i % 3) * 8, 9, 3, '#ffffff');
      R(gx, 132, gw, 18, '#9ab870'); R(gx, 128 + (i % 2) * 3, gw, 4, '#a8c47c');
      if (i % 2 === 0) { R(gx + 12, 112, 4, 20, '#3f6e32'); R(gx + 13, 108, 2, 4, '#3f6e32'); R(gx + 36, 116, 3, 16, '#3f6e32'); }
      else { R(gx, 118, gw, 4, '#d8c8a8'); for (let a = gx + 2; a < gx + gw; a += 12) R(a, 122, 3, 10, '#d8c8a8'); }
      R(gx, 56, gw, 4, '#a8241c'); R(gx, 60, 6, 22, '#a8241c'); R(gx + gw - 6, 60, 6, 22, '#a8241c'); R(gx + 6, 60, 4, 8, '#8a1a14'); R(gx + gw - 10, 60, 4, 8, '#8a1a14');
    }
    /* колонны */
    COLS.forEach(x => {
      R(x, 50, 16, 132, '#f6f0e4'); R(x + 12, 50, 4, 132, '#d8ccb4');
      R(x + 4, 52, 1, 128, '#e2d8c4'); R(x + 8, 52, 1, 128, '#e2d8c4');
      R(x - 3, 46, 22, 5, '#efe6d4'); R(x - 4, 44, 24, 2, '#d8ccb4'); R(x - 3, 178, 22, 4, '#d8ccb4');
    });
    /* фронтон с надписью */
    R(0, TOP, W, 30, '#efe6d4'); R(0, TOP + 26, W, 2, '#cfc2a8');
    for (let x = 2; x < W; x += 8) R(x, TOP + 20, 4, 4, '#d8ccb4');
    Font.draw(C, 'SENATVS · POPVLVSQVE · ROMANVS', W / 2, TOP + 10, '#9a8660', { size: 7, face: 'tick', align: 'center', weight: 700 });
    /* знамёна SPQR */
    [84, 220].forEach(x => {
      R(x - 4, 66, 24, 46, '#a8241c'); R(x - 4, 66, 24, 2, '#ffd23f'); R(x - 4, 110, 24, 2, '#ffd23f');
      for (let k = 0; k < 6; k++) R(x - 4 + k * 4, 112, 2, 3, '#a8241c');
      R(x + 6, 74, 4, 5, '#ffd23f'); R(x + 1, 77, 14, 2, '#ffd23f'); R(x + 3, 75, 2, 2, '#ffd23f'); R(x + 11, 75, 2, 2, '#ffd23f');
      Font.draw(C, 'SPQR', x + 8, 98, '#ffd23f', { size: 7, face: 'sign', align: 'center' });
    });
    /* пол */
    R(0, 182, W, BOT - 182, '#ddd2bc');
    for (let y = 184; y < BOT; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < W; x += 16) R(x, y, 8, 4, '#cbbfa6');
    /* скамьи сенаторов */
    R(8, 168, 236, 14, '#d6cab2'); R(8, 168, 236, 1, '#efe6d4');
    R(18, 200, 236, 6, '#b89a6a'); R(18, 200, 236, 1, '#d0b080');
    const ovation = p > 0.78;
    const seat = (x, y, i) => {
      const up = ovation ? Math.floor(t * 3 + i) % 2 : Math.floor(t * 0.7 + i * 1.3) % 9 === 0;
      Spr.person(x, y, senLook(i), { sit: true, dir: 'right', arms: up ? 'up' : 'down', frame: Math.floor(t * 4 + i), mood: ovation ? 'happy' : 'normal' });
      sash(x, y - 10, i % 2 ? '#8a1a3a' : '#a8241c');
    };
    [30, 62, 94, 126, 158, 190].forEach((x, i) => seat(x, 168, i));
    [46, 78, 110, 142, 174, 206].forEach((x, i) => seat(x, 206, i + 6));
    /* возвышение, карта на подставке */
    R(296, 182, 176, 8, '#cfc3ab'); R(296, 182, 176, 1, '#e8dcc4'); R(304, 176, 168, 6, '#d8ccb4'); R(304, 176, 168, 1, '#efe6d4');
    R(352, 100, 3, 76, '#6a4a2a'); R(436, 100, 3, 76, '#6a4a2a'); R(352, 150, 87, 2, '#6a4a2a');
    R(344, 64, 104, 74, '#efdcb0'); R(342, 61, 108, 4, '#c8a870'); R(342, 136, 108, 4, '#c8a870');
    R(346, 66, 100, 14, '#9cc4d8'); for (let x = 350; x < 444; x += 9) R(x, 70 + (x % 2) * 4, 4, 1, '#c4e0ec');
    R(346, 80, 46, 56, '#d8b878'); R(352, 78, 30, 2, '#d8b878'); R(372, 124, 10, 12, '#d8b878');
    R(398, 80, 48, 56, '#b8c47a'); R(404, 78, 36, 2, '#b8c47a');
    for (let y = 82; y < 134; y += 4) R(394 + ((y / 4) % 2), y, 1, 2, '#7a5a3a');
    R(412, 96, 5, 1, '#7a6a4a'); R(413, 94, 3, 2, '#7a6a4a'); R(414, 93, 1, 1, '#7a6a4a'); R(422, 100, 5, 1, '#7a6a4a'); R(423, 98, 3, 2, '#7a6a4a');
    for (let y = 82; y < 132; y += 2) R(430 + Math.round(Math.sin(y * 0.3) * 2), y, 1, 2, '#6a9ac0');
    R(360, 100, 5, 5, '#a8241c'); R(361, 98, 1, 2, '#5a3a20'); R(362, 96, 3, 2, '#ffd23f');
    R(424, 112, 5, 5, '#2a4a2a');
    const ap = U.clamp((p - 0.18) / 0.45, 0, 1), ap2 = U.clamp((p - 0.42) / 0.35, 0, 1);
    const route = (x1, y1, x2, y2, q) => {
      if (q <= 0) return;
      const n = 16;
      for (let i = 0; i < n * q; i += 2) R(U.lerp(x1, x2, i / n), U.lerp(y1, y2, i / n) - Math.sin((i / n) * Math.PI) * 8, 2, 2, '#a8241c');
      if (q >= 1) { R(x2 - 2, y2 - 1, 4, 3, '#a8241c'); R(x2 - 1, y2 - 3, 2, 7, '#a8241c'); }
      const lx = U.lerp(x1, x2, q * 0.85), ly = U.lerp(y1, y2, q * 0.85) - Math.sin(q * 0.85 * Math.PI) * 8;
      R(lx - 2, ly - 6, 4, 3, '#7a1a14');
    };
    route(366, 104, 420, 114, ap);
    route(362, 96, 414, 86, ap2);
    /* император указывает на карту */
    const ex = 318, ey = 176;
    if (Math.floor(t / 2.2) % 3 === 2) Spr.person(ex, ey, EMPEROR, { dir: 'down', arms: 'up', frame: Math.floor(t * 2) });
    else {
      Spr.person(ex, ey, EMPEROR, { dir: 'down', arms: 'point', frame: Math.floor(t * 1.5) });
      for (let k = 0; k < 7; k++) R(ex + 13 + k * 2, ey - 16 - k, 2, 1, '#8a5a2a');
    }
    laurel(ex, ey - 24);
    /* легионер у края */
    const gx = 462, gy = 176;
    R(gx + 7, gy - 40, 1, 38, '#8a5a2a'); R(gx + 6, gy - 43, 3, 3, '#c8c8d0');
    Spr.person(gx, gy, LEGION, { dir: 'left', frame: 0 });
    helmet(gx, gy - 24);
    R(gx - 9, gy - 15, 6, 13, '#a8241c'); R(gx - 7, gy - 10, 2, 2, '#ffd23f');
  }

  /* ---------- 3. Средневековая Европа ---------- */
  const KING = { skin: '#f1c9a5', hair: '#a8432a', hairStyle: 'long', beard: true, shirt: '#ffd23f', jacket: '#2c3e7a', pants: '#3a2a50' };
  const ADVISOR = { skin: '#eec39a', hair: '#8a8a8a', hairStyle: 'bald', shirt: '#4a6a3a', pants: '#3a3a2a', beard: true };
  const mason = i => ({ skin: CSKIN[(i + 2) % 5], hair: ['#4a2f1c', '#2b1d14', '#7a4a24'][i % 3], shirt: ['#8a6a4a', '#7a8a5a', '#9a6a4a', '#6a5a7a'][i % 4], pants: '#5a4a3a', cap: ['#6a4a2a', '#a8432a', '#4a5a3a'][i % 3] });
  function cloud(x, y) { R(x, y + 4, 34, 6, '#ffffff'); R(x + 6, y, 14, 6, '#ffffff'); R(x + 18, y + 2, 10, 4, '#ffffff'); R(x, y + 9, 34, 1, '#e4f2fa'); }
  function stones(x, y, w, h) {
    R(x, y, w, h, '#a19f98');
    for (let yy = y, r = 0; yy < y + h; yy += 6, r++) {
      R(x, yy, w, 1, '#7c7a74');
      for (let xx = x + (r % 2 ? 6 : 0); xx < x + w; xx += 12) { R(xx, yy, 1, 6, '#7c7a74'); R(xx + 1, yy + 1, 10, 1, '#b6b4ae'); }
    }
  }
  function crenel(x, y, w) { for (let xx = x; xx < x + w; xx += 8) stones(xx, y - 6, 5, 6); }
  function castle(p) {
    ['#7cc4ec', '#8ccdf0', '#9fd6f2', '#b4e0f4', '#c8e8f4'].forEach((c, i) => R(0, TOP + i * 20, W, 20, c));
    R(0, TOP + 100, W, 100, '#c8e8f4');
    R(48, 38, 24, 12, '#fff2a0'); R(52, 34, 16, 20, '#fff2a0'); R(56, 30, 8, 28, '#fff6c0');
    for (let i = 0; i < 5; i++) cloud(((i * 130 + t * 5) % (W + 80)) - 60, 34 + (i % 3) * 16);
    for (let x = 0; x < W; x += 4) { const h = 24 + Math.sin(x * 0.02) * 10 + Math.sin(x * 0.05) * 4; R(x, 160 - h, 4, h + 30, '#9ccc80'); }
    for (let x = 0; x < W; x += 4) { const h = 14 + Math.sin(x * 0.03 + 2) * 8; R(x, 176 - h, 4, h + 20, '#7ab85a'); }
    R(0, 186, W, BOT - 186, '#6aa84a');
    for (let i = 0; i < 40; i++) R(rnd(i + 5) * W, 190 + rnd(i + 9) * 36, 2, 1, '#88c460');
    R(150, 200, 140, 8, '#b08a5a'); R(150, 200, 140, 1, '#c8a070');
    /* замок растёт по ходу рассказа */
    const q = ease(p);
    stones(236, 70, 36, 126); crenel(234, 70, 40);
    R(248, 96, 8, 12, '#3a3a40'); R(249, 94, 6, 2, '#3a3a40'); R(248, 132, 8, 12, '#3a3a40'); R(249, 130, 6, 2, '#3a3a40');
    R(253, 40, 2, 30, '#5a3a20');
    for (let k = 0; k < 6; k++) R(255 + k * 2, 42 + Math.round(Math.sin(t * 5 - k * 0.8) * 1.5), 2, 10, k % 2 ? '#c0392b' : '#d4453a');
    R(259, 45 + Math.round(Math.sin(t * 5 - 2) * 1.5), 3, 3, '#ffd23f');
    const wallH = Math.floor((30 + 48 * q) / 6) * 6;
    stones(272, 196 - wallH, 128, wallH);
    if (q > 0.97) crenel(272, 196 - wallH, 128);
    R(324, 162, 24, 34, '#3a2a20'); R(326, 160, 20, 2, '#3a2a20'); R(327, 164, 18, 32, '#6a4a2a'); R(327, 172, 18, 1, '#3a2a20'); R(327, 184, 18, 1, '#3a2a20');
    const towH = Math.floor((40 + 84 * q) / 6) * 6;
    stones(400, 196 - towH, 36, towH);
    /* леса вокруг недостроенной башни */
    const scTop = 196 - towH - 14;
    R(396, scTop, 2, 196 - scTop, '#8a5a2a'); R(438, scTop, 2, 196 - scTop, '#8a5a2a');
    for (let yy = 190; yy > scTop; yy -= 24) R(392, yy, 52, 2, '#a0703a');
    R(392, scTop + 12, 52, 2, '#a0703a');
    for (let yy = 196; yy > scTop + 14; yy -= 4) R(442, yy, 4, 1, '#8a5a2a');
    R(442, scTop + 14, 1, 196 - scTop - 14, '#8a5a2a'); R(446, scTop + 14, 1, 196 - scTop - 14, '#8a5a2a');
    Spr.person(418, scTop + 12, mason(3), { dir: 'down', arms: 'hammer', frame: Math.floor(t * 3) });
    /* кран с колесом */
    const wallTop = 196 - wallH;
    R(388, 54, 3, 142, '#7a4a24'); R(330, 54, 62, 3, '#7a4a24');
    for (let k = 0; k < 10; k++) R(388 - k * 3, 58 + k * 3, 2, 2, '#7a4a24');
    const yb = U.lerp(70, wallTop - 10, 0.5 - 0.5 * Math.cos(t * 0.9));
    R(333, 57, 1, yb - 57, '#4a3a2a'); R(328, yb, 12, 8, '#a8a6a0'); R(328, yb, 12, 1, '#c8c6c0'); R(328, yb + 7, 12, 1, '#7c7a74');
    const wr = 12, wcx = 370, wcy = 182;
    for (let a = 0; a < 48; a++) { const g = (a / 48) * Math.PI * 2; R(wcx + Math.cos(g) * wr, wcy + Math.sin(g) * wr, 2, 2, '#6a4422'); }
    for (let s = 0; s < 4; s++) { const g = t * 1.4 + s * Math.PI / 4; for (let k = -wr; k <= wr; k += 2) R(wcx + Math.cos(g) * k, wcy + Math.sin(g) * k, 1, 1, '#8a5a2a'); }
    Spr.person(wcx, 194, mason(1), { dir: 'right', walking: true, frame: Math.floor(t * 6) });
    /* носильщики камня */
    R(182, 192, 28, 6, '#a19f98'); R(186, 186, 20, 6, '#a19f98'); R(190, 181, 12, 5, '#a19f98'); R(182, 197, 28, 1, '#7c7a74');
    [0, 0.5].forEach((o, i) => {
      const u = (t * 0.11 + o) % 1, go = u < 0.5, k = go ? u * 2 : 2 - u * 2;
      Spr.person(206 + ease(k) * 80, 212 + i * 6, mason(i), { dir: go ? 'right' : 'left', walking: true, arms: go ? 'crate' : 'down', frame: Math.floor(t * 6 + i) });
    });
    /* король на холме и советник со свитком */
    R(30, 196, 120, 8, '#5e9e48'); R(44, 192, 92, 4, '#5e9e48'); R(44, 192, 92, 1, '#7ab85a');
    const kx = 100, ky = 194;
    R(kx - 7, ky - 17, 14, 16, '#a8241c'); R(kx - 7, ky - 18, 14, 3, '#f6f6f0'); R(kx - 5, ky - 17, 1, 1, '#111'); R(kx, ky - 17, 1, 1, '#111'); R(kx + 4, ky - 17, 1, 1, '#111');
    const ph = Math.floor(t / 2) % 3;
    if (ph === 2) Spr.person(kx, ky, KING, { dir: 'left', frame: 0 });
    else Spr.person(kx, ky, KING, { dir: 'right', arms: 'point', high: ph === 0, frame: Math.floor(t * 1.5) });
    crown(kx, ky - 24);
    Spr.person(70, ky, ADVISOR, { dir: 'right', arms: 'docs', frame: 0, mood: ph === 2 ? 'happy' : 'normal' });
    R(66, 168, 8, 2, '#3a5a2a');
  }

  /* ---------- 4. Эпоха пара ---------- */
  const ENGINEER = { skin: '#f1c9a5', hair: '#4a2f1c', beard: true, shirt: '#ffffff', tie: '#7a1f1f', jacket: '#2a2a32', pants: '#3a3a44' };
  const FOREMAN = { skin: '#d9a47a', hair: '#2b1d14', shirt: '#c8a080', pants: '#4a3a2a', cap: '#5a4a3a' };
  const navvy = i => ({ skin: CSKIN[(i + 1) % 5], hair: ['#2b1d14', '#7a4a24', '#1b1b22'][i % 3], shirt: ['#a9c8e8', '#e8e0c8', '#c88a6a'][i % 3], pants: '#3a4a6a', cap: ['#5a4a3a', '#3a3a44', '#7a5a3a'][i % 3] });
  function wheel(cx, cy, r, ang, col) {
    for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy)); R(cx - w, cy + dy, w * 2 + 1, 1, col); }
    for (let s = 0; s < 2; s++) { const g = ang + s * Math.PI / 2; for (let k = -r + 1; k < r; k++) R(cx + Math.cos(g) * k, cy + Math.sin(g) * k, 1, 1, '#4a0e0e'); }
    R(cx - 1, cy - 1, 3, 3, '#c8a040');
  }
  function train(tx) {
    const ang = tx / 6;
    /* вагон */
    R(tx - 212, 146, 80, 4, '#1a1a20'); R(tx - 210, 150, 76, 28, '#2c5a3a'); R(tx - 210, 170, 76, 2, '#c8a040');
    for (let k = 0; k < 5; k++) R(tx - 204 + k * 14, 154, 9, 10, '#ffd88a');
    R(tx - 134, 172, 8, 2, '#1a1a20');
    wheel(tx - 196, 183, 5, ang, '#5a1414'); wheel(tx - 148, 183, 5, ang, '#5a1414');
    /* тендер */
    R(tx - 128, 156, 34, 22, '#2a2a32'); R(tx - 126, 152, 30, 4, '#111'); R(tx - 128, 160, 34, 1, '#c8a040');
    wheel(tx - 120, 183, 5, ang, '#a8241c'); wheel(tx - 102, 183, 5, ang, '#a8241c');
    /* паровоз */
    R(tx - 92, 140, 36, 4, '#1a1a20'); R(tx - 88, 144, 28, 34, '#7a1f1f'); R(tx - 82, 150, 14, 10, '#ffd88a'); R(tx - 82, 155, 14, 1, '#7a1f1f');
    R(tx - 62, 160, 50, 18, '#2a2a32'); R(tx - 62, 161, 50, 2, '#4a4a56'); R(tx - 50, 160, 2, 18, '#c8a040'); R(tx - 30, 160, 2, 18, '#c8a040');
    R(tx - 46, 152, 10, 8, '#c8a040'); R(tx - 45, 152, 8, 1, '#e8d070');
    R(tx - 26, 142, 8, 18, '#1a1a20'); R(tx - 29, 137, 14, 5, '#1a1a20');
    R(tx - 14, 158, 6, 20, '#1a1a20'); R(tx - 12, 151, 6, 7, '#c8a040'); R(tx - 8, 153, 2, 3, '#fff6c0');
    R(tx - 92, 178, 92, 4, '#1a1a20');
    R(tx - 8, 180, 8, 8, '#7a1f1f'); R(tx - 4, 176, 4, 4, '#7a1f1f');
    [tx - 74, tx - 56, tx - 38].forEach(wx => wheel(wx, 182, 7, ang, '#a8241c'));
    wheel(tx - 18, 185, 4, ang, '#a8241c');
    R(tx - 74 + Math.cos(ang) * 4, 182 + Math.sin(ang) * 4, 38, 2, '#c8c8d0');
  }
  function rail(p) {
    ['#f4c27a', '#f6cf8e', '#f8dba2', '#fae4b4', '#fbeac2'].forEach((c, i) => R(0, TOP + i * 22, W, 22, c));
    R(0, TOP + 110, W, 60, '#fbeac2');
    R(384, 96, 32, 20, '#ffe08a'); R(388, 92, 24, 28, '#ffe08a'); R(392, 90, 16, 32, '#fff0b0');
    for (let x = 0; x < W; x += 4) { const h = 30 + Math.abs(Math.sin(x * 0.013)) * 30 + Math.sin(x * 0.07) * 4; R(x, 168 - h, 4, h, '#c49a86'); }
    for (let x = 0; x < W; x += 4) { const h = 14 + Math.abs(Math.sin(x * 0.021 + 1)) * 18; R(x, 168 - h, 4, h, '#a8807a'); }
    R(0, 166, W, BOT - 166, '#d4b46a'); R(0, 166, W, 3, '#c8a660');
    for (let i = 0; i < 40; i++) R(rnd(i + 3) * W, 170 + rnd(i + 8) * 56, 3, 1, '#b8984e');
    [40, 160, 280].forEach(x => { R(x, 118, 2, 50, '#6a4a2a'); R(x - 4, 122, 10, 2, '#6a4a2a'); });
    R(0, 124, 290, 1, 'rgba(60,40,30,0.55)');
    /* укладка пути */
    const end = 300 + 128 * ease(U.clamp(p * 1.15, 0, 1));
    R(0, 192, end + 6, 6, '#9a8a76');
    for (let x = 2; x < end; x += 10) R(x, 191, 6, 4, '#6a4422');
    R(0, 188, end, 3, '#8a9098'); R(0, 188, end, 1, '#c8ccd4');
    R(448, 186, 28, 3, '#6a4422'); R(450, 182, 24, 3, '#6a4422'); R(452, 178, 20, 3, '#6a4422'); R(444, 174, 34, 2, '#8a9098');
    /* поезд прибывает */
    const tp = U.clamp((p - 0.3) / 0.5, 0, 1);
    const tx = U.lerp(-40, 292, easeOut(tp));
    if (tp > 0) {
      for (let i = 0; i < 12; i++) {
        const a = (t * (tp < 1 ? 0.9 : 0.4) + i / 12) % 1;
        const s = 3 + a * 12;
        C.fillStyle = `rgba(236,230,224,${(1 - a) * 0.75})`;
        C.fillRect(tx - 22 - a * (tp < 1 ? 46 : 14) - s / 2 + Math.sin(i * 3 + t) * 3, 134 - a * 70 - s / 2, s, s);
      }
      train(tx);
    }
    if (tp >= 1 && !whistled) { whistled = true; Sfx.play('whistle'); }
    /* бригада укладчиков */
    const cheer = p > 0.86;
    [[end + 2, 'left'], [end - 16, 'right'], [end - 34, 'right']].forEach(([x, d], i) => {
      Spr.person(x, 204 + (i % 2) * 4, navvy(i), cheer ? { dir: 'down', arms: 'up', frame: Math.floor(t * 3 + i), mood: 'happy' } : { dir: d, arms: 'hammer', frame: Math.floor(t * 3 + i * 1.5) });
    });
    const u = (t * 0.1) % 1, go = u < 0.5, k = go ? u * 2 : 2 - u * 2;
    Spr.person(U.lerp(456, end + 18, k), 214, navvy(3), { dir: go ? 'left' : 'right', walking: true, arms: go ? 'crate' : 'down', frame: Math.floor(t * 6) });
    /* инженер в цилиндре и прораб */
    const ex = 120, ey = 218;
    if (tp < 0.55) Spr.person(ex, ey, ENGINEER, { dir: 'right', arms: 'docs', frame: 0 });
    else Spr.person(ex, ey, ENGINEER, { dir: Math.floor(t / 2) % 3 === 2 ? 'down' : 'right', arms: 'point', high: true, frame: Math.floor(t * 1.5), mood: cheer ? 'happy' : 'normal' });
    tophat(ex, ey - 24);
    Spr.person(92, ey + 2, FOREMAN, { dir: 'right', arms: 'clip', frame: 0 });
  }

  /* ---------- 5. Наши дни: настоящий офис игры ---------- */
  function office(p) {
    World.render(C);
    Spr.use(C);
    const d = C.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 320);
    d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, `rgba(20,8,0,${0.55 * (1 - p)})`);
    C.fillStyle = d; C.fillRect(0, 0, W, H);
  }

  /* ---------- Сценарий ---------- */
  const SCENES = [
    {
      draw: cave, year: -38000, era: ['Каменный век', 'около 40 000 лет назад'],
      lines: [
        'Сорок тысяч лет назад. Ночь, холод — и пещера, где у огня собралось племя.',
        'Один из них взял уголёк и нарисовал на стене мамонта. А рядом — как его окружить.',
        'Он не был самым сильным. Но он увидел план и сумел показать его другим. Так появился первый лидер.',
      ],
    },
    {
      draw: rome, year: -27, era: ['Древний Рим', '27 год до н. э.'],
      lines: [
        'Прошли тысячелетия. Племена выросли в города, а города — в империи.',
        'Император развернул перед сенатом карту: вот наши легионы, вот граница, вот путь к соседнему царству.',
        'Теперь мало было указать цель. Нужно было убедить сотни людей пойти к ней вместе.',
      ],
    },
    {
      draw: castle, year: 1250, era: ['Средневековая Европа', '1250 год'],
      lines: [
        'Средневековье. Король задумал замок, который простоит века.',
        'Он не клал камни сам. Он знал, кому доверить стены, кому — башни, а кому — подъёмный кран.',
        'Лидер научился главному: делить большое дело на части и доверять людям.',
      ],
    },
    {
      draw: rail, year: 1869, era: ['Эпоха пара', '1869 год'],
      lines: [
        'Девятнадцатый век. Век пара, чертежей и железных дорог.',
        'Инженер сверял расписание и вёл бригаду — шпала за шпалой, через всю степь.',
        'И паровоз пришёл точно в срок, потому что каждый знал своё место в общем плане.',
      ],
    },
    {
      draw: office, year: 2026, era: ['«Кря Индастриз»', 'наши дни'],
      lines: [
        'Инструменты менялись: уголь, свиток, чертёж… телефон и штамп. Суть осталась прежней.',
        'Видеть цель, вести людей за собой и беречь их — вот что делает человека руководителем.',
        'Теперь эта эстафета переходит к вам. Добро пожаловать в «Кря Индастриз», менеджер!',
      ],
    },
  ];
  const lineDur = s => s.length / CPS + 1.9 + s.length * 0.012;
  const fmtYear = y => (y < 0 ? `${U.num(-y)} г. до н. э.` : `${y} год`);

  /* ---------- Время и управление ---------- */
  function progress() {
    const S = SCENES[si];
    if (outT >= 0) return 1;
    return U.clamp((li + Math.min(1, lt / lineDur(S.lines[li]))) / S.lines.length, 0, 1);
  }
  function nextLine() {
    const S = SCENES[si];
    if (li < S.lines.length - 1) { li++; lt = 0; } else if (outT < 0) outT = 0;
  }
  function advance() {
    if (mode !== 'scene' || outT >= 0) return;
    const s = SCENES[si].lines[li];
    if (lt < s.length / CPS) lt = s.length / CPS; else nextLine();
  }
  function update(dt) {
    t += dt;
    if (mode === 'warp') {
      wt += dt;
      if (wt >= WARP) { mode = 'scene'; si++; li = 0; lt = 0; st = 0; outT = -1; }
      return;
    }
    if (mode !== 'scene') return;
    st += dt;
    if (outT >= 0) {
      outT += dt;
      const last = si === SCENES.length - 1;
      if (last && outT >= 0.6) finish();
      else if (!last && outT >= FADE) { mode = 'warp'; wt = 0; Sfx.play('warp'); }
      return;
    }
    lt += dt;
    if (lt >= lineDur(SCENES[si].lines[li])) nextLine();
  }
  function syncDom() {
    const cap = $('pro-cap');
    let key = '', html = '';
    if (mode === 'scene' && outT < 0) {
      const s = SCENES[si].lines[li];
      const n = Math.min(s.length, Math.floor(lt * CPS));
      key = `${si}:${li}:${n}`;
      html = `${U.esc(s.slice(0, n))}<span class="ghost">${U.esc(s.slice(n))}</span>${n >= s.length ? '<i>▼</i>' : ''}`;
    }
    if (key !== capKey) { capKey = key; cap.innerHTML = html; }
    const era = mode === 'scene' && outT < 0 && st > 0.4;
    if (era !== eraOn) {
      eraOn = era;
      const e = $('pro-era');
      if (era) e.innerHTML = `<b>${U.esc(SCENES[si].era[0])}</b><span>${U.esc(SCENES[si].era[1])}</span>`;
      e.classList.toggle('show', era);
    }
  }

  function drawWarp() {
    const q = wt / WARP, cx = W / 2, cy = 122;
    R(0, 0, W, H, '#0b0618');
    const pal = ['#3a1f6a', '#5a2a8a', '#2a4a9a', '#1f6a8a', '#6a2a6a', '#8a5a2a'];
    for (let k = 0; k < 12; k++) {
      const s = (k * 22 + wt * 150) % 264, c = pal[k % pal.length];
      const x0 = cx - s, y0 = cy - s * 0.6, w = s * 2, h = s * 1.2;
      R(x0, y0, w, 2, c); R(x0, y0 + h, w + 2, 2, c); R(x0, y0, 2, h, c); R(x0 + w, y0, 2, h, c);
    }
    for (let i = 0; i < 90; i++) {
      const a = rnd(i) * Math.PI * 2, sp = 0.5 + rnd(i + 99) * 1.5;
      const r = (rnd(i + 7) * 300 + wt * sp * 220) % 300, len = 2 + r * 0.06;
      C.fillStyle = `rgba(255,240,200,${Math.min(1, r / 120)})`;
      C.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.6, Math.max(1, Math.abs(Math.cos(a)) * len), Math.max(1, Math.abs(Math.sin(a)) * len * 0.6));
    }
    glow(cx, cy, 70, 0.25);
    const a = SCENES[si].year, b = SCENES[si + 1].year;
    const last = si + 1 === SCENES.length - 1;
    const v = Math.round(U.lerp(a, b, ease(U.clamp((q - 0.12) / 0.62, 0, 1))));
    const txt = last && q > 0.78 ? 'НАШИ ДНИ' : fmtYear(v);
    const o = { size: 24, align: 'center', face: 'sign' };
    Font.draw(C, txt, cx + 2, cy + 2, '#2a0a3a', o);
    Font.draw(C, txt, cx, cy, '#ffd23f', o);
    Font.draw(C, 'сквозь время…', cx, cy + 24, '#cfc0ff', { size: 8, face: 'body', align: 'center', weight: 700 });
    const f = q < 0.15 ? 1 - q / 0.15 : q > 0.86 ? (q - 0.86) / 0.14 : 0;
    if (f > 0) { C.fillStyle = `rgba(0,0,0,${f})`; C.fillRect(0, 0, W, H); }
  }

  function render(ctx, dt) {
    C = ctx;
    Spr.use(ctx);
    update(dt);
    if (mode === 'warp') drawWarp();
    else if (mode === 'scene' || mode === 'leaving') {
      SCENES[si].draw(progress());
      Spr.use(ctx);
      let f = st < FADE ? 1 - st / FADE : 0;
      if (outT >= 0 && si < SCENES.length - 1) f = Math.max(f, outT / FADE);
      if (f > 0) { C.fillStyle = `rgba(0,0,0,${U.clamp(f, 0, 1)})`; C.fillRect(0, 0, W, H); }
    }
    R(0, 0, W, TOP, '#000'); R(0, BOT, W, H - BOT, '#000');
    if (mode !== 'off') syncDom();
  }

  /* ---------- Запуск / завершение ---------- */
  function play(cb) {
    done = cb;
    t = 0; si = 0; li = 0; lt = 0; st = 0; outT = -1; wt = 0; mode = 'scene';
    capKey = '-'; eraOn = false; whistled = false;
    G.phase = 'prologue';
    ['title', 'board', 'hud'].forEach(id => $(id).classList.add('hidden'));
    $('prologue').classList.remove('hidden');
    Sfx.init();
    Sfx.setTrack('calm');
    Sfx.startMusic();
  }
  function finish() {
    if (mode === 'off') return;
    mode = 'off';
    $('prologue').classList.add('hidden');
    $('pro-era').classList.remove('show');
    $('pro-cap').innerHTML = '';
    Sfx.setTrack('office');
    const cb = done; done = null;
    if (cb) cb();
  }
  function skip() {
    if (mode === 'off' || mode === 'leaving') return;
    mode = 'leaving';
    const f = $('fade');
    f.innerHTML = '';
    f.classList.add('show');
    setTimeout(() => {
      finish();
      setTimeout(() => f.classList.remove('show'), 250);
    }, 800);
  }
  function onKey(ev) {
    const k = ev.key.toLowerCase();
    if (k === 'escape') { skip(); return true; }
    if (k === ' ' || k === 'enter') { advance(); return true; }
    return false;
  }
  function init() {
    $('prologue').addEventListener('click', ev => {
      if (ev.target.closest('#pro-skip')) { Sfx.play('click'); skip(); return; }
      advance();
    });
  }
  init();
  return { play, render, onKey, skip, active: () => mode !== 'off' };
})();
