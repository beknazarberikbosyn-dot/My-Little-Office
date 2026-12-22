'use strict';
/* Пиксельная графика: люди, утки, иконки. Всё рисуется кодом, без картинок. */
const Spr = (() => {
  let c = null;
  const use = ctx => { c = ctx; };
  const ctx = () => c;
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };

  // Ступенчатый градиент по рядам пикселей.
  function ramp(x,y,w,h,a,b,step=1) {
    const lo = parseInt(a.slice(1),16), hi = parseInt(b.slice(1),16);
    for(let i=0;i<h;i+=step) {
      const f=i/Math.max(1,h-step);
      const ch=n=>Math.round(U.lerp(lo>>n&255, hi>>n&255, f));
      R(x,y+i,w,Math.min(step,h-i),'rgb('+ch(16)+','+ch(8)+','+ch(0)+')');
    }
  }

  function bake(rows, pal) {
    const h = rows.length, w = rows[0].length;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const col = pal[rows[j][i]];
        if (col) { g.fillStyle = col; g.fillRect(i, j, 1, 1); }
      }
    }
    return cv;
  }

  /* ---------- Человечек ---------- */
  function person(x, y, L, o = {}) {
    x = Math.round(x); y = Math.round(y);
    if (o.sit) {
      /* сидит: бёдра к зрителю, туловище чуть ниже */
      const leg = L.skirt || L.pants;
      const r = person(x, y + 6, L, Object.assign({}, o, { sit: false, noLegs: true }));
      if ((o.dir || 'down') !== 'up') {
        R(x - 4, y - 1, 8, 3, leg); R(x - 4, y - 1, 8, 1, U.shade(leg, 20));
        R(x - 4, y + 2, 3, 2, '#1e1a18'); R(x + 1, y + 2, 3, 2, '#1e1a18');
      }
      return r;
    }
    if (o.crouch) {
      R(x - 5, y - 1, 10, 2, 'rgba(0,0,0,0.2)');
      R(x - 5, y - 3, 4, 3, L.pants); R(x + 1, y - 3, 4, 3, L.pants);
      R(x - 5, y - 1, 3, 1, '#1e1a18'); R(x + 2, y - 1, 3, 1, '#1e1a18');
      return person(x, y + 3, L, Object.assign({}, o, { crouch: false, noLegs: true }));
    }
    const dir = o.dir || 'down';
    const f = o.frame || 0;
    const skin = L.skin, skinD = U.shade(L.skin, -30);
    const hair = L.hair, hairD = U.shade(L.hair, -22), hairL = U.shade(L.hair, 28);
    const body = L.jacket || L.shirt;
    const bodyD = U.shade(body, -30);
    const top = y - 16;
    const hy = top - 8;

    if (!o.noLegs) {
      R(x - 5, y - 1, 10, 2, 'rgba(0,0,0,0.2)');
      let l1 = 0, l2 = 0;
      if (o.walking) { if (f % 2 === 0) l1 = -1; else l2 = -1; }
      const leg = L.skirt && dir !== 'up' ? '#3a2a2a' : L.pants;
      R(x - 4, y - 7, 3, 6 + l1, leg);
      R(x + 1, y - 7, 3, 6 + l2, leg);
      R(x - 4, y - 1 + l1, 3, 1, '#1e1a18');
      R(x + 1, y - 1 + l2, 3, 1, '#1e1a18');
      if (L.skirt) { R(x - 5, y - 9, 10, 4, L.skirt); R(x - 5, y - 6, 10, 1, U.shade(L.skirt, -25)); }
    }

    /* торс */
    R(x - 5, top, 10, 9, body);
    R(x + 3, top, 2, 9, bodyD);
    R(x - 5, top, 3, 1, U.shade(body,39));
    R(x - 5, top+1, 1, 6, U.shade(body,17));
    R(x-3,top+6,5,1,'rgba(44,21,52,.15)');
    R(x+4,top+2,1,7,'rgba(44,21,52,.25)');
    if(L.jacket && dir==='down'){
      R(x-3,top+1,1,3,U.shade(body,35));
      R(x+2,top+1,1,3,U.shade(body,19));
    }
    if (dir !== 'up') {
      if (L.jacket) R(x - 2, top, 4, 4, L.shirt);
      else R(x - 2, top, 4, 1, U.shade(L.shirt, 25));
      if (L.tie && dir === 'down' && !o.tieOnHead) {
        R(x - 1, top, 2, 6, L.tie);
        R(x - 1, top, 2, 1, U.shade(L.tie, 35));
      }
    }
    if (!L.skirt) R(x - 5, top + 8, 10, 1, '#2a201a');

    /* руки */
    const arms = o.arms || 'down';
    if (arms === 'up') {
      const a = f % 2;
      R(x - 7, top - 7 + a * 2, 2, 9 - a * 2, body); R(x - 7, top - 9 + a * 2, 2, 2, skin);
      R(x + 5, top - 5 - a * 2, 2, 7 + a * 2, body); R(x + 5, top - 7 - a * 2, 2, 2, skin);
    } else if (arms === 'thump') {
      if (f % 2) {
        R(x - 6, top + 2, 12, 2, body); R(x - 2, top + 2, 4, 2, skin);
      } else {
        R(x - 7, top + 1, 2, 6, body); R(x + 5, top + 1, 2, 6, body);
        R(x - 7, top + 7, 2, 2, skin); R(x + 5, top + 7, 2, 2, skin);
      }
    } else if (arms === 'phone') {
      R(x - 7, top + 1, 2, 7, body); R(x - 7, top + 8, 2, 2, skin);
      R(x + 4, top - 3, 2, 5, body); R(x + 3, top - 6, 2, 3, skin);
      R(x + 4, hy + 1, 2, 6, '#222');
    } else if (arms === 'box') {
      R(x - 7, top + 1, 2, 5, body); R(x + 5, top + 1, 2, 5, body);
      R(x - 7, top + 3, 14, 8, '#c49a6c'); R(x - 7, top + 3, 14, 1, '#d9b384'); R(x - 7, top + 10, 14, 1, '#9b764d');
      R(x - 4, top + 1, 2, 3, '#3f8f3a'); R(x + 1, top, 2, 3, '#f3e2a0'); R(x + 3, top + 1, 1, 2, '#ffd23f');
    } else if (arms === 'crate') {
      R(x - 7, top + 1, 2, 5, body); R(x + 5, top + 1, 2, 5, body);
      R(x - 7, top + 1, 14, 10, '#8a6a3a'); R(x - 7, top + 1, 14, 1, '#b08a50'); R(x - 6, top + 4, 12, 1, '#6a4a22');
      R(x - 6, top + 7, 12, 1, '#6a4a22'); R(x - 2, top + 3, 4, 3, '#2a2a2a');
    } else if (arms === 'cup' || arms === 'docs') {
      R(x - 7, top + 1, 2, 7, body); R(x - 7, top + 8, 2, 2, skin);
      R(x + 4, top + 2, 2, 4, body); R(x + 3, top + 5, 2, 2, skin);
      if (arms === 'cup') { R(x + 4, top + 2, 4, 4, '#f4f4f4'); R(x + 4, top + 2, 4, 1, '#5a3a22'); R(x + 8, top + 3, 1, 2, '#f4f4f4'); }
      else { R(x + 2, top + 1, 7, 9, '#fbf6e8'); R(x + 3, top + 3, 5, 1, '#999'); R(x + 3, top + 5, 4, 1, '#999'); R(x + 3, top + 7, 5, 1, '#c0392b'); }
    } else if (arms === 'tray' || arms === 'pizza') {
      R(x - 7, top + 1, 2, 5, body); R(x + 5, top + 1, 2, 5, body);
      R(x - 7, top + 5, 2, 2, skin); R(x + 5, top + 5, 2, 2, skin);
      if (arms === 'tray') {
        R(x - 8, top + 5, 16, 2, '#9aa0aa');
        for (let k = 0; k < 3; k++) { R(x - 6 + k * 5, top + 1, 3, 4, '#f4f4f4'); R(x - 6 + k * 5, top + 1, 3, 1, '#5a3a22'); }
      } else {
        R(x - 8, top + 2, 16, 5, '#e8c07a'); R(x - 8, top + 2, 16, 1, '#f5d9a0'); R(x - 2, top + 3, 4, 2, '#c0392b');
      }
    } else if (arms === 'mop') {
      R(x - 7, top + 1, 2, 7, body); R(x - 7, top + 8, 2, 2, skin);
      R(x + 5, top + 1, 2, 5, body); R(x + 5, top + 5, 2, 2, skin);
      const sw = (f % 2) * 2 - 1;
      R(x + 6, top - 2, 1, 21, '#a0703a');
      R(x + 3 + sw, y - 2, 8, 3, '#d8d8e0'); R(x + 3 + sw, y + 1, 8, 1, '#a8a8b0');
    } else if (arms === 'clip') {
      R(x - 7, top + 1, 2, 7, body); R(x - 7, top + 8, 2, 2, skin);
      R(x + 2, top + 1, 6, 8, '#8a5a2a'); R(x + 3, top + 2, 4, 6, '#fff'); R(x + 3, top + 3, 3, 1, '#888');
    } else if (arms === 'point') {
      /* указывает рукой в сторону взгляда (вправо, если смотрит вниз); o.high — вверх-вбок */
      const s = dir === 'left' ? -1 : 1, a = f % 2;
      const bx = s > 0 ? x - 7 : x + 5;
      R(bx, top + 1, 2, 7, s > 0 ? body : bodyD); R(bx, top + 8, 2, 2, skin);
      const sx = s > 0 ? x + 5 : x - 7;
      if (o.high) {
        R(sx, top, 2, 2, body); R(sx + 2 * s, top - 2, 2, 2, body); R(sx + 4 * s, top - 4 - a, 2, 2, skin);
      } else {
        R(s > 0 ? sx : sx - 4, top + 1 - a, 6, 2, body); R(s > 0 ? sx + 6 : sx - 6, top + 1 - a, 2, 2, skin);
      }
    } else if (arms === 'hammer') {
      const up = f % 2;
      R(x - 7, top + 1, 2, 7, body); R(x - 7, top + 8, 2, 2, skin);
      R(x + 5, top - 4 + up * 4, 2, 7, body); R(x + 5, top - 6 + up * 4, 2, 2, skin);
      R(x + 6, top - 10 + up * 4, 1, 6, '#8a5a2a'); R(x + 4, top - 11 + up * 4, 5, 2, '#777');
    } else {
      R(x - 7, top + 1, 2, 7, body); R(x + 5, top + 1, 2, 7, bodyD);
      R(x - 7, top + 8, 2, 2, skin); R(x + 5, top + 8, 2, 2, skin);
    }

    /* голова */
    const sleep = o.mood === 'sleep';
    const hdy = sleep ? 2 : 0;
    const H = hy + hdy;
    R(x - 4, H, 8, 8, skin);
    R(x - 4, H + 7, 8, 1, skinD);
    R(x+3,H,1,7,skinD);
    R(x-4,H+3,1,3,U.shade(skin,22));
    R(x-3,H+5,2,1,'rgba(206,70,54,.23)');
    R(x+2,H+5,1,1,'rgba(206,70,54,.23)');

    if (dir === 'up') {
      R(x - 4, H - 1, 8, 8, hair);
      R(x - 5, H, 1, 5, hair); R(x + 4, H, 1, 5, hair);
      if (L.hairStyle === 'long') { R(x - 5, H, 10, 10, hair); }
      if (L.hairStyle === 'bun') R(x - 2, H - 3, 4, 3, hair);
      if (L.hairStyle === 'bald') { R(x - 4, H - 1, 8, 3, skin); R(x - 4, H + 2, 8, 4, hair); }
    } else {
      const st = L.hairStyle;
      if (st === 'bald') {
        R(x - 5, H + 1, 1, 4, hair); R(x + 4, H + 1, 1, 4, hair);
        R(x - 1, H, 3, 1, 'rgba(255,255,255,0.5)');
      } else {
        R(x - 4, H - 1, 8, 3, hair);
        R(x - 5, H, 1, 4, hair); R(x + 4, H, 1, 4, hair);
        R(x - 2, H - 1, 3, 1, hairL);
        R(x-4,H,2,1,hairL); R(x+1,H+1,3,1,hairD);
        R(x-3,H+2,6,1,'rgba(83,32,48,.14)');
        if (st === 'long') { R(x - 5, H, 2, 10, hair); R(x + 3, H, 2, 10, hair); R(x - 5, H + 9, 2, 1, hairD); }
        if (st === 'bob') { R(x - 5, H, 2, 6, hair); R(x + 3, H, 2, 6, hair); }
        if (st === 'bun') { R(x - 2, H - 3, 4, 3, hair); R(x - 1, H - 3, 2, 1, hairL); }
        if (st === 'spiky') { R(x - 4, H - 2, 1, 1, hair); R(x - 1, H - 3, 2, 2, hair); R(x + 2, H - 2, 1, 1, hair); }
        if (st === 'slick') { R(x - 4, H - 1, 8, 2, hair); R(x - 1, H - 1, 1, 2, hairD); R(x + 1, H, 3, 1, hair); }
        if (dir === 'left') R(x + 1, H, 3, 5, hair);
        if (dir === 'right') R(x - 4, H, 3, 5, hair);
      }

      /* лицо */
      const mood = o.mood || 'normal';
      const ex = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
      const eye = '#2b1d14';
      if (sleep) {
        R(x - 3, H + 4, 2, 1, eye); R(x + 1, H + 4, 2, 1, eye);
      } else if (mood === 'crazy') {
        R(x - 3 + ex, H + 2, 2, 2, '#fff'); R(x + 1 + ex, H + 2, 2, 2, '#fff');
        R(x - 2 + ex, H + 3, 1, 1, '#000'); R(x + 1 + ex, H + 2, 1, 1, '#000');
      } else {
        if (dir === 'down') { R(x - 2, H + 3, 1, 2, eye); R(x + 1, H + 3, 1, 2, eye); }
        else R(x + (ex < 0 ? -3 : 2), H + 3, 1, 2, eye);
      }
      if (mood === 'stress' || mood === 'mad' || mood === 'crazy') {
        R(x - 3 + ex, H + 2 - (mood === 'crazy' ? 1 : 0), 2, 1, hairD);
        R(x + 1 + ex, H + 2 - (mood === 'crazy' ? 1 : 0), 2, 1, hairD);
      }
      if (L.glasses && !sleep && mood !== 'crazy' && dir === 'down') {
        R(x - 3, H + 3, 2, 2, '#2a2a2a'); R(x + 1, H + 3, 2, 2, '#2a2a2a'); R(x - 1, H + 3, 2, 1, '#2a2a2a');
        R(x - 3, H + 3, 1, 1, '#9ad'); R(x + 1, H + 3, 1, 1, '#9ad');
      }
      if (dir === 'down') {
        if (mood === 'mad' || mood === 'crazy') {
          if (f % 2) R(x - 1, H + 5, 3, 2, '#7a1f1f'); else R(x - 1, H + 6, 3, 1, '#7a1f1f');
        } else if (mood === 'happy') {
          R(x - 2, H + 5, 1, 1, skinD); R(x - 1, H + 6, 2, 1, '#7a1f1f'); R(x + 1, H + 5, 1, 1, skinD);
        } else if (mood === 'stress') {
          R(x - 1, H + 6, 3, 1, skinD);
        } else {
          R(x - 1, H + 6, 2, 1, skinD);
        }
        if (o.flush) { R(x - 4, H + 4, 2, 2, 'rgba(230,60,40,0.45)'); R(x + 2, H + 4, 2, 2, 'rgba(230,60,40,0.45)'); }
      }
    }
    if (c.getTransform().a >= 2) {
      // Полупиксельные кромки на дисплеях, где помещаются два пикселя на клетку.
      c.fillStyle = '#ffe9b75e';
      c.fillRect(x-4,H-0.5,3,.5);
      c.fillRect(x-5,top+.5,.5,6);
      c.fillStyle = '#24133159';
      c.fillRect(x+3.5,H+1,.5,6);
      c.fillRect(x-3,H+7.5,7,.5);
      c.fillRect(x+4.5,top,.5,7);
      if(dir==='down' && !sleep && !L.glasses){
        c.fillStyle='#fff4da';
        c.fillRect(x-2,H+3,.5,.5); c.fillRect(x+1,H+3,.5,.5);
      }
    }
    if (o.tieOnHead) {
      const tie = L.tie || '#c0392b';
      R(x - 4, H + 1, 8, 1, tie); R(x + 4, H + 1, 2, 1, tie);
      R(x + 5, H + 2, 1, 2 + (f % 2), tie);
    }
    if (o.sweat) { R(x + 5, H + 1 + (f % 3), 1, 2, '#8fd3ff'); }
    if (L.beard && dir !== 'up') { R(x - 4, H + 5, 8, 3, L.hair); R(x - 1, H + 6, 2, 1, '#7a1f1f'); }
    if (L.cap) {
      R(x - 5, H - 2, 10, 3, L.cap); R(x - 4, H - 3, 8, 1, L.cap);
      if (dir === 'down') R(x - 5, H + 1, 10, 1, U.shade(L.cap, -30));
      else if (dir === 'left') R(x - 7, H, 3, 1, U.shade(L.cap, -30));
      else if (dir === 'right') R(x + 4, H, 3, 1, U.shade(L.cap, -30));
    }
    if (L.apron && dir !== 'up') { R(x - 3, top + 2, 6, 7, L.apron); R(x - 3, top + 2, 6, 1, U.shade(L.apron, 25)); }
  }

  /* ---------- Кот ---------- */
  function cat(x, y, pose, left, f) {
    x = Math.round(x); y = Math.round(y);
    const C = '#e8994a', D = '#b8682a', Wt = '#fff1dc', K = '#2a1a10';
    const P = (dx, dy, w, h, col) => R(left ? x - dx - w : x + dx, y + dy, w, h, col);
    R(x - 5, y - 1, 10, 2, 'rgba(0,0,0,0.18)');
    if (pose === 'sit') {
      P(-3, -6, 6, 6, C); P(-1, -5, 2, 4, Wt);
      P(-3, -11, 6, 5, C); P(-3, -12, 1, 1, C); P(2, -12, 1, 1, C);
      P(-2, -9, 1, 1, K); P(1, -9, 1, 1, K); P(0, -8, 1, 1, '#e86a7a');
      P(-2, -11, 1, 1, D); P(1, -11, 1, 1, D);
      const tw = f % 4 < 2 ? 0 : 1;
      P(3, -2, 3, 1, C); P(5, -4 - tw, 1, 2 + tw, C);
      return;
    }
    if (pose === 'loaf') {
      P(-5, -4, 10, 4, C); P(-3, -4, 1, 2, D); P(0, -4, 1, 2, D);
      P(2, -7, 4, 4, C); P(2, -8, 1, 1, C); P(5, -8, 1, 1, C);
      P(3, -5, 1, 1, K); P(5, -5, 1, 1, K);
      P(-6, -1, 9, 1, D);
      return;
    }
    const eat = pose === 'eat';
    P(-5, -6, 9, 4, C); P(-3, -6, 1, 2, D); P(0, -6, 1, 2, D); P(2, -6, 1, 2, D);
    P(-4, -3, 7, 1, U.shade(C, -12));
    if (pose === 'walk' && f % 2) { P(-4, -2, 1, 2, C); P(2, -2, 1, 2, C); P(-2, -2, 1, 2, D); P(3, -2, 1, 2, D); }
    else { P(-3, -2, 1, 2, C); P(3, -2, 1, 2, C); P(-4, -2, 1, 2, D); P(1, -2, 1, 2, D); }
    const hy = eat ? -5 : -9;
    P(3, hy, 4, 4, C); P(3, hy - 1, 1, 1, C); P(6, hy - 1, 1, 1, C);
    P(5, hy + 1, 1, 1, K); P(7, hy + 2, 1, 1, '#e86a7a'); P(4, hy + 2, 2, 1, Wt);
    const tw = f % 2;
    P(-7, -8 - tw, 1, 3 + tw, C); P(-6, -6, 1, 1, C);
  }

  /* ---------- Утка ---------- */
  const DUCK = bake([
    '....wwY...',
    '...YwYYY..',
    '...YYkYOO.',
    '....Yyyoo.',
    'Y...YYY...',
    'wY.YwwYYY.',
    'YYwYYYwYYy',
    '.yYyyyyYyo',
    '..yoooooy.',
  ], { Y: '#ffd23f', y: '#f0ab22', o: '#cb681e', w: '#fff3a8', k: '#1d1d1d', O: '#ff8a1c' });
  const DUCK_L = (() => {
    const cv = document.createElement('canvas'); cv.width = DUCK.width; cv.height = DUCK.height;
    const g = cv.getContext('2d'); g.translate(DUCK.width, 0); g.scale(-1, 1); g.drawImage(DUCK, 0, 0);
    return cv;
  })();
  const DUCK_EVIL = bake([
    '....GGG...',
    '...GGwGG..',
    '...GGrGOO.',
    '....GGGOO.',
    'G...GGG...',
    'GG.GGGGGG.',
    'GGGGGGwGGg',
    '.GGGGGGGGg',
    '..ggggggg.',
  ], { G: '#e8e8e8', g: '#b8b8c0', w: '#ffffff', r: '#c0392b', O: '#ff8a1c' });

  function duck(x, y, left, evil) {
    c.drawImage(evil ? DUCK_EVIL : (left ? DUCK_L : DUCK), Math.round(x), Math.round(y));
  }

  /* ---------- Иконки (для HUD и меток над головами) ---------- */
  const PAL = {
    '#': '#3b2414', W: '#fbf3e0', w: '#e0d2b0', b: '#8a7a66', G: '#3fa34d', g: '#5dff7a', R: '#d23c3c', r: '#9e2626',
    B: '#3b6ea8', K: '#1c1c1c', Y: '#ffd23f', y: '#f0ab22', o: '#cb681e', O: '#ff8a1c', C: '#d8d0bc', c: '#a89f88',
    S: '#f1c9a5', H: '#4a2f1c', T: '#5a7fb8', t: '#3d5f91', P: '#e86a9a', N: '#2b3a55', L: '#9fd3ff',
  };
  const ICONS = {
    docs: [
      '..........',
      '.#######..',
      '.#WWWWW##.',
      '.#WbbbW#w#',
      '.#WWWWWW#.',
      '.#WbbbbW#.',
      '.#WWWWWW#.',
      '.#WbRRRW#.',
      '.#WRRRRW#.',
      '.#WWRRWW#.',
      '.########.',
      '..........',
    ],
    terminal: [
      '..........',
      '##########',
      '#CCCCCCCC#',
      '#CKKKKKKc#',
      '#CKgKKKKc#',
      '#CKKgKgKc#',
      '#CKKKgKKc#',
      '#CCCCCCCc#',
      '##########',
      '...#cc#...',
      '.########.',
      '..........',
    ],
    phone: [
      '..........',
      '.########.',
      '#RRRRRRRR#',
      '#R#....#R#',
      '##.####.##',
      '..#RRRR#..',
      '.#RRWWRR#.',
      '.#RWKKWR#.',
      '.#RRWWRR#.',
      '.#RRRRRR#.',
      '.########.',
      '..........',
    ],
    staff: [
      '..........',
      '.HHH..HHH.',
      'HSSSHHSSSH',
      '.SKSK.SKS.',
      '.SSSS.SSS.',
      '..SS...S..',
      '.TTTT.PPP.',
      'TTtTTTPPPP',
      'TTtTTTPPPP',
      'TTtTT.PPPP',
      '..........',
      '..........',
    ],
    news: [
      '..........',
      '##########',
      '#WWWWWWWW#',
      '#WKKKKKKW#',
      '#WWWWWWWW#',
      '#WbbW#BBW#',
      '#WbbW#BBW#',
      '#WWWW#WWW#',
      '#WbbbbbbW#',
      '#WWWWWWWW#',
      '##########',
      '..........',
    ],
    help: [
      '..........',
      '...####...',
      '..#YYYY#..',
      '.#YY##YY#.',
      '.#YYYY#Y#.',
      '.#YYY#YY#.',
      '.#YYY#YY#.',
      '.#YYYYYY#.',
      '..#YY#Y#..',
      '...####...',
      '..........',
      '..........',
    ],
    sun: [
      '....Y....',
      '.Y..Y..Y.',
      '..YYYYY..',
      '..YOOOY..',
      'YYYOOOYYY',
      '..YOOOY..',
      '..YYYYY..',
      '.Y..Y..Y.',
      '....Y....',
    ],
    moon: [
      '...YYY...',
      '..YY.....',
      '.YY......',
      '.YY......',
      '.YY......',
      '.YY......',
      '..YY.....',
      '...YYY...',
      '.........',
    ],
    pause: ['........', '.##..##.', '.##..##.', '.##..##.', '.##..##.', '.##..##.', '.##..##.', '........'],
    play: ['........', '.#......', '.###....', '.#####..', '.######.', '.#####..', '.###....', '.#......'],
    fast: ['........', '#...#...', '##..##..', '###.###.', '########', '###.###.', '##..##..', '#...#...'],
    sound: ['........', '...#..#.', '..##...#', '####.#.#', '####.#.#', '..##...#', '...#..#.', '........'],
    mute: ['........', '...#....', '..##.#.#', '####..#.', '####.#.#', '..##....', '...#....', '........'],
  };
  const iconCache = {};
  function iconURL(name, scale = 4) {
    const key = name + scale;
    if (iconCache[key]) return iconCache[key];
    const base = bake(ICONS[name], PAL);
    const cv = document.createElement('canvas');
    cv.width = base.width * scale; cv.height = base.height * scale;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(base, 0, 0, cv.width, cv.height);
    iconCache[key] = cv.toDataURL();
    return iconCache[key];
  }

  /* Значки над головами 7x7 */
  const MARKS = {
    alert: bake(['..###..', '.#YYY#.', '.#Y#Y#.', '.#Y#Y#.', '.#YYY#.', '.#Y#Y#.', '..###..'], { '#': '#3b2414', Y: '#ffd23f' }),
    bang: bake(['.#####.', '#RRWRR#', '#RRWRR#', '#RRWRR#', '#RRRRR#', '#RRWRR#', '.#####.'], { '#': '#3b0f0f', R: '#e04040', W: '#fff' }),
    cam: bake(['.......', '..##...', '#######', '#KKWKK#', '#KWWWK#', '#KKWKK#', '#######'], { '#': '#222', K: '#555', W: '#9fd3ff' }),
    disk: bake(['#######', '#BWWWB#', '#BWWWB#', '#BBBBB#', '#BKKKB#', '#BKKKB#', '#######'], { '#': '#111', B: '#2b4f8a', W: '#e8e8e8', K: '#888' }),
    phone: bake(['.......', '.##.##.', '.#R.R#.', '..RRR..', '.RRWRR.', '.RRRRR.', '.......'], { '#': '#222', R: '#d23c3c', W: '#fff' }),
    zzz: bake(['..####.', '....#..', '...#...', '..####.', '#####..', '..#....', '#####..'], { '#': '#cfe6ff' }),
    cards: bake(['.#####.', '.#WWW#.', '.#WRW#.', '.#RRR#.', '.#WRW#.', '.#WWW#.', '.#####.'], { '#': '#222', W: '#fff', R: '#d23c3c' }),
    chat: bake(['.#####.', '#GGGGG#', '#GWGWG#', '#GGGGG#', '.##G##.', '...#...', '.......'], { '#': '#1d4f1d', G: '#5bd16a', W: '#fff' }),
    heart: bake(['.......', '.##.##.', '#RR#RR#', '#RRRRR#', '.#RRR#.', '..#R#..', '...#...'], { '#': '#5a1010', R: '#ff5a6e' }),
    money: bake(['#######', '#GGGGG#', '#GG$GG#', '#G$$$G#', '#GG$GG#', '#GGGGG#', '#######'], { '#': '#0f3d17', G: '#5cb85c', $: '#e8ffe0' }),
    cup: bake(['.......', '.#####.', '#WWWWW#', '#BBBBB#', '#WWWWW##', '#WWWWW#', '.#####.'].map(r => r.slice(0, 7)), { '#': '#3b2414', W: '#ffffff', B: '#7a4a2a' }),
    note: bake(['...##..', '...#.#.', '...#..#', '...#...', '.###...', '####...', '.##....'], { '#': '#3b6ea8' }),
    paw: bake(['.#...#.', '.#.#.#.', '.......', '..###..', '.#####.', '.#####.', '..#.#..'], { '#': '#e8994a' }),
    excl: bake(['.#####.', '#YYKYY#', '#YYKYY#', '#YYKYY#', '#YYYYY#', '#YYKYY#', '.#####.'], { '#': '#3b2414', Y: '#ffd23f', K: '#3b2414' }),
    star: bake(['...#...', '..#Y#..', '##YYY##', '.#YYY#.', '.#Y#Y#.', '#.#.#.#', '.......'], { '#': '#6b4a00', Y: '#ffd23f' }),
  };
  function mark(name, x, y) { const m = MARKS[name]; if (m) c.drawImage(m, Math.round(x), Math.round(y)); }
  function markURL(name, scale = 4) {
    const key = 'm_' + name + scale;
    if (iconCache[key]) return iconCache[key];
    const m = MARKS[name];
    if (!m) return '';
    const cv = document.createElement('canvas');
    cv.width = m.width * scale; cv.height = m.height * scale;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(m, 0, 0, cv.width, cv.height);
    iconCache[key] = cv.toDataURL();
    return iconCache[key];
  }

  function portrait(L, o = {}) {
    const cv = document.createElement('canvas');
    cv.width = 96; cv.height = 112;
    Portraits.draw(cv, L, o.mood);
    return cv;
  }

  function portraitURL(L, o) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 96;
    cv.getContext('2d').drawImage(portrait(L,o),0,-4);
    return cv.toDataURL();
  }

  return { use, ctx, R, ramp, bake, person, cat, duck, iconURL, mark, markURL, portrait, portraitURL, DUCK };
})();
