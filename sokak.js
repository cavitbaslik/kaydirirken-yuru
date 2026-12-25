// 3B modeller. İnsanlar: Microsoft Rocketbox (MIT). Araba: Khronos CarConcept (CC BY 4.0), oranları değiştirildi.
'use strict';
const T = THREE;
const MAT = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .05 });
const G = {
  k: new T.BoxGeometry(1, 1, 1), s: new T.CylinderGeometry(.5, .5, 1, 14), y: new T.SphereGeometry(.5, 16, 12),
  c: new T.ConeGeometry(.5, 1, 14), h: new T.CapsuleGeometry(.5, 1, 5, 12), t: new T.TorusGeometry(.5, .16, 8, 18), b: new T.TorusGeometry(.5, .07, 8, 18, Math.PI)
};
// parça: [geo, renk, x,y,z, sx,sy,sz, rx,ry,rz]
function birles(ps) {
  const P = [], N = [], C = [], m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), c = new T.Color();
  for (const [ge, r, x, y, z, sx = 1, sy = 1, sz = 1, a = 0, b = 0, d = 0] of ps) {
    const g = (typeof ge === 'string' ? G[ge] : ge).clone(), u = g.index ? g.toNonIndexed() : g;
    u.applyMatrix4(m.compose(new T.Vector3(x, y, z), q.setFromEuler(e.set(a, b, d)), new T.Vector3(sx, sy, sz)));
    const p = u.attributes.position, n = u.attributes.normal; c.set(r);
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r, c.g, c.b); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return g;
}
const orgu = (ps, golge = true) => { const m = new T.Mesh(birles(ps), MAT); m.castShadow = golge; m.receiveShadow = true; return m; };

/* ---------- arabalar (burun -z yönünde) ---------- */
function profil(p, gen, pah) {
  const s = new T.Shape(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
  const g = new T.ExtrudeGeometry(s, { depth: gen - pah * 2, bevelEnabled: true, bevelThickness: pah, bevelSize: pah, bevelSegments: 3, steps: 1 }); g.translate(0, 0, -(gen - pah * 2) / 2); g.rotateY(Math.PI / 2); g.deleteAttribute('uv'); return g;
}
function araba(renk, tip) {
  const ps = [], kisa = tip === 'dolmus';
  if (kisa) ps.push([profil([[-2.4, .42], [2.3, .42], [2.35, 1.1], [1.95, 2.1], [-2.35, 2.15]], 1.95, .1), renk, 0, 0, 0], [profil([[-2.1, 1.3], [2.13, 1.3], [1.85, 1.95], [-2.1, 1.95]], 2.02, .06), '#23384a', 0, 0, 0], ['k', '#fff4e0', 0, 1.0, 0, 2.12, .16, 4.5], ['k', '#23384a', 0, 1.62, -2.2, 1.6, .6, .28, .34]);
  else ps.push([profil([[-2.05, .4], [2.0, .4], [2.05, .78], [1.0, .95], [-1.95, .98], [-2.1, .8]], 1.82, .12), renk, 0, 0, 0], [profil([[-1.75, .95], [1.05, .95], [.4, 1.48], [-1.2, 1.5]], 1.56, .1), '#23384a', 0, 0, 0], [profil([[-1.25, 1.5], [.4, 1.5], [.32, 1.54], [-1.15, 1.54]], 1.5, .07), renk, 0, .02, 0], ['k', renk, 0, 1.24, .42, 1.8, .52, .1]);
  if (tip === 'taksi') ps.push(['k', '#1b1022', 0, 1.7, .4, .62, .22, .24], ['k', '#fff', 0, 1.7, .26, .5, .12, .02], ['k', '#1b1022', 0, .66, 0, 1.86, .1, 3.2]);
  const z = kisa ? 2.42 : 2.14; for (const s of [-1, 1]) {
    ps.push(['y', '#fff7c9', s * .64, .74, -z, .34, .22, .2], ['k', '#ff2f20', s * .68, .78, z - .02, .3, .14, .12]);
    for (const q of [-1.32, 1.32]) ps.push(['s', '#17131f', s * .86, .36, q, .72, .24, .72, 0, 0, 1.57], ['s', '#cfd3da', s * .97, .36, q, .38, .05, .38, 0, 0, 1.57]);
  }
  ps.push(['k', '#33222f', 0, .46, -z - .02, 1.5, .16, .12], ['k', '#33222f', 0, .46, z + .02, 1.5, .16, .12], ['k', '#fff', 0, .56, -z - .07, .5, .13, .03]);
  return { geo: birles(ps), uz: z + .15 };
}
/* ---------- engeller ---------- */
const serit = (x, y, z, w) => Array.from({ length: 6 }, (_, i) => ['k', i % 2 ? '#e8e2d6' : '#c23a22', x - w / 2 + (i + .5) * w / 6, y, z, w / 6, .22, .07]);
const simitler = []; for (let i = 0; i < 12; i++) simitler.push(['t', '#b5651d', -.45 + (i % 4) * .3, 1.2 + (i % 3) * .11, -.25 + Math.floor(i / 4) * .25, .24, .24, .24, 1.4, 0, 0]);
const ENGEL = {
  cop: { hx: .38, hz: .38, m: orgu([['s', '#3b4a42', 0, .5, 0, .72, .9, .72], ['s', '#4c5f55', 0, .97, 0, .8, .1, .8], ['y', '#4c5f55', 0, 1.0, 0, .7, .34, .7], ['k', '#17131f', 0, .8, .36, .4, .14, .06]]) },
  koni: { hx: .6, hz: .35, m: orgu([-.38, .38].flatMap(x => [['c', '#e2561f', x, .42, 0, .44, .8, .44], ['s', '#e8e2d6', x, .4, 0, .27, .12, .27], ['k', '#c23c14', x, .04, 0, .52, .08, .52]])) },
  bariyer: { hx: .95, hz: .25, m: orgu([...serit(0, .95, 0, 1.9), ...serit(0, .58, 0, 1.9), ...[-.75, .75].flatMap(x => [['k', '#5b4666', x, .55, .16, .09, 1.15, .07, .25], ['k', '#5b4666', x, .55, -.16, .09, 1.15, .07, -.25], ['y', '#d9a441', x, 1.2, 0, .2, .2, .2]])]) },
  simit: { hx: .75, hz: .6, m: orgu([['k', '#a8281e', 0, .68, 0, 1.4, .66, .95], ['k', '#d9a441', 0, 1.03, 0, 1.5, .08, 1.05], ['k', '#e8e2d6', 0, .68, .49, 1.1, .3, .02], ...simitler, ...[[-.65, -.42], [.65, -.42], [-.65, .42], [.65, .42]].map(([x, z]) => ['s', '#e8e2d6', x, 1.45, z, .05, .85, .05]), ['k', '#a8281e', 0, 1.92, 0, 1.6, .1, 1.15], ['c', '#e8e2d6', 0, 2.08, 0, 1.3, .28, 1], ...[-.6, .6].map(x => ['s', '#17131f', x, .27, .2, .54, .08, .54, 0, 0, 1.57])]) },
  masa: { hx: .8, hz: .55, m: orgu([['s', '#e8e2d6', 0, .76, 0, .85, .06, .85], ['s', '#33222f', 0, .38, 0, .08, .76, .08], ['s', '#33222f', 0, .03, 0, .5, .05, .5], ['s', '#c23c14', .12, .84, .1, .1, .13, .1], ['s', '#fff', -.15, .84, 0, .14, .1, .14], ...[-.68, .68].flatMap(x => [['k', '#4a5b57', x, .46, 0, .4, .06, .42], ['k', '#4a5b57', x * 1.27, .72, 0, .05, .5, .42], ['k', '#33222f', x, .22, .15, .3, .44, .04], ['k', '#33222f', x, .22, -.15, .3, .44, .04]])]) },
  kasa: { hx: .7, hz: .45, m: orgu([[-.35, .2], [.35, .2], [0, .58]].flatMap(([x, y]) => [['k', '#b8804a', x, y, 0, .66, .34, .66], ['k', '#8f5c30', x, y, .34, .66, .06, .02], ...Array.from({ length: 6 }, (_, i) => ['y', y > .5 ? '#ff8a1f' : (x < 0 ? '#a8281e' : '#7fb83c'), x - .2 + (i % 3) * .2, y + .19, i > 2 ? .15 : -.15, .22, .2, .22])])) },
  motor: { hx: .45, hz: .85, m: orgu([['s', '#17131f', 0, .3, -.65, .6, .12, .6, 0, 0, 1.57], ['s', '#17131f', 0, .3, .62, .6, .14, .6, 0, 0, 1.57], ['h', '#2b4a63', 0, .62, .42, .34, .5, .36, 1.57], ['k', '#2b4a63', 0, .4, -.02, .3, .1, .75], ['h', '#2b4a63', 0, .72, -.5, .3, .42, .2, -.25], ['h', '#33222f', 0, .84, .4, .28, .4, .14, 1.57], ['k', '#c23a22', 0, 1.12, .8, .52, .48, .46], ['k', '#e8e2d6', 0, 1.14, 1.035, .34, .2, .01], ['s', '#33222f', 0, 1.13, -.55, .05, .66, .05, 0, 0, 1.57], ['y', '#fff7c9', 0, .98, -.63, .2, .2, .14]]) },
  cukur: { hx: .6, hz: .55, m: orgu([['s', '#17131f', 0, .012, 0, 1.25, .02, 1.25], ['t', '#8d8790', 0, .03, 0, 1.3, 1.3, .3, 1.57], ['s', '#8d8790', .85, .06, .3, 1.1, .07, 1.1, 0, 0, .06], ['c', '#e2561f', -.5, .4, -.5, .36, .76, .36], ['s', '#e8e2d6', -.5, .4, -.5, .22, .1, .22]]) }
};
const SCOOTER = birles([['k', '#8fb52e', 0, .16, 0, .2, .06, 1.0], ['s', '#17131f', 0, .1, -.5, .22, .07, .22, 0, 0, 1.57], ['s', '#17131f', 0, .1, .5, .22, .07, .22, 0, 0, 1.57], ['s', '#33222f', 0, .65, -.5, .06, 1.1, .06, .08], ['s', '#33222f', 0, 1.18, -.46, .05, .56, .05, 0, 0, 1.57], ['y', '#fff7c9', 0, 1.05, -.58, .13, .13, .1]]);
const ODUL = {
  cam: birles([['k', '#59d5e6', 0, 0, 0, .5, .86, .07], ['k', '#fff', 0, 0, .045, .3, .09, .02], ['k', '#fff', 0, 0, .045, .09, .3, .02], ['k', '#fff', 0, 0, -.045, .3, .09, .02], ['k', '#fff', 0, 0, -.045, .09, .3, .02]]),
  wifi: birles([['y', '#d9a441', 0, -.3, 0, .2, .2, .2], ...[.42, .76, 1.1].flatMap((r, i) => Array.from({ length: 5 + i * 2 }, (_, k, n = 5 + i * 2) => { const a = .8 + k / (n - 1) * 1.54; return ['y', '#d9a441', Math.cos(a) * r / 1.35, -.3 + Math.sin(a) * r / 1.35, 0, .16, .16, .12]; }))])
};


/* ---------- kaplamalar ---------- */
const tuval = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
function doku(w, h, f, rx = 1, ry = 1, renk = true) { const t = new T.CanvasTexture(tuval(w, h, f)); if (renk) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
const gri = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
function kir(g, w, h, n, r, a) { for (let i = 0; i < n; i++) { const x = Math.random() * w, y = Math.random() * h, q = r * (.3 + Math.random()), k = g.createRadialGradient(x, y, 0, x, y, q), c = Math.random() < .55 ? 0 : 255; k.addColorStop(0, gri(c, a * Math.random())); k.addColorStop(1, gri(c, 0)); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2); } }
function kum(g, w, h, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = gri(Math.random() < .5 ? 0 : 255, Math.random() * a); g.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } }
// 4x4 metrelik granit kaldırım; aynı çizimden kabartma da çıkar
function kaldirimMat(rx, ry) {
  const R = Array.from({ length: 80 }, () => Math.random()), ciz = b => g => {
    g.fillStyle = b ? '#222' : '#6d675f'; g.fillRect(0, 0, 1024, 1024);
    for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { const v = R[(y * 9 + x + 1) % 80], o = (y % 2) * 64; g.fillStyle = b ? gri(190 + v * 50) : `hsl(${30 + v * 9},${7 + v * 5}%,${54 + v * 11}%)`; g.fillRect(x * 128 + o + 3, y * 128 + 3, 122, 122); }
    if (!b) { kum(g, 1024, 1024, 26000, .13); kir(g, 1024, 1024, 46, 130, .16); for (let i = 0; i < 30; i++) { g.fillStyle = gri(40, .35); g.beginPath(); g.arc(Math.random() * 1024, Math.random() * 1024, 2 + Math.random() * 4, 0, TAU); g.fill(); } }
    else kum(g, 1024, 1024, 9000, .3);
  };
  return new T.MeshStandardMaterial({ map: doku(1024, 1024, ciz(false), rx, ry), bumpMap: doku(1024, 1024, ciz(true), rx, ry, false), bumpScale: 1.4, roughness: .8 });
}
function asfaltCiz(g, w, h) {
  g.fillStyle = '#4b4a4c'; g.fillRect(0, 0, w, h); kum(g, w, h, 30000, .22); kir(g, w, h, 30, 190, .2);
  g.fillStyle = '#3f3e40'; g.fillRect(w * .12, h * .55, w * .2, h * .16);
  g.strokeStyle = '#2a292b'; g.lineWidth = 1.6; for (let i = 0; i < 7; i++) { let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) g.lineTo(x += rnd(-16, 16), y += rnd(4, 26)); g.stroke(); }
}

/* ---------- binalar ---------- */
const DUKKAN = [['Simit Sarayım', '#8f1f16', '#f3e6cf'], ['Bakkal Hasan', '#20474a', '#e6c46a'], ['Berber', '#1f2f57', '#f1f1f1'], ['Kahve', '#2e1c12', '#e7c79a'], ['Çiçekçi', '#e8dccb', '#5a2140'], ['Kebap 34', '#c98d1c', '#4a120a'], ['Telefon Tamiri', '#17181c', '#8fd3e0'], ['Kitabevi', '#26402d', '#ece3cf'], ['Baklava', '#6f1812', '#e6c46a']];
const DUVAR = ['#c9a27a', '#b9766a', '#a9b0a4', '#cdb98a', '#c4a39b', '#d3c8b4', '#8b9da3', '#a9634c', '#b8aebc'];
const PX = 100; // metre başına piksel
function cephe(i, w, kat) {
  const h = 3.6 + kat * 3, W = 1024, H = 1024, sx = W / w, sy = H / h, d = DUKKAN[i], Rr = [], R = () => Math.random();
  const pr = tuval(W, H, g => { g.fillStyle = gri(225); g.fillRect(0, 0, W, H); }), pg = pr.getContext('2d'); const cam = (x, y, a, b) => { pg.fillStyle = gri(18); pg.fillRect(x, y, a, b); };
  const c = tuval(W, H, g => {
    const X = m => (m + w / 2) * sx, Y = m => H - m * sy, K = (x, y, a, b, r) => { g.fillStyle = r; g.fillRect(X(x), Y(y + b), a * sx, b * sy); };
    g.fillStyle = DUVAR[i]; g.fillRect(0, 0, W, H); kir(g, W, H, 90, 170, .13); kum(g, W, H, 26000, .09);
    if (i % 3 === 1) { g.strokeStyle = gri(0, .13); for (let y = 0; y < H; y += .2 * sy) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (y / sy * 5 | 0) % 2 * .22 * sx; x < W; x += .44 * sx) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + .2 * sy); g.stroke(); } } }
    const n = w > 8.6 ? 4 : 3;
    for (let k = 0; k < kat; k++) for (let j = 0; j < n; j++) {
      const x = -w / 2 + (j + .5) * w / n - .55, y = 4.4 + k * 3, sis = g.createLinearGradient(0, Y(y), 0, Y(y - 1.5)); sis.addColorStop(0, gri(20, .3)); sis.addColorStop(1, gri(20, 0)); g.fillStyle = sis; g.fillRect(X(x) - 4, Y(y), 1.15 * sx, 1.5 * sy);
      K(x - .12, y - .1, 1.34, 1.95, '#d9d2c4'); K(x - .02, y, 1.14, 1.72, '#3a332c');
      const cg = g.createLinearGradient(X(x), Y(y + 1.7), X(x + 1.1), Y(y)); const isik = R() < .16; cg.addColorStop(0, isik ? '#e9c27a' : '#56646b'); cg.addColorStop(.5, isik ? '#c99650' : '#2c363c'); cg.addColorStop(1, isik ? '#8f6632' : '#161c20'); g.fillStyle = cg; g.fillRect(X(x + .05), Y(y + 1.66), 1.0 * sx, 1.6 * sy); cam(X(x + .05), Y(y + 1.66), 1.0 * sx, 1.6 * sy);
      if (R() < .6) { const t = .25 + R() * .3; for (const q of [x + .05, x + 1.05 - t]) { K(q, y + .06, t, 1.6, isik ? '#d8b98acc' : '#a9a294bb'); g.strokeStyle = gri(0, .12); for (let z = 0; z < t; z += .06) { g.beginPath(); g.moveTo(X(q + z), Y(y + 1.66)); g.lineTo(X(q + z), Y(y + .06)); g.stroke(); } } }
      K(x + .52, y + .05, .06, 1.62, '#cfc8ba'); K(x + .05, y + 1.1, 1.0, .05, '#cfc8ba'); g.fillStyle = gri(0, .4); g.fillRect(X(x - .02), Y(y + 1.72), 1.14 * sx, .1 * sy);
      if (i % 3 === 0 && R() < .8) for (const q of [x - .62, x + 1.24]) { K(q, y - .05, .46, 1.8, d[1]); for (let z = 0; z < 1.7; z += .1) K(q + .05, y + z, .36, .03, gri(0, .35)); }
      if (R() < .16) { K(x + 1.2, y - .5, .62, .5, '#cfcfca'); K(x + 1.27, y - .43, .34, .34, '#77787a'); }
    }
    K(-w / 2, 3.35, w, .22, '#b7ad9c'); K(-w / 2, 3.33, w, .05, gri(0, .35));
    // dükkân katı
    K(-w / 2, 0, w, 3.3, '#3a3632'); kir(g, W, H, 0, 0, 0); const vx = -w / 2 + .5, vw = w - 2.3; const ig = g.createLinearGradient(0, Y(2.5), 0, Y(.5)); ig.addColorStop(0, '#f0cf93'); ig.addColorStop(.6, '#a87842'); ig.addColorStop(1, '#4a3018'); g.fillStyle = ig; g.fillRect(X(vx), Y(2.5), vw * sx, 2.05 * sy);
    for (let r = 0; r < 3; r++) { K(vx, .75 + r * .52, vw, .04, '#2c1c10'); for (let q = vx + .1; q < vx + vw - .2; q += .16 + R() * .1) K(q, .79 + r * .52, .08 + R() * .1, .14 + R() * .26, `hsl(${R() < .7 ? 12 + R() * 40 : 90 + R() * 130},${14 + R() * 30}%,${20 + R() * 42}%)`); }
    pg.fillStyle = gri(40); pg.fillRect(X(vx), Y(2.5), vw * sx, 2.05 * sy); for (let q = 0; q <= 3; q++) K(vx + q * vw / 3 - .03, .4, .06, 2.15, '#191715'); K(vx - .05, .38, vw + .1, .1, '#191715');
    K(w / 2 - 1.55, 0, 1.1, 2.5, '#191715'); K(w / 2 - 1.45, .25, .9, 2.15, '#6b5334'); K(w / 2 - 1.45, .25, .9, 2.15, '#0b0f1255'); cam(X(w / 2 - 1.45), Y(2.4), .9 * sx, 2.15 * sy); K(w / 2 - .7, 1.05, .05, .35, '#c9c2b0');
    g.fillStyle = gri(0, .3); g.fillRect(0, Y(.25), W, .25 * sy);
  });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const r = new T.CanvasTexture(pr); return new T.MeshStandardMaterial({ map: t, roughnessMap: r, roughness: 1, metalness: 0, envMapIntensity: 1.25 });
}
function tabela(s, bg, fg) {
  const t = new T.CanvasTexture(tuval(512, 72, g => { g.fillStyle = bg; g.fillRect(0, 0, 512, 72); kir(g, 512, 72, 12, 60, .2); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let p = 46; do g.font = `${p--}px "Dela Gothic One", Rubik, sans-serif`; while (g.measureText(s).width > 450); g.fillText(s, 256, 39); }));
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return new T.MeshStandardMaterial({ map: t, roughness: .5 });
}
let BINA = [];
function binalariKur() {
  const yanMat = DUVAR.map(r => new T.MeshStandardMaterial({ roughness: .95, map: doku(512, 1024, (g, w, h) => {
    g.fillStyle = r; g.fillRect(0, 0, w, h); kir(g, w, h, 90, 130, .2); kum(g, w, h, 9000, .1); for (let k = 0; k < 9; k++) { const x = Math.random() * w, y = h * rnd(.2, .9); g.fillStyle = '#9a5a44'; g.globalAlpha = .5; for (let q = 0; q < 14; q++) g.fillRect(x + rnd(-40, 40), y + (q % 5) * 9, 20, 7); g.globalAlpha = 1; }
    for (const y of [250, 470, 690]) { g.fillStyle = '#d9d2c4'; g.fillRect(150, y, 76, 122); g.fillStyle = '#20282c'; g.fillRect(157, y + 7, 62, 108); g.fillStyle = '#cfc8ba'; g.fillRect(185, y + 7, 6, 108); }
    g.strokeStyle = '#5a554d'; g.lineWidth = 7; g.beginPath(); g.moveTo(400, 0); g.lineTo(400, h); g.stroke(); g.fillStyle = gri(0, .25); g.fillRect(0, h - 60, w, 60);
  }) }));
  BINA = DUVAR.map((r, i) => {
    const w = [8, 9.5, 7.5, 10, 8.5, 9, 7.5, 8, 9][i], kat = [4, 5, 4, 3, 5, 4, 5, 4, 4][i], h = 3.6 + kat * 3, d = DUKKAN[i], b = new T.Group(), ps = [], tas = '#c9c0b0';
    const on = new T.Mesh(new T.PlaneGeometry(w, h), cephe(i, w, kat)); on.rotation.y = Math.PI / 2; on.position.set(0, h / 2, 0); on.receiveShadow = true; b.add(on);
    const gv = new T.Mesh(new T.BoxGeometry(8, h, w), yanMat[i]); gv.position.set(-4.01, h / 2, 0); gv.castShadow = true; b.add(gv);
    ps.push(['k', tas, -.2, h + .1, 0, .9, .3, w + .06], ['k', tas, .06, 3.62, 0, .22, .16, w]);
    const n = w > 8.6 ? 4 : 3; for (let k = 0; k < kat; k++) for (let j = 0; j < n; j++) {
      const z = w / 2 - (j + .5) * w / n, y = 4.4 + k * 3; ps.push(['k', tas, .1, y - .1, z, .24, .09, 1.45], ['k', tas, .07, y + 1.86, z, .16, .12, 1.4]);
      if (i % 3 !== 1 && (j + k) % 2 === 0) { ps.push(['k', '#9d9484', .45, y - .2, z, .92, .13, 1.75]); for (let q = 0; q < 12; q++) ps.push(['k', '#26241f', .88, y + .3, z - .82 + q * .149, .022, .9, .022]); for (const e of [-.84, .84]) for (let q = 0; q < 5; q++) ps.push(['k', '#26241f', .1 + q * .19, y + .3, z + e, .022, .9, .022]); ps.push(['k', '#26241f', .88, y + .76, z, .045, .045, 1.7], ['k', '#26241f', .46, y + .76, z + .84, .86, .045, .045], ['k', '#26241f', .46, y + .76, z - .84, .86, .045, .045]); }
    }
    b.add(orgu(ps));
    if (i % 4 !== 2) { const te = new T.Mesh(new T.PlaneGeometry(w - 1.6, 1.35), tenteMat(d)); te.geometry.rotateX(-Math.PI / 2 + .42); te.geometry.rotateY(Math.PI / 2); te.position.set(.62, 2.72, .4); te.castShadow = true; b.add(te); }
    const t = new T.Mesh(new T.PlaneGeometry(Math.min(w - 1.4, 6.4), .62), tabela(...d)); t.rotation.y = Math.PI / 2; t.position.set(.1, 3.12, 0); b.add(t); b.userData = { w, i, t }; return b;
  });
}
const tenteMat = d => new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .9, map: doku(512, 128, g => { for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? '#e4dccb' : (d[1][1] > 'c' ? '#7d5a3c' : d[1]); g.fillRect(k * 32, 0, 32, 128); } kir(g, 512, 128, 26, 70, .22); }) });
const LAMBA = orgu([['s', '#23292a', 0, 2.6, 0, .11, 5.2, .11], ['s', '#23292a', 0, .35, 0, .24, .7, .24], ['k', '#23292a', .5, 5.15, 0, 1.1, .06, .06], ['s', '#23292a', .98, 5.05, 0, .3, .16, .3], ['y', '#efe6cf', .98, 4.96, 0, .24, .12, .24]]);
const AGAC = (() => {
  const y = doku(256, 256, g => { for (let i = 0; i < 150; i++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 108; g.save(); g.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); g.rotate(Math.random() * TAU); g.fillStyle = `hsl(${78 + Math.random() * 28},${30 + Math.random() * 18}%,${18 + Math.random() * 22}%)`; g.beginPath(); g.ellipse(0, 0, 14, 6, 0, 0, TAU); g.fill(); g.restore(); } });
  const P = [], N = [], U = [], q = new T.Object3D(), v = new T.Vector3(), m = new T.Vector3();
  for (let i = 0; i < 64; i++) { const u = Math.random() * 2 - 1, a = Math.random() * TAU, s = Math.sqrt(1 - u * u), r = .55 + Math.random() * .5; m.set(Math.cos(a) * s * 1.7 * r, 4.3 + u * 1.45 * r, Math.sin(a) * s * 1.7 * r); q.position.copy(m); q.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); q.scale.setScalar(1.25 + Math.random() * .6); q.updateMatrix(); for (const [x, z] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, -.5], [.5, .5], [-.5, .5]]) { v.set(x, z, 0).applyMatrix4(q.matrix); P.push(v.x, v.y, v.z); N.push(...new T.Vector3(m.x, (m.y - 3.6), m.z).normalize().toArray()); U.push(x + .5, z + .5); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  const l = new T.Mesh(g, new T.MeshStandardMaterial({ map: y, alphaTest: .4, side: T.DoubleSide, roughness: .85 })); l.castShadow = true; const G2 = new T.Group(); G2.add(l, orgu([['k', '#4c443b', 0, .03, 0, 1.2, .06, 1.2], ['s', '#5a4a3a', 0, 1.7, 0, .24, 3.4, .24], ['s', '#5a4a3a', .3, 3.5, 0, .12, 1.4, .12, 0, 0, -.5], ['s', '#5a4a3a', -.3, 3.5, .1, .12, 1.4, .12, .2, 0, .5]])); return G2;
})();
const ISIK = orgu([['s', '#2b2d2e', 0, 1.6, 0, .11, 3.2, .11], ['k', '#141516', 0, 3.0, 0, .34, .78, .26], ['k', '#141516', 0, 3.27, .17, .3, .03, .16], ['k', '#141516', 0, 2.93, .17, .3, .03, .16]]);
const kirMat = new T.MeshBasicMaterial({ color: '#ff3a2a', fog: false }), yesMat = new T.MeshBasicMaterial({ color: '#35f09a', fog: false }), sonMat = new T.MeshBasicMaterial({ color: '#1c1518' });

/* ---------- hazır modeller: insanlar ve araba ---------- */
window.createImageBitmap = undefined; // dokular <img> ile yüklensin: katı sayfa kuralları blob: adresine fetch'i kesebilir
const V = 'varlik/', yukleyici = new T.GLTFLoader(), KADIN = [0, 1, 2, 3, 4]; let KLIP = {}, KAL = [], ARABA = [], ortam;
async function modeller(ilerle) {
  let n = 0; const top = 15, y = async (p) => { const r = await p; ilerle(++n / top); return r; };
  const [h, a, e, ...k] = await Promise.all([y(yukleyici.loadAsync(V + 'hareket.glb')), y(yukleyici.loadAsync(V + 'araba.glb')), y(new T.EXRLoader().loadAsync(V + 'venice.exr')), ...Array.from({ length: 12 }, (_, i) => y(yukleyici.loadAsync(V + `k${i}.glb`)))]);
  for (const c of h.animations) KLIP[c.name] = c; e.mapping = T.EquirectangularReflectionMapping; ortam = e;
  KAL = k.map(g => { g.scene.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.material.envMapIntensity = .85; if (m.material.map) m.material.map.anisotropy = 4; } }); return g.scene; });
  arabalariKur(a.scene);
}
const MG = birles([['k', '#0d0d10', 0, 0, 0, .15, .075, .009]]);
const havuz = [];
function insanAl(tur, tel) { // tur: -1 rastgele
  let k = tur >= 0 ? tur : Math.floor(Math.random() * 11), p = havuz.find(h => !h.dolu && h.k === k) || (havuz.length > 26 && havuz.find(h => !h.dolu));
  if (!p) {
    const m = T.iskeletKopya(KAL[k]), mx = new T.AnimationMixer(m), F = KADIN.includes(k), A = n => { const a = mx.clipAction(KLIP[n]); a.play(); a.setEffectiveWeight(0); return a; };
    p = { k, m, mx, yur: A(k === 11 ? 'kos' : F ? 'yurF' : k % 2 ? 'yurM' : 'yavM'), dur: A(F ? 'durF' : 'durM'), tel: A(F ? 'telF' : 'telM'), ref: k === 11 ? 3.07 : F ? 1.29 : k % 2 ? 1.4 : .82 };
    const el = m.getObjectByName('Bip01_R_Hand'); p.cep = new T.Mesh(MG, MAT); p.cep.position.set(.1, -.03, .02); p.cep.rotation.set(1.2, 0, 0); el?.add(p.cep); m.traverse(x => { if (x.isSkinnedMesh) x.frustumCulled = false; }); havuz.push(p);
  }
  p.dolu = true; p.telli = !!tel; p.cep.visible = !!tel; p.g = 1; p.m.rotation.set(0, 0, 0); p.m.scale.setScalar(.96 + Math.random() * .07); p.mx.setTime(Math.random() * 3); return p;
}
function insanAdim(p, dt, v) { p.g += ((v > .05 ? 1 : 0) - p.g) * Math.min(1, dt * 7); p.yur.setEffectiveWeight(Math.max(.001, p.g)); p.yur.timeScale = Math.max(.3, v / p.ref); p.dur.setEffectiveWeight(Math.max(.001, 1 - p.g)); p.tel.setEffectiveWeight(p.telli ? 60 : 0); p.mx.update(dt); }
function arabalariKur(kok) {
  const E = { siyah: { color: '#0e0f11', roughness: .5, metalness: .2 }, cam: { color: '#0a0e12', roughness: .06, metalness: .5 }, far: { color: '#fff', emissive: '#fff3d0', emissiveIntensity: 2.4 }, stop: { color: '#7a0a08', emissive: '#a01008', emissiveIntensity: .7, roughness: .3 }, jant: { color: '#8d9094', roughness: .32, metalness: 1 } }, M = {}; for (const k in E) M[k] = new T.MeshStandardMaterial(E[k]);
  for (const [r, taksi] of [['#d99a06', 1], ['#d99a06', 1], ['#7d1714'], ['#d9d9d6'], ['#26394d'], ['#1a1b1e'], ['#6d7276']]) {
    const g = new T.Group(), ic = kok.clone(); ic.rotation.y = Math.PI; ic.position.z = .24; ic.traverse(m => { if (m.isMesh) { const n = m.material.name in E || m.material.name === 'boya' ? m.material.name : m.userData.n; m.userData.n = n; m.material = n === 'boya' ? new T.MeshPhysicalMaterial({ color: r, roughness: .38, metalness: .35, clearcoat: 1, clearcoatRoughness: .06 }) : M[n]; m.castShadow = true; } }); g.add(ic);
    if (taksi) { const t = new T.Mesh(new T.BoxGeometry(.62, .2, .2), taksiMat()); t.position.set(0, 1.53, .1); g.add(t); }
    ARABA.push({ g, uz: 2.2 });
  }
  const d = araba('#c9cdd0', 'dolmus'), g = new T.Group(); const m = new T.Mesh(d.geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .3 })); m.castShadow = true; g.add(m); ARABA.push({ g, uz: d.uz });
}
const taksiMat = () => new T.MeshStandardMaterial({ map: doku(256, 80, g => { g.fillStyle = '#f0b51e'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#111'; g.font = '900 56px Rubik, sans-serif'; g.textAlign = 'center'; g.fillText('TAKSİ', 128, 60); }), emissive: '#7a5200', emissiveIntensity: .3 });
