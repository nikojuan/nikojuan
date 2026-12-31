/* All drawing. render(t) paints one 1080x1920 frame; timing comes from window.TIMING. */
const W = 1080, H = 1920;
const cv = document.getElementById('c'), x = cv.getContext('2d');
const C = { tang: '#FF6A1F', mint: '#7FE0C4', butter: '#FFE066', snow: '#FFFFFF', ink: '#16161A',
  skin: '#E8AC7E', skinD: '#C9875B', hair: '#3A2318', robe: '#2F7D6D', robeD: '#225E52', red: '#C8323B',
  pink: '#F48C9A', pinkD: '#D9607A', flesh: '#FBC4B8', water: '#8FD3FF', waterD: '#3E9BE0' };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const back = k => { k = clamp(k); const s = 2.2; return 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2; };
const prog = (t, a, d) => clamp((t - a) / d);
const rnd = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };

function save(fn) { x.save(); fn(); x.restore(); }
function at(px, py, sc, fn, rot = 0) { save(() => { x.translate(px, py); x.rotate(rot); x.scale(sc, sc); fn(); }); }
function fill(c) { x.fillStyle = c; x.fill(); }
function line(c, w) { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); }
function el(cx, cy, rx, ry, c, o, ow = 6, rot = 0) { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, 7); if (c) fill(c); if (o) line(o, ow); }
function rr(px, py, w, h, r, c, o, ow = 6) { x.beginPath(); x.roundRect(px, py, w, h, r); if (c) fill(c); if (o) line(o, ow); }
function path(d, c, o, ow = 6) { const p = new Path2D(d); if (c) { x.fillStyle = c; x.fill(p); } if (o) { x.strokeStyle = o; x.lineWidth = ow; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(p); } }
function text(s, px, py, size, c, font = 'Lalezar', stroke = C.ink, sw = 0) {
  save(() => {
    x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `${size}px ${font}`;
    if (sw) { x.strokeStyle = stroke; x.lineWidth = sw; x.lineJoin = 'round'; x.strokeText(s, px, py); }
    x.fillStyle = c; x.fillText(s, px, py);
  });
}
function card(s, cx, cy, size, t, t0, bg = C.snow, fg = C.ink) {
  if (t < t0) return;
  x.font = `${size}px Lalezar`;
  const w = x.measureText(s).width + 64, h = size * 1.5;
  at(cx, cy, 0.9 + 0.1 * back(prog(t, t0, 0.15)), () => {
    save(() => { x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 24; x.shadowOffsetY = 10; rr(-w / 2, -h / 2, w, h, 20, bg); });
    text(s, 0, 4, size, fg);
  });
}
function drop(px, py, s, c = C.water) {
  at(px, py, s, () => { path('M0,-34 C10,-14 24,2 24,14 A24,24 0 1 1 -24,14 C-24,2 -10,-14 0,-34 Z', c, C.waterD, 5); el(-9, 10, 6, 9, '#fff'); });
}
function cloud(px, py, s, c, a = 1) {
  save(() => { x.globalAlpha = a; at(px, py, s, () => { [[0, 0, 55], [55, 10, 42], [-55, 12, 40], [20, -32, 40], [-25, -25, 36]].forEach(([a1, b, r]) => el(a1, b, r, r, c)); }); });
}

/* ---------- the character: Si Hamid, djellaba + red tarbouche ---------- */
function hero(px, py, s, o = {}) {
  const t = o.t || 0, m = o.mood || 'calm';
  at(px, py, s, () => {
    const bob = o.walk ? Math.abs(Math.sin(t * 7)) * -16 : Math.sin(t * 3) * 4;
    el(0, 640, 250, 34, 'rgba(0,0,0,.18)');
    const step = o.walk ? Math.sin(t * 7) * 55 : 0;
    // belgha
    [[-85 + step, 618], [85 - step, 618]].forEach(([a, b]) => el(a, b, 78, 34, '#F4C430', C.ink));
    x.translate(0, bob);
    path('M-95,150 C-190,230 -215,460 -230,600 Q0,645 230,600 C215,460 190,230 95,150 Z', C.robe, C.ink, 7);
    path('M0,200 L0,600', null, C.butter, 8);
    for (let i = 0; i < 6; i++) el(0, 250 + i * 55, 8, 8, C.butter);
    path('M-95,150 C-150,190 -110,265 0,235 C110,265 150,190 95,150 Z', C.robeD, C.ink, 7);
    // arms
    const arm = (sx, ex, ey, hx, hy) => {
      x.beginPath(); x.moveTo(sx, 240); x.quadraticCurveTo(ex, ey, hx, hy); line(C.ink, 90); line(C.robe, 76);
      el(hx, hy, 38, 36, C.skin, C.ink);
    };
    if (o.tissue) { arm(-130, -270, 420, -175, 430); }
    else { arm(-130, -245, 340, -215 + (o.walk ? step : 0), 450); arm(130, 245, 340, 215 - (o.walk ? step : 0), 450); }
    // neck + head
    rr(-42, 90, 84, 90, 30, C.skinD);
    at(0, 0, 1, () => {
      el(-160, -15, 34, 48, C.skin, C.ink); el(160, -15, 34, 48, C.skin, C.ink);
      path('M-160,-70 C-175,100 -90,160 0,160 C90,160 175,100 160,-70 C150,-175 -150,-175 -160,-70 Z', C.skin, C.ink, 7);
      // tarbouche
      path('M-118,-138 L-92,-270 Q0,-292 92,-270 L118,-138 Q0,-170 -118,-138 Z', C.red, C.ink, 7);
      const sw = Math.sin(t * 4) * 12 + (o.wind || 0) * 90;
      path(`M10,-276 Q80,-290 ${100 + sw},-190`, null, C.ink, 9);
      el(100 + sw, -180, 13, 24, C.ink);
      // eyes
      const wide = m === 'shock';
      [-66, 66].forEach((ex, i) => {
        if (m === 'happy') { path(`M${ex - 34},-40 Q${ex},-72 ${ex + 34},-40`, null, C.ink, 10); }
        else if (m === 'blow') { path(`M${ex - 32},-52 L${ex + 32},${i ? -38 : -38} M${ex - 32},-28 L${ex + 32},-42`, null, C.ink, 9); }
        else {
          el(ex, -45, wide ? 46 : 36, wide ? 52 : 36, '#fff', C.ink);
          el(ex + (o.look || 0) * 12, -40 + (o.down ? 14 : 0), wide ? 12 : 16, wide ? 12 : 16, C.ink);
          el(ex + 5 + (o.look || 0) * 12, -46 + (o.down ? 14 : 0), 5, 5, '#fff');
        }
        const by = wide ? -130 : -100;
        path(`M${ex - 42},${by + (i ? 0 : 8)} Q${ex},${by - 18} ${ex + 42},${by + (i ? 8 : 0)}`, null, C.hair, 16);
      });
      // mouth + moustache + beard shadow
      if (wide) el(0, 108, 36, 34, '#7A2B2B', C.ink);
      else if (m === 'happy') path('M-55,88 Q0,145 55,88 Q0,104 -55,88 Z', '#7A2B2B', C.ink, 6);
      else path('M-35,108 Q0,96 35,108', null, C.ink, 8);
      path('M0,55 C30,42 80,60 105,45 C95,95 40,92 0,76 C-40,92 -95,95 -105,45 C-80,60 -30,42 0,55 Z', C.hair);
      // nose (reddens in the cold)
      const red = o.red || 0;
      el(0, 22, 46, 44, C.skin, C.ink);
      save(() => { x.globalAlpha = red; el(0, 22, 43, 41, '#E8505B'); });
      el(-14, 6, 12, 9, 'rgba(255,255,255,.55)');
      // snot
      if (o.snot) [-24, 24].forEach((nx, i) => {
        const L = (70 + 45 * Math.sin(t * 3.4 + i * 2)) * o.snot;
        x.beginPath(); x.moveTo(nx, 56); x.quadraticCurveTo(nx + Math.sin(t * 5 + i) * 8, 56 + L * 0.5, nx, 56 + L); line(C.waterD, 18); line(C.water, 11);
        el(nx, 56 + L, 13 * o.snot, 16 * o.snot, C.water, C.waterD, 4);
      });
    });
    if (o.tissue) {
      const [hx, hy] = o.tissue;
      x.beginPath(); x.moveTo(130, 240); x.quadraticCurveTo(300, 330, hx + 70, hy + 45); line(C.ink, 90); line(C.robe, 76);
      at(hx, hy, 1, () => path('M-95,-35 Q-40,-75 0,-45 Q55,-80 100,-30 Q80,10 105,55 Q40,45 0,75 Q-45,40 -100,55 Q-75,10 -95,-35 Z', '#fff', C.ink, 6));
      el(hx + 65, hy + 45, 42, 40, C.skin, C.ink);
    }
  });
}

/* ---------- backdrops ---------- */
function street(t, scroll = 0) {
  const g = x.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#6FA8D8'); g.addColorStop(1, '#D8EEF8');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  cloud(220 + Math.sin(t / 3) * 30, 190, 1.4, '#fff', .9); cloud(860 + Math.cos(t / 4) * 30, 330, 1, '#fff', .8);
  for (let k = -1; k < 4; k++) {
    const bx = k * 620 - (scroll % 620);
    rr(bx, 430 + (k & 1) * 50, 610, 1100, 14, (k + 4) % 2 ? '#E9A15B' : '#F2C078', C.ink);
    // zellige band
    for (let i = 0; i < 10; i++) at(bx + 30 + i * 61, 1330, 1, () => { rr(-30, -30, 60, 60, 4, i % 2 ? '#1E7A8C' : '#F7F1E1', C.ink, 3); x.rotate(Math.PI / 4); rr(-14, -14, 28, 28, 3, i % 2 ? C.butter : '#1E7A8C'); });
    // door + window
    path(`M${bx + 130},1300 L${bx + 130},900 C${bx + 90},700 ${bx + 450},700 ${bx + 410},900 L${bx + 410},1300 Z`, '#1F5FA8', C.ink, 8);
    path(`M${bx + 270},770 L${bx + 270},1300`, null, C.ink, 6);
    el(bx + 310, 1060, 14, 14, C.butter, C.ink, 4);
    rr(bx + 460, 560, 100, 150, 50, '#35506B', C.ink); path(`M${bx + 510},560 v150 M${bx + 460},640 h100`, null, C.ink, 5);
  }
  rr(-20, 1360, W + 40, 600, 0, '#B9A390', C.ink);
  for (let j = 0; j < 6; j++) for (let i = -1; i < 8; i++) rr(i * 180 + (j % 2) * 90 - (scroll % 180), 1385 + j * 95, 165, 80, 26, '#A8917E');
}
function gust(t, k) {
  if (k <= 0) return;
  save(() => {
    x.globalAlpha = k;
    for (let i = 0; i < 9; i++) {
      const px = W + 200 - ((t * 1700 + rnd(i) * 1900) % 1900), py = 300 + i * 110;
      path(`M${px},${py} q120,-40 260,0 q90,26 120,-20 q14,-36 -30,-40`, null, '#fff', 11);
    }
    for (let i = 0; i < 12; i++) {
      const px = W + 100 - ((t * 1300 + rnd(i + 20) * 1500) % 1500), py = 250 + rnd(i + 40) * 1100 + Math.sin(t * 8 + i) * 40;
      el(px, py, 24, 12, i % 2 ? '#C97B2C' : '#8E9B3A', C.ink, 3, t * 9 + i);
    }
  });
}
function lab(c1, c2, t) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) el(rnd(i) * W, (rnd(i + 9) * H + t * 25) % H, 8 + rnd(i + 3) * 16, 8 + rnd(i + 3) * 16, 'rgba(255,255,255,.10)');
}

/* ---------- scene 1 ---------- */
function s1(t) {
  const hit = prog(t, 2.7, 0.15), shake = t > 2.8 && t < 3.5 ? Math.sin(t * 90) * 16 * (1 - prog(t, 2.8, 0.7)) : 0;
  const zoom = 1 + 0.12 * ease(prog(t, 3.0, 0.2)) - 0.12 * ease(prog(t, 5.0, 0.01)) + 1.9 * ease(prog(t, 7.1, 0.4));
  save(() => {
    x.translate(540 + shake, 860); x.scale(zoom, zoom); x.translate(-540, -860);
    street(t);
    const out = ease(prog(t, 0.1, 1.1));
    hero(lerp(270, 520, out), 840, lerp(0.7, 1.05, out), { t, mood: t > 2.75 && t < 5.0 ? 'shock' : 'calm', red: prog(t, 2.9, 1.2), snot: ease(prog(t, 3.4, 0.8)), down: t > 5.0, wind: hit, walk: t < 1.2 });
    gust(t, hit * (1 - prog(t, 4.2, 0.6)) + 0.35 * (1 - hit));
    if (t > 2.75 && t < 4.3) { card('فففف!', 850, 600, 90, t, 2.75); }
    if (t > 5.1) {   // tap gag
      at(850, 830, back(prog(t, 5.1, 0.25)), () => {
        el(0, 0, 140, 140, C.snow, C.ink, 8);
        rr(-90, -35, 130, 46, 14, '#9AA7B3', C.ink); rr(10, -35, 48, 100, 14, '#9AA7B3', C.ink);
        rr(-60, -82, 24, 50, 6, '#9AA7B3', C.ink); rr(-90, -96, 84, 24, 12, C.red, C.ink);
        const k = (t * 2.2) % 1; drop(34, 80 + k * 120, 0.9 * (1 - k * 0.4));
      });
    }
  });
  if (t > 0.1 && t < 7.2) {   // hook
    const sc = 1.1 - 0.1 * ease(prog(t, 0.1, 0.2));
    at(500, 250, sc, () => {
      text('علاش مناخرك', 0, 0, 124, C.snow, 'Lalezar', C.ink, 22);
      text('كيسيلو؟', 0, 140, 156, C.tang, 'Lalezar', C.ink, 22);
    });
  }
}

/* ---------- nose cross-section (side view, facing left) ---------- */
function nose(t, o = {}) {
  // head profile
  path('M1080,170 L640,170 C450,190 380,330 385,470 C385,540 350,590 290,660 C225,735 170,790 195,835 C220,872 300,860 350,868 C385,880 372,930 392,955 C420,975 395,1005 400,1030 C405,1070 455,1065 450,1100 C420,1200 490,1270 640,1290 L660,1700 L1080,1700 Z', '#F3BE95', C.ink, 9);
  // nasal cavity + airway down to the lungs
  path('M265,815 C300,730 390,640 470,590 C570,540 760,545 830,640 C880,710 880,800 850,880 L850,1700 L735,1700 L735,900 C700,860 600,850 500,850 C420,852 340,870 290,850 Z', '#8E2F45', C.ink, 8);
  const sw = o.swell || 0;
  // turbinates (mucosa)
  [[600, 625, 165, 34], [585, 708, 185, 36], [565, 792, 200, 38]].forEach(([a, b, rx, ry], i) => {
    const h = ry + sw * 9 + Math.sin(t * 5 + i) * 3 * sw;
    el(a, b, rx, h, C.pink, C.ink, 6, -0.04);
    path(`M${a - rx * 0.7},${b} q30,-16 60,0 t60,0 t60,0`, null, sw > 0.4 ? C.red : C.pinkD, 6 + sw * 4);
  });
  // palate
  path('M360,880 C480,862 650,870 720,900', null, C.pinkD, 22);
}
function flow(t, color, a, dir = 1, n = 16) {
  const P = [[120, 960], [250, 870], [380, 800], [500, 748], [650, 747], [760, 700], [800, 800], [792, 960], [792, 1150], [792, 1420]];
  const pt = k => { const f = clamp(k) * (P.length - 1), i = Math.min(Math.floor(f), P.length - 2), u = f - i; return [lerp(P[i][0], P[i + 1][0], u), lerp(P[i][1], P[i + 1][1], u)]; };
  for (let i = 0; i < n; i++) {
    let k = (t * 0.28 + i / n) % 1; if (dir < 0) k = 1 - k;
    const [px, py] = pt(k), [qx, qy] = pt(k + 0.015 * dir);
    save(() => { x.globalAlpha = a * Math.min(1, k * 8, (1 - k) * 8); at(px, py, 1, () => path('M-24,-15 L12,0 L-24,15', null, typeof color === 'function' ? color(k) : color, 13), Math.atan2(qy - py, qx - px)); });
  }
}
const warmth = k => k < 0.3 ? '#BFE8FF' : k < 0.55 ? '#FFE066' : '#FF6A1F';

function s2(t) {
  const u = t - TIMING.art.scenes[1];
  lab('#2B3A67', '#141B36', t);
  const z = 1 + 0.05 * ease(u / 8);
  save(() => {
    x.translate(540, 780); x.scale(z, z); x.translate(-540, -780);
    nose(t, { swell: 0.35 * ease(prog(u, 2, 2)) });
    flow(t, warmth, ease(prog(u, 0.3, 0.6)));
    if (u < 4) { cloud(150, 800 + Math.sin(t * 4) * 10, 0.9, '#D9F2FF'); text('❄', 140, 800, 80, C.waterD, 'sans-serif'); text('❄', 215, 815, 46, C.waterD, 'sans-serif'); }
  });
  card('داخل المناخر', 540, 260, 70, t, TIMING.art.scenes[1] + 0.2, C.ink, C.snow);
  card('هوا بارد وناشف', 235, 640, 60, t, TIMING.art.scenes[1] + 1.3);
  card('سخون ومرطّب', 640, 1010, 60, t, TIMING.art.scenes[1] + 5.5);
  card('للرية', 660, 1450, 60, t, TIMING.art.scenes[1] + 6.9);
}

/* ---------- scene 3: gland factory ---------- */
function worker(px, py, s, t, ph, speed) {
  at(px, py, s, () => {
    const j = Math.abs(Math.sin(t * speed + ph));
    x.translate(0, -j * 18);
    el(0, 0, 70, 82, C.pink, C.ink);
    path('M-68,-52 Q-58,-125 0,-125 Q58,-125 68,-52 Z', C.butter, C.ink); rr(-82, -60, 164, 18, 9, C.butter, C.ink, 5);
    el(-23, -14, 17, 20, '#fff', C.ink, 4); el(23, -14, 17, 20, '#fff', C.ink, 4); el(-21, -10, 8, 8, C.ink); el(21, -10, 8, 8, C.ink);
    path('M-25,28 Q0,52 25,28', null, C.ink, 7);
    const a = Math.sin(t * speed + ph) * 0.7;
    [-1, 1].forEach(d => at(d * 62, 10, 1, () => { path('M0,0 L48,0', null, C.ink, 20); path('M0,0 L48,0', null, C.pink, 10); el(54, 0, 14, 14, C.pink, C.ink, 4); }, d > 0 ? a : Math.PI - a));
    el(-28, 86, 24, 14, C.ink); el(28, 86, 24, 14, C.ink);
  });
}
function s3(t) {
  const u = t - TIMING.art.scenes[2], rate = ease(prog(u, 3.0, 1.0)), sp = 6 + rate * 12;
  lab('#F7A8B4', '#B94C6B', t);
  const shake = rate > 0.9 && u > 6.5 ? Math.sin(t * 60) * 5 : 0;
  save(() => {
    x.translate(shake, 0);
    rr(60, 400, 960, 1150, 40, '#FDE3DA', C.ink, 9);
    for (let i = 0; i < 6; i++) el(130 + i * 165, 400, 90, 40, C.pinkD, C.ink);
    card('معمل المخاط', 510, 285, 84, t, TIMING.art.scenes[2] + 0.15, C.ink, C.snow);
    // tank + gauge
    rr(360, 500, 300, 300, 40, '#fff', C.ink, 8);
    const lvl = 0.2 + 0.7 * ease(prog(u, 1.5, 6));
    save(() => { x.beginPath(); x.roundRect(366, 506, 288, 288, 34); x.clip(); x.beginPath(); x.moveTo(366, 794); for (let i = 0; i <= 12; i++) x.lineTo(366 + i * 24, 794 - 288 * lvl + Math.sin(t * 6 + i) * 9); x.lineTo(654, 794); fill(C.water); });
    drop(510, 660, 1.6, '#fff');
    el(820, 620, 120, 120, '#fff', C.ink, 8);
    path('M735,660 A95,95 0 0 1 905,660', null, C.mint, 22);
    at(820, 630, 1, () => path('M0,0 L0,-88', null, C.ink, 12), lerp(-1.3, 1.25, rate) + Math.sin(t * 30) * 0.04 * rate); el(820, 630, 16, 16, C.ink);
    text('الإنتاج', 820, 780, 48, C.ink);
    // pipe + conveyor with buckets
    path('M360,650 L200,650 L200,900', null, C.ink, 54); path('M360,650 L200,650 L200,900', null, C.water, 36);
    const k = (t * (1 + rate * 2)) % 1; drop(200, 930 + k * 100, 0.8);
    rr(90, 1110, 900, 50, 25, '#6B6F7B', C.ink);
    for (let i = 0; i < 7; i++) {
      const bx = 90 + ((t * (70 + 200 * rate) + i * 140) % 900);
      path(`M${bx - 36},1040 L${bx + 36},1040 L${bx + 28},1108 L${bx - 28},1108 Z`, '#9AA7B3', C.ink, 5); el(bx, 1042, 30, 12, C.water, C.ink, 4);
    }
    worker(230, 1330, 1.05, t, 0, sp); worker(510, 1360, 1.15, t, 2, sp); worker(800, 1330, 1.05, t, 4, sp);
  });
  if (u > 3.0 && u < 6) card('زيدو الخدمة!', 760, 940, 62, t, TIMING.art.scenes[2] + 3.0, C.butter);
  if (u > 6) card('حماية + ترطيب', 640, 940, 66, t, TIMING.art.scenes[2] + 6, C.mint);
}

/* ---------- scene 4: condensation ---------- */
function s4(t) {
  const u = t - TIMING.art.scenes[3];
  lab('#1F4E79', '#0E223D', t);
  for (let i = 0; i < 24; i++) text('❄', rnd(i + 50) * W + Math.sin(t + i) * 30, (rnd(i + 70) * H + t * (60 + rnd(i) * 80)) % H, 24 + rnd(i) * 34, 'rgba(255,255,255,.55)', 'sans-serif');
  const zoom = 1 + 0.12 * ease(prog(u, 5.0, 0.2));
  save(() => {
    x.translate(380, 850); x.scale(zoom, zoom); x.translate(-380, -850);
    nose(t, { swell: 0.5 });
    flow(t, '#FFB27A', 1, -1);
    // warm vapour leaving the nostril meets cold air and condenses
    for (let i = 0; i < 7; i++) { const k = (t * 0.45 + i / 7) % 1; cloud(250 - k * 170, 880 + k * 110 + Math.sin(i * 3) * 40 * k, 0.3 + k * 0.9, '#EAF6FF', (1 - k) * 0.8); }
    const n = Math.floor(clamp((u - 2.5) / 0.5, 0, 9));
    for (let i = 0; i < n; i++) drop(270 + rnd(i + 5) * 190, 815 + rnd(i + 15) * 55 - (i % 3) * 14, 0.5 + rnd(i) * 0.25);
    if (u > 5) { const k = ((u - 5) * 0.8) % 1; drop(255, 900 + k * k * 500, 1.1); }
  });
  card('بخار سخون', 740, 1010, 62, t, TIMING.art.scenes[3] + 1.0);
  card('+ برد', 190, 620, 68, t, TIMING.art.scenes[3] + 3.3, C.water);
  card('= قطيرات ما', 540, 300, 80, t, TIMING.art.scenes[3] + 5.4, C.ink, C.snow);
}

/* ---------- scene 5 ---------- */
function s5(t) {
  const u = t - TIMING.art.scenes[4], end = TIMING.art.spans[4][1];
  const blowAt = Math.min(end + 0.25, TIMING.art.dur - 1.0);
  const walking = u > 3.2 && t < blowAt - 0.15, blow = t >= blowAt && t < blowAt + 0.8;
  street(t, walking ? (u - 3.2) * 190 : t >= blowAt - 0.15 ? (blowAt - 0.15 - TIMING.art.scenes[4] - 3.2) * 190 : 0);
  const wipe = ease(prog(u, 1.2, 0.5)), away = ease(prog(u, 2.7, 0.4));
  const tx = lerp(lerp(-175, 0, wipe), -175, away), ty = lerp(lerp(430, 75, wipe), 430, away);
  const tis = blow ? [Math.sin(t * 60) * 5, 75] : [tx, ty];
  const happy = u > 3.0 && !blow;
  hero(520, 840, 1.05, { t, tissue: tis, mood: blow || (u > 1.3 && u < 2.7) ? 'blow' : happy ? 'happy' : 'calm', red: blow ? 1 : 0.6, snot: 1 - wipe, walk: walking });
  if (u < 3) card('مسحة وحدة…', 740, 520, 66, t, TIMING.art.scenes[4] + 1.4);
  if (u > 1.0 && u < 6.6) card('ماشي ضروري مريض', 500, 260, 84, t, TIMING.art.scenes[4] + 1.0, C.ink, C.snow);
  if (u >= 6.6) card('حتى الخنونة عندها دور!', 500, 260, 80, t, TIMING.art.scenes[4] + 6.6, C.ink, C.snow);
  if (blow) { card('تررررم!', 800, 620, 100, t, blowAt, C.butter); gust(t, 0.6); }
}

/* ---------- captions: 2-4 words, active word boxed, one emphasis word per sentence ---------- */
const EMPH = ['الروبيني؟', 'مهمة،', 'المخاط', 'لقطيرات', 'دور!'];
let CHUNKS = null;
function chunks() {
  const out = [];
  TIMING.words.forEach((ws, li) => {
    let cur = [], len = 0;
    ws.forEach((w, i) => {
      cur.push({ w: w[0], a: w[1], b: w[2], e: w[0] === EMPH[li] }); len += w[0].length;
      const stop = /[،!?؟.]$/.test(w[0]), left = ws.length - i - 1;
      if (/[!?؟.]$/.test(w[0]) || (stop && cur.length >= 2) || cur.length >= 3 && left !== 1 || len > 14 && cur.length >= 2 && left !== 1 || left === 0) { out.push({ words: cur, li }); cur = []; len = 0; }
    });
  });
  out.forEach((c, i) => {
    c.a = c.words[0].a;
    const nxt = out[i + 1] && out[i + 1].li === c.li ? out[i + 1].words[0].a : TIMING.spans[c.li][1] + 0.15;
    c.b = nxt;
  });
  return out;
}
function captions(t) {
  CHUNKS = CHUNKS || chunks();
  const c = CHUNKS.find(c => t >= c.a && t < c.b); if (!c) return;
  const Y = 1225, MAX = 760;
  const size = w => w.e && c.li ? 88 : 72, font = w => w.e && c.li ? `${size(w)}px Lalezar` : `900 ${size(w)}px Cairo`;
  save(() => {
    x.direction = 'rtl'; x.textBaseline = 'middle'; x.textAlign = 'center';
    const ws = c.words.map(w => { x.font = font(w); return { ...w, px: x.measureText(w.w).width }; });
    const gap = 34, total = ws.reduce((s, w) => s + w.px, 0) + gap * (ws.length - 1), fit = Math.min(1, MAX / total);
    x.translate(490, Y); x.scale(fit, fit);
    let right = total / 2;
    ws.forEach((w, i) => {
      const cx = right - w.px / 2; right -= w.px + gap;
      const on = t >= w.a && (i === ws.length - 1 || t < ws[i + 1].a);
      x.font = font(w);
      if (on) rr(cx - w.px / 2 - 14, -64, w.px + 28, 132, 18, C.mint);
      else { x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 16; x.lineWidth = 12; x.lineJoin = 'round'; x.strokeStyle = C.ink; x.strokeText(w.w, cx, 0); x.restore(); }
      x.fillStyle = on ? C.ink : w.e && c.li ? C.butter : C.snow;
      x.fillText(w.w, cx, 0);
    });
  });
}

// drawings live on the 45 s "art" timeline; captions and cuts follow the real voice
function toArt(t) {
  const [A, N] = TIMING.anchors;
  let i = 0; while (i < N.length - 2 && t >= N[i + 1]) i++;
  return lerp(A[i], A[i + 1], (t - N[i]) / (N[i + 1] - N[i]));
}
function render(t) {
  x.clearRect(0, 0, W, H);
  const S = TIMING.scenes, i = S.filter(s => t >= s).length - 1, fn = [s1, s2, s3, s4, s5][i];
  // whip: ~7 frames of horizontal slide around each section change
  const near = S.slice(1).find(s => Math.abs(t - s) < 0.12);
  const u = toArt(t);
  if (near === undefined) fn(u);
  else {
    const d = (t - near) / 0.12, off = d < 0 ? -W * (d + 1) ** 3 : W * (1 - d) ** 3;
    for (let k = 0; k < 4; k++) save(() => { x.globalAlpha = k ? 0.3 : 1; x.translate(off + k * 45 * (d < 0 ? 1 : -1), 0); fn(u); });
  }
  captions(t);
}
