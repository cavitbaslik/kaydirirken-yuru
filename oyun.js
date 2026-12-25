// Birinci şahıs oyun döngüsü. "o.d" gidilen yoldur ve sahnede z = -d. Kamera oyuncunun gözüdür.
'use strict';
const $ = id => document.getElementById(id);
const SERIT = [-2.1, -.7, .7, 2.1, 4.9];   // dört kaldırım şeridi + yolun kenarı (arabalar!)
const YOL_Y = -.13, SIS = '#e3c39c', UFUK = 120, GOZ = 1.64;
const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches, dokunmatik = matchMedia('(pointer:coarse)').matches;

/* ---------- çizici ve sahne ---------- */
const cizer = new T.WebGLRenderer({ canvas: $('dunya'), antialias: false, powerPreference: 'high-performance' });
cizer.shadowMap.enabled = true; cizer.shadowMap.type = T.PCFSoftShadowMap; cizer.toneMapping = T.ACESFilmicToneMapping; cizer.toneMappingExposure = .92;
const sahne = new T.Scene(), kam = new T.PerspectiveCamera(60, 1, .06, 420); sahne.fog = new T.Fog(SIS, 18, 105);
sahne.add(new T.HemisphereLight('#ffdcb4', '#8a6f55', 1.1));
const gunes = new T.DirectionalLight('#ffc98c', 4.2); gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); gunes.shadow.bias = -.0004; gunes.shadow.normalBias = .03;
Object.assign(gunes.shadow.camera, { left: -17, right: 17, top: 24, bottom: -14, near: 1, far: 90 }); sahne.add(gunes, gunes.target);
const gok = new T.Mesh(new T.SphereGeometry(300, 32, 20), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, toneMapped: false, map: doku(2048, 1024, (g, w, h) => {
  const q = g.createLinearGradient(0, 0, 0, h * .53); q.addColorStop(0, '#46769b'); q.addColorStop(.5, '#8fb0bd'); q.addColorStop(.82, '#dcc7a4'); q.addColorStop(1, '#ecc897'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  for (let b = 0; b < 26; b++) { const x = Math.random() * w, y = h * (.2 + Math.random() * .24), n = 26; for (let i = 0; i < n; i++) { const r = 14 + Math.random() * 46, a = x + rnd(-150, 150), c = y + rnd(-12, 12), k = g.createRadialGradient(a, c, 0, a, c, r); k.addColorStop(0, 'rgba(255,238,214,.13)'); k.addColorStop(1, 'rgba(255,238,214,0)'); g.fillStyle = k; g.fillRect(a - r, c - r, r * 2, r * 2); } }
}) })); gok.renderOrder = -2; sahne.add(gok);

const zeminler = [];
function duzlem(w, x, y, mat) { const m = new T.Mesh(new T.PlaneGeometry(w, 320), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, 0); m.receiveShadow = true; sahne.add(m); zeminler.push(m); }
const kalM = kaldirimMat(3.5, 80), asfM = new T.MeshStandardMaterial({ roughness: .86, map: doku(1024, 1024, (g, w, h) => { asfaltCiz(g, w, h); g.fillStyle = '#d8d2c4cc'; g.fillRect(w * .5 - 7, 40, 14, h * .48); g.fillStyle = '#c99b3acc'; g.fillRect(24, 0, 12, h); kir(g, w, h, 20, 90, .2); }, 1, 40) }), asfDuz = new T.MeshStandardMaterial({ roughness: .86, map: doku(1024, 1024, asfaltCiz, 7, 1.1) });
duzlem(14, -3.9, 0, kalM); duzlem(8.8, 7.5, YOL_Y, asfM); { const k2 = kalM.clone(); k2.map = kalM.map.clone(); k2.map.repeat.set(6, 80); k2.bumpMap = null; duzlem(24, 23.8, 0, k2); }
for (const x of [3.12, 11.88]) { const m = orgu([['k', '#a79f92', x, -.06, 0, .26, .15, 320]], false); sahne.add(m); zeminler.push(m); }
const siluet = new T.Mesh(new T.PlaneGeometry(230, 46), new T.MeshBasicMaterial({ transparent: true, fog: false, depthWrite: false, toneMapped: false, map: doku(1024, 205, g => {
  g.fillStyle = '#c9a988'; for (let i = 0; i < 60; i++) g.fillRect(i * 18, 205 - 26 - (i * 47 % 46), 19, 100); const kubbe = (x, r) => { g.beginPath(); g.arc(x, 150, r, Math.PI, TAU); g.fill(); g.fillRect(x - r, 149, r * 2, 60); g.fillRect(x - 1, 150 - r - 13, 2, 14); };
  g.fillStyle = '#b89578'; kubbe(560, 44); kubbe(510, 24); kubbe(610, 24); kubbe(585, 30); kubbe(535, 30); for (const x of [470, 492, 628, 650]) { g.fillRect(x - 2.5, 66, 5, 140); g.fillRect(x - 4.5, 98, 9, 3); g.beginPath(); g.moveTo(x - 3, 66); g.lineTo(x, 36); g.lineTo(x + 3, 66); g.fill(); }
}) })); siluet.renderOrder = -1; sahne.add(siluet);
const farMat = new T.SpriteMaterial({ map: doku(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fffbe8'); q.addColorStop(.25, '#ffe9b088'); q.addColorStop(1, '#ffd06000'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }), blending: T.AdditiveBlending, depthWrite: false, fog: false });

/* Göz: ekrana bakarken sokak odak dışı kalır. Sahne önce dokuya çizilir, sonra çevreye doğru bulanır. */
const hedef = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 });
const goz = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: hedef.texture }, b: { value: 0 }, o: { value: 1 }, k: { value: 0 }, m: { value: new T.Vector2(.5, .4) } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
varying vec2 v;uniform sampler2D t;uniform float b,o,k;uniform vec2 m;
void main(){vec2 q=(v-m)*vec2(o,1.);float r=b*(.0028+.0085*smoothstep(.1,.95,length(q)));vec3 c=texture2D(t,v).rgb;
if(b>.02){float n=1.;for(int i=1;i<20;i++){float f=float(i),a=f*2.39996,s=sqrt(f/20.)*r;c+=min(texture2D(t,v+vec2(cos(a)/o,sin(a))*s).rgb,vec3(6.));n+=1.;}c/=n;}
float l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(l),b*.16+k*.7);gl_FragColor=vec4(c*(1.-k*.55),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
const gozS = new T.Scene(), gozK = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); { const m = new T.Mesh(new T.PlaneGeometry(2, 2), goz); m.frustumCulled = false; gozS.add(m); }

/* ---------- durum ---------- */
let mod = 'giris', hazir = false, o, bas = 0, sarsinti = 0, yavas = 1;
let engeller = [], yayalar = [], arabalar = [], binalar = [], suslar = [], gecitler = [], oduller = [], figuran = [];
let sonrakiSira, sonrakiGecit, solBina, sagBina, sonrakiSus, arabaT, uzakT; const tus = { sol: 0, sag: 0 };
let rekor = depo.al('kaydir-rekor2') || 0;
const fmt = n => Math.floor(n).toLocaleString('tr-TR'), sil = l => { for (const e of l) { sahne.remove(e.m); if (e.p) e.p.dolu = false; } l.length = 0; };
const zor = () => clamp(o.d / 450, 0, 1);

function sifirla(oyun) {
  [engeller, yayalar, arabalar, binalar, suslar, gecitler, oduller].forEach(sil);
  o = { d: 0, x: 0, tx: 0, v: oyun ? 1 : 1.1, hiz: 2.6, puan: 0, keyif: 80, can: 3, carpan: 1, video: 0, yenmez: 0, neden: '', son: 0, uyari: 0, bitti: false, adim: 0, kil: 0, boy: GOZ, yat: 0, bak: 0 };
  bas = 0; document.body.classList.remove('bak'); sonrakiSira = oyun ? 13 : 7; sonrakiGecit = oyun ? 48 : 1e9; solBina = sagBina = -14; sonrakiSus = -4; arabaT = .5; uzakT = 0; uret(oyun);
}

/* ---------- dünya üretimi ---------- */
function koy(m, x, d, y = 0) { m.position.set(x, y, -d); sahne.add(m); return m; }
const DAR = { simit: .82, bariyer: .74, masa: .84, kasa: .86, cop: .9, cukur: .95 };
function engel(tip, s, d) { const k = ENGEL[tip], q = DAR[tip] || 1, x = SERIT[s] + (s < 4 ? rnd(-.12, .12) : 0), m = koy(k.m.clone(), x, d, s === 4 ? YOL_Y : 0); m.scale.set(q, 1, q); if (tip === 'motor' || tip === 'kasa') m.rotation.y = rnd(-.2, .2); engeller.push({ m, d, x, hx: k.hx * q, hz: k.hz * q, tip }); }
function yaya(s, d, tip, o2 = {}) {
  const kos = tip === 'kosu', sc = tip === 'scooter', tel = tip === 'telefon' || (!kos && !sc && Math.random() < .22), yon = o2.yon ?? (kos || sc || tel || Math.random() < .75 ? -1 : 1), p = insanAl(kos ? 11 : sc ? pick([5, 7, 9]) : -1, tel), x = SERIT[s] + rnd(-.18, .18);
  koy(p.m, x, d); p.m.rotation.y = yon < 0 ? 0 : Math.PI; const y = { m: p.m, p, d, x, tx: x, yon, v: o2.v ?? (kos ? 3.4 : sc ? 5 : rnd(1.05, 1.5)), hx: sc ? .3 : .25, hz: sc ? .5 : .22, sc, tel, fikir: rnd(1, 4) };
  if (sc) { y.sk = new T.Mesh(SCOOTER, MAT); y.sk.castShadow = true; y.sk.rotation.y = Math.PI; y.sk.position.y = -.17; p.m.add(y.sk); } yayalar.push(y);
}
const gecitte = (d, p = 0) => gecitler.some(g => Math.abs(d - g.d) < 5 + p);
const ENG = ['cop', 'koni', 'simit', 'masa', 'kasa', 'motor', 'cukur', 'bariyer'];
function sira(d, oyun) {
  if (!oyun) { yaya(pick([0, 3]), d, 'yaya', { yon: -1 }); return; }
  const z = zor(), r = Math.random(), s = [0, 1, 2, 3].sort(() => Math.random() - .5);
  if (gecitte(d, 3)) { yaya(s[0], d + 7); if (Math.random() < z) yaya(s[1], d + 8); return; }
  if (r < .24) { engel(pick(ENG), s[0], d); if (Math.random() < .6 + z * .4) engel(pick(ENG), s[1], d + rnd(-1, 1)); if (Math.random() < z * .8) yaya(s[2], d + 5); }
  else if (r < .5) { yaya(s[0], d); yaya(s[1], d + rnd(-1, 1.5)); if (Math.random() < .3 + z * .5) yaya(s[2], d + rnd(1, 3)); }
  else if (r < .62) { const a = pick([0, 1, 2]), v = rnd(.8, 1.05); yaya(a, d, 'yaya', { yon: 1, v }); yaya(a + 1, d + .1, 'yaya', { yon: 1, v }); } // yan yana yavaş yürüyenler
  else if (r < .74) { yaya(s[0], d + 3, 'telefon'); engel(pick(ENG), s[1], d); }
  else if (r < .82) { yaya(s[0], d + 16, 'scooter'); engel(pick(ENG), s[1], d); }
  else if (r < .9) { yaya(s[0], d + 10, 'kosu'); yaya(s[1], d); }
  else if (d > 60 && !gecitte(d, 12)) for (let i = 0; i < 4; i++) engel('bariyer', i, d); // kaldırım kapalı: yola in
  if (Math.random() < .13 && !gecitte(d + 3)) { const tip = o.can < 3 && Math.random() < .6 ? 'cam' : 'wifi', m = koy(new T.Mesh(ODUL[tip], MAT), SERIT[s[3]], d + 3, 1.2); m.scale.setScalar(.6); oduller.push({ m, d: d + 3, x: SERIT[s[3]], tip }); }
}
const zebraMat = new T.MeshStandardMaterial({ color: '#cfc9bc', roughness: .85, transparent: true, alphaTest: .3, map: doku(64, 512, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 512); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 190; i++) { g.globalAlpha = Math.random() * .8; g.fillRect(Math.random() * 64, Math.random() * 512, Math.random() * 7, Math.random() * 13); } }) });
function gecitKur(d) {
  const m = new T.Group(), p = (w, h, x, y, mat) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), mat); q.rotation.x = -Math.PI / 2; q.position.set(x, y, 0); q.receiveShadow = true; m.add(q); };
  p(60, 9.4, -26.75, .02, asfDuz); p(60, 9.4, 41.75, .02, asfDuz); for (let i = 0; i < 6; i++) p(.56, 8, -2.6 + i * 1.05, .032, zebraMat); const isik = [];
  for (const [x, z] of [[-2.9, -5.1], [2.85, -5.1]]) { const l = ISIK.clone(); l.position.set(x, 0, z); const a = new T.Mesh(G.y, kirMat), b = new T.Mesh(G.y, sonMat); a.scale.set(.23, .23, .1); b.scale.copy(a.scale); a.position.set(0, 3.15, .13); b.position.set(0, 2.82, .13); l.add(a, b); m.add(l); isik.push([a, b]); }
  sahne.add(m); m.position.z = -d; gecitler.push({ m, d, t: rnd(0, 16), isik, ut: [0, .8], gecti: false });
}
// Işık: yeşil 6 sn, yanıp sönen 3, kırmızı 6, arabalar dururken kırmızı 1
const faz = g => { const t = g.t % 16; return t < 6 ? 'Y' : t < 9 ? 'S' : t < 15 ? 'K' : 'B'; };
function arac(hat, yon, s, v, g) {
  const k = pick(ARABA), m = k.g.clone(); for (const q of [-.66, .66]) { const f = new T.Sprite(farMat); f.position.set(q, .72, -k.uz - .02); f.scale.setScalar(.7); m.add(f); }
  sahne.add(m); arabalar.push({ m, hat, yon, s, v, vm: v, uz: k.uz, g, x: 0, d: 0 });
}
function uret(oyun) {
  while (sonrakiGecit < o.d + 170) { gecitKur(sonrakiGecit); sonrakiGecit += rnd(55, 85); }
  for (const sag of [0, 1]) for (; ;) {
    const d = sag ? sagBina : solBina; if (d > o.d + UFUK) break; let k = pick(BINA); const w = k.userData.w, g = gecitler.find(q => d + w > q.d - 5.4 && d < q.d + 5.4);
    if (g) { if (sag) sagBina = g.d + 5.4; else solBina = g.d + 5.4; continue; }
    const m = k.clone(); koy(m, sag ? 16 : -3.35, d + w / 2); if (sag) m.rotation.y = Math.PI; binalar.push({ m, d: d + w }); if (sag) sagBina = d + w + .02; else solBina = d + w + .02;
  }
  while (sonrakiSus < o.d + UFUK) { if (!gecitte(sonrakiSus, 2)) suslar.push({ m: koy(LAMBA.clone(), 3.12, sonrakiSus), d: sonrakiSus }); if (!gecitte(sonrakiSus + 8, 2)) { const a = koy(AGAC.clone(), 12.9, sonrakiSus + 8); a.rotation.y = rnd(0, 6); suslar.push({ m: a, d: sonrakiSus + 8 }); } sonrakiSus += 17; }
  while (sonrakiSira < o.d + 60) { sira(sonrakiSira, oyun); sonrakiSira += oyun ? rnd(5.6, 7.8) - zor() * 1.9 : 9; }
}

/* ---------- arabalar ---------- */
function arabaAdim(dt) {
  if ((arabaT -= dt) < 0) { arabaT = rnd(2.4, 5) - zor() * 1.2; arac('ana', -1, -(o.d + 115), rnd(9, 11.5)); }
  if ((uzakT -= dt) < 0) { uzakT = rnd(2, 4.5); arac('uzak', 1, o.d - 26, rnd(10, 13)); }
  for (const g of gecitler) {
    g.t += dt; const f = faz(g), y = f === 'Y' || (f === 'S' && g.t * 5 % 2 < 1); for (const [a, b] of g.isik) { a.material = f === 'K' || f === 'B' ? kirMat : sonMat; b.material = y ? yesMat : sonMat; }
    if (g.d - o.d < 60 && g.d > o.d - 8) for (const i of [0, 1]) if ((g.ut[i] -= dt) < 0) { g.ut[i] = rnd(1.5, 2.7); const h = g.d + 'y' + i; if (arabalar.filter(a => a.hat === h && a.s < (i ? 4 : -4)).length < 2) arac(h, i ? -1 : 1, -44, rnd(8.5, 10.5), g); }
  }
  for (const a of arabalar) {
    let bos = 1e9; for (const b of arabalar) if (b !== a && b.hat === a.hat && b.s > a.s) bos = Math.min(bos, b.s - b.uz - a.uz - a.s - 1);
    if (a.g) { const cz = a.yon > 0 ? -4.4 : -12.6; if (faz(a.g) !== 'K' && a.s + a.uz <= cz + .4) bos = Math.min(bos, cz - a.s - a.uz); }
    else for (const g of gecitler) { const cz = (a.hat === 'ana' ? -(g.d + 6) : g.d - 6), u = cz - a.s - a.uz; if (faz(g) !== 'Y' && faz(g) !== 'S' && u > -.5) bos = Math.min(bos, u); }
    const gv = Math.sqrt(Math.max(0, bos) * 16); a.v += clamp(Math.min(a.vm, gv) - a.v, -22 * dt, 5 * dt); if (bos < .05) a.v = 0; a.s += a.v * dt;
    if (a.g) { a.x = a.s * a.yon; a.d = a.g.d + (a.yon > 0 ? -2.2 : 2.2); a.m.rotation.y = a.yon > 0 ? -Math.PI / 2 : Math.PI / 2; } else { a.x = a.hat === 'ana' ? 5.35 : 9.7; a.d = a.hat === 'ana' ? -a.s : a.s; a.m.rotation.y = a.hat === 'ana' ? Math.PI : 0; }
    a.m.position.set(a.x, a.x > 3 && a.x < 12 ? YOL_Y : .02, -a.d); a.sil = a.g ? a.s > 48 || a.g.d < o.d - 14 : a.d < o.d - 30 || a.d > o.d + 130;
  }
}

/* ---------- yayalar ---------- */
function yayaAdim(dt) {
  for (const y of yayalar) {
    if (y.dus) { y.dus += dt; y.x += clamp(y.tx - y.x, -1.6 * dt, 1.6 * dt); y.m.rotation.y += (Math.atan2(o.x - y.x, y.d - o.d) - y.m.rotation.y) * Math.min(1, dt * 5); y.m.rotation.z = Math.sin(Math.min(1, y.dus * 2.2) * Math.PI) * y.dy * .2; y.m.position.set(y.x, 0, -y.d); insanAdim(y.p, dt, 0); if (y.dus > 2.4) { y.dus = 0; y.m.rotation.set(0, y.yon < 0 ? 0 : Math.PI, 0); } continue; }
    let v = y.v; for (const g of gecitler) { const u = (g.d - y.yon * 5.2 - y.d) * y.yon; if (u >= 0 && u < .3 && faz(g) !== 'Y') v = 0; if (Math.abs(y.d - g.d) < 5 && faz(g) !== 'Y') v = Math.max(v, 2.4); }
    const kapali = x => engeller.some(e => { const u = (e.d - y.d) * y.yon; return u > -.6 && u < 3.4 && Math.abs(e.x - x) < e.hx + .33; });
    if (kapali(y.tx)) { const q = SERIT.filter(x => !kapali(x)).sort((a, b) => Math.abs(a - y.x) - Math.abs(b - y.x)); if (q.length) y.tx = q[0] + rnd(-.1, .1); } else if (y.tx > 3) y.tx = 2.1;
    const u = (o.d - y.d) * y.yon;
    if (mod === 'oyun' && u > 0 && u < 9) { if (y.tel) y.tx += clamp(o.x - y.tx, -.45 * dt, .45 * dt); else if (!y.sc && u < 2.6 && Math.abs(y.x - o.x) < .7) y.tx = clamp(y.tx + Math.sign(y.x - o.x || 1) * .4 * dt, -2.6, 2.7); } // telefonlular üstüne gelir, diğerleri biraz çekilir
    if (!y.sc && (y.fikir -= dt) < 0) { y.fikir = rnd(2.5, 6); if (Math.random() < .25 + zor() * .35 && mod === 'oyun') { const q = clamp(y.tx + pick([-1.4, 1.4]), -2.3, 2.4); if (!kapali(q)) y.tx = q; } }
    for (const b of yayalar) if (b !== y && Math.abs(b.d - y.d) < .8 && Math.abs(b.x - y.x) < .55) y.tx = clamp(y.tx + (y.x < b.x || (y.x === b.x && y.v < b.v) ? -1 : 1) * dt * .8, -2.6, 2.7);
    const vx = clamp((y.tx - y.x) * 3, -1.1, 1.1); y.x += vx * dt; y.d += y.yon * v * dt; const don = clamp(vx * .35, -.4, .4); y.m.rotation.y = y.yon < 0 ? don : Math.PI - don;
    y.m.position.set(y.x, y.x > 3.1 ? YOL_Y : y.sc ? .19 : 0, -y.d); insanAdim(y.p, dt, y.sc ? 0 : v);
  }
}
function figuranKur() { for (let i = 0; i < 6; i++) { const p = insanAl(-1, false), y = i % 2 ? 1 : -1; p.m.rotation.y = y < 0 ? 0 : Math.PI; sahne.add(p.m); figuran.push({ p, d: i * 11, y, v: rnd(1, 1.5), x: rnd(13.9, 15.2) }); } }
function figuranAdim(dt) { for (const f of figuran) { f.d += f.y * f.v * dt; if (f.d < o.d - 6) f.d = o.d + 60; if (f.d > o.d + 62) f.d = o.d - 5; f.p.m.position.set(f.x, 0, -f.d); insanAdim(f.p, dt, f.v); } }

/* ---------- arayüz ---------- */
function toast(s) { const t = $('toast'); t.textContent = s; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); }
const LAF = ['Önüne baksana!', 'Kaldır şu kafanı!', 'Yuh ama!', 'Telefon mu yol mu?', 'Pardon?!', 'Ayağıma bastın!']; let balon = null;
function konus(m) { $('balon').textContent = pick(LAF); balon = { m, t: 1.9 }; }
function flas() { const f = $('flas'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
const ELLER = document.querySelectorAll('#tel img'); let elT = [];
function parmak() { elT.forEach(clearTimeout); elT = [[1, 0], [2, 80], [3, 150], [0, 260]].map(([k, t]) => setTimeout(() => ELLER.forEach((e, i) => e.classList.toggle('on', i === k)), t)); }

/* ---------- olaylar ---------- */
function muzikAyar() { Ses.muzik(Akis.v.no); Ses.cal(mod === 'oyun' && !o.bitti && !Akis.sesli()); }
function kaydir() {
  if (mod !== 'oyun' || o.bitti || bas) return; const v = Akis.v; if (v.t < .12 && v.bek < .6) return;
  if (v.ad && v.t < 1.1) { o.puan += 100; o.keyif += 4; toast('Reklamı atladın +100'); } else if (!v.ad && v.t > 1.3) o.carpan = Math.min(5, o.carpan + .5);
  o.video++; Akis.kaydir(); Ses.kaydir(); parmak(); muzikAyar();
}
function kafa(b) { if (mod !== 'oyun' || o.bitti) b = false; if (b === !!bas) return; bas = b ? 1 : 0; $('tel').classList.toggle('asagi', !!b); document.body.classList.toggle('bak', !!b); Ses.boguk(b); Akis.kis(b); }
function carp(e, tur) {
  if (o.yenmez > 0) return; o.can--; o.yenmez = 1.6; o.carpan = 1; o.v = -1.6; sarsinti = .8; Ses.carp(); flas(); Akis.catlat(); navigator.vibrate?.(120); const yan = e.x > o.x ? 1 : -1; o.yat = -yan * .09;
  if (tur === 'yaya') { e.dus = .01; e.gec = 1; e.dy = -yan; e.tx = clamp(o.x + yan * 1.05, -2.7, 4); if (Math.abs(e.tx - o.x) < .8) e.tx = o.x - yan * 1.05; konus(e.m); }
  if (tur === 'engel') { e.dev = .01; e.gec = 1; e.yan = yan; }
  if (o.can <= 0) bitir('ekran'); else toast(o.can === 1 ? 'Ekran dağıldı, son şans!' : 'Ekran çatladı!');
}
const SON = { araba: ['Araba çarptı', 'Video güzeldi ama yola bakmak daha güzeldi. Kırmızıda başını kaldırıp bekle.'], ekran: ['Ekran paramparça', 'Üç çarpışma telefona fazla geldi. Mavi ekran camlarını toplarsan bir çatlak kapanır.'], keyif: ['Sıkıldın ve telefonu cebine koydun', 'Gökyüzü ne kadar güzelmiş. Teknik olarak kaybettin ama belki de kazandın.'] };
function bitir(n) {
  if (o.bitti) return; kafa(false); o.bitti = true; o.neden = n; o.son = 0; yavas = n === 'araba' ? .5 : 1; Ses.cal(false); Akis.dur(true); Ses.bitti(n === 'keyif'); $('tel').className = 'yok'; $('korna').classList.remove('on'); $('gecit').hidden = true;
  if (n === 'araba') { sarsinti = 1.4; Ses.carp(); flas(); navigator.vibrate?.(300); }
}
function sonEkran() {
  mod = 'son'; const [b, a] = SON[o.neden]; $('sbas').textContent = b; $('sacik').textContent = a; const yeni = o.puan > rekor && o.puan > 0; if (yeni) { rekor = Math.floor(o.puan); depo.yaz('kaydir-rekor2', rekor); }
  $('rekor').hidden = !yeni; $('s1').textContent = fmt(o.puan); $('s2').textContent = fmt(o.d) + ' m'; $('s3').textContent = fmt(o.video); $('s4').textContent = fmt(rekor); $('son').hidden = false; $('hud').hidden = true;
}
function basla() {
  if (!hazir) return; Ses.kur(); yavas = 1; mod = 'oyun'; sifirla(true); tus.sol = tus.sag = 0; document.body.classList.remove('giris'); $('tel').className = ''; Akis.sifirla(); Ses.boguk(false); muzikAyar(); $('giris').hidden = $('son').hidden = true; $('hud').hidden = false; document.activeElement?.blur();
  toast(dokunmatik ? 'Yukarı kaydır: sıradaki video' : 'Yukarı ok: sıradaki video');
}
function duraklat(b) { if (b && mod === 'oyun' && !o.bitti) { kafa(false); tus.sol = tus.sag = 0; mod = 'dur'; $('dur').hidden = false; Ses.cal(false); Akis.dur(true); } else if (!b && mod === 'dur') { mod = 'oyun'; $('dur').hidden = true; Akis.dur(false); muzikAyar(); document.activeElement?.blur(); } }

/* ---------- oyun adımı ---------- */
function oyunAdim(dt) {
  if (o.bitti) {
    o.son += dt; const t = o.son;
    if (o.neden === 'araba') { const k = Math.min(1, t / .75), e = k * k; o.x += (o.itme || .4) * dt * 3.2 * (1 - k); o.boy += (.22 - o.boy) * Math.min(1, dt * 7 * e + .01); o.yat = 1.25 * e * (o.itme || 1); o.bak = .5 * k; }
    else if (o.neden === 'ekran') o.bak += (-.55 - o.bak) * dt * 3; else { o.d += 1.1 * dt; o.bak += (.5 - o.bak) * dt * 1.8; }
    if (t > (o.neden === 'araba' ? 1.5 : 2.1)) sonEkran(); return;
  }
  const z = zor(); o.hiz = 2.6 + z * 1.5; const hv = bas ? 0 : o.hiz; o.v += clamp(hv - o.v, -9 * dt, 4.5 * dt); o.d += o.v * dt; o.yenmez -= dt; o.yat *= Math.exp(-dt * 4);
  o.tx = clamp(o.tx + (tus.sag - tus.sol) * 3.1 * dt, -2.8, 6); const ex = o.x; o.x += clamp((o.tx - o.x) * (1 - Math.exp(-11 * dt)), -4.2 * dt, 4.2 * dt); o.vx = (o.x - ex) / dt;
  const pf = Math.floor(o.adim); o.adim += Math.max(0, o.v) * dt / .74; if (Math.floor(o.adim) !== pf) Ses.adimSes();

  const v = Akis.v, ilgi = Akis.ilgi();
  if (bas) o.keyif -= (5 + z * 2) * dt; else if (v.ad) o.keyif -= 10 * dt; else if (!v.oyn) { } else if (v.t > .4) { o.puan += 45 * o.carpan * (v.viral ? 3 : 1) * ilgi * dt; o.keyif += (ilgi * 11 - 7 - z * 2.4) * dt; } else o.keyif -= 7 * dt;
  o.keyif = Math.min(100, o.keyif); if (o.keyif <= 0) return bitir('keyif');

  const PX = .23, PZ = .2;
  for (const e of engeller) { if (e.gec) continue; const dx = Math.abs(e.x - o.x), dd = e.d - o.d; if (Math.abs(dd) < e.hz + PZ && dx < e.hx + PX) carp(e, 'engel'); else if (dd < -.7) { e.gec = 1; kil(dx, e.hx); } }
  for (const y of yayalar) { if (y.dus || y.gec) continue; const dx = Math.abs(y.x - o.x), dd = y.d - o.d; if (Math.abs(dd) < y.hz + PZ + .1 && dx < y.hx + PX) carp(y, 'yaya'); else if (dd < -.5) { y.gec = 1; kil(dx, y.hx); } }
  if (o.bitti) return; let tehlike = false;
  for (const a of arabalar) {
    const hw = a.g ? a.uz : .93, hl = a.g ? .93 : a.uz, dx = Math.abs(a.x - o.x), dd = Math.abs(a.d - o.d);
    if (dx < hw + PX && dd < hl + PZ) { if (a.v > 1.5) { o.itme = a.g ? a.yon : 0; return bitir('araba'); } if (o.yenmez <= 0) carp(a, 'araba'); if (!a.g) o.tx = Math.min(o.tx, a.x - hw - PX - .05); else o.d = Math.min(o.d, a.d - hl - PZ); }
    else if (a.g && a.v > 3 && o.d > a.g.d - 4.6 && o.d < a.g.d + 3 && (o.x - a.x) * a.yon > 0 && dx < 17) tehlike = true; else if (a.hat === 'ana' && o.x > 3.9 && a.v > 3 && a.d > o.d && a.d - o.d < 30) tehlike = true;
  }
  if (tehlike && !o.uyari) Ses.korna(); if (tehlike !== !!o.uyari) $('korna').classList.toggle('on', tehlike); o.uyari = tehlike;
  for (const p of oduller) { p.m.rotation.y += dt * 2.6; p.m.position.y = 1.2 + Math.sin(performance.now() / 300) * .07; if (!p.al && Math.abs(p.d - o.d) < .5 && Math.abs(p.x - o.x) < .65) { p.al = 1; p.d = -99; Ses.odul(); if (p.tip === 'cam' && o.can < 3) { o.can++; Akis.onar(); toast('Yeni ekran camı!'); } else { o.keyif = Math.min(100, o.keyif + 30); o.puan += 200; toast('Bedava wifi +200'); } } }
  let yakin = null; for (const g of gecitler) { const u = g.d - 5 - o.d; if (u > 0 && u < 13) yakin = [g, u]; if (!g.gecti && o.d > g.d + 5) { g.gecti = true; o.puan += 300; toast('Karşıya geçtin +300'); } }
  const gc = $('gecit'); gc.hidden = !yakin; if (yakin) { const f = faz(yakin[0]), y = f === 'Y'; gc.className = y ? 'yesil' : ''; gc.lastElementChild.textContent = `Geçit ${Math.ceil(yakin[1])} m: ${y ? 'yeşil' : f === 'S' ? 'bitiyor' : 'kırmızı, bekle'}`; }
}
function kil(dx, hx) { if (o.yenmez <= 0 && !bas && dx < hx + .62) { o.puan += 50 * o.carpan; if (++o.kil % 3 === 1) toast('Kıl payı +' + fmt(50 * o.carpan)); } }

/* ---------- göz ---------- */
let W = 1, H = 1, dik, oran = Math.min(devicePixelRatio, 1.6), egim = -.2, bul = 0, kar = 0; const pv = new T.Vector3();
function boyut() { W = innerWidth; H = innerHeight; dik = H > W; cizer.setPixelRatio(oran); cizer.setSize(W, H, false); hedef.setSize(Math.round(W * oran), Math.round(H * oran)); kam.aspect = W / H; kam.fov = dik ? 80 : 62; kam.updateProjectionMatrix(); goz.uniforms.o.value = W / H; }
addEventListener('resize', boyut);
function kamera(dt) {
  const tel = (mod === 'oyun' || mod === 'dur' || (mod === 'giris' && !dik)) && !bas && !o.bitti, k = 1 - Math.exp(-dt * 7);
  egim += ((tel ? (dik ? -.27 : -.2) : mod === 'giris' ? -.03 : -.04) - egim) * k; bul += (((mod === 'oyun' || mod === 'dur') && tel ? 1 : 0) - bul) * k; kar += ((o.bitti && o.neden === 'araba' ? 1 : 0) - kar) * dt * 1.2;
  sarsinti = Math.max(0, sarsinti - dt * 1.7); const q = sakin ? 0 : 1, s = sarsinti * .07 * q, a = o.adim * Math.PI, bob = Math.min(1, Math.abs(o.v) / 2) * q * (o.bitti ? 0 : 1);
  kam.position.set(o.x + Math.sin(a) * .022 * bob + rnd(-s, s), o.boy + (o.x > 3.1 ? YOL_Y : 0) - Math.abs(Math.cos(a)) * .042 * bob + rnd(-s, s), -o.d);
  kam.rotation.set(egim + o.bak + Math.sin(a * 2) * .004 * bob + rnd(-s, s) * .4, -clamp((o.vx || 0) * .035, -.12, .12), -Math.sin(a) * .005 * bob - clamp((o.vx || 0) * .012, -.05, .05) + o.yat, 'YXZ');
  $('sal').style.transform = `translate(${(Math.sin(a + .6) * 5 * bob - (o.vx || 0) * 5).toFixed(2)}px,${(Math.abs(Math.cos(a + .5)) * 7 * bob + sarsinti * 40).toFixed(2)}px) rotate(${(Math.sin(a) * .35 * bob + (o.vx || 0) * .9).toFixed(3)}deg)`;
  goz.uniforms.b.value = bul; goz.uniforms.k.value = kar;
}

/* ---------- döngü ---------- */
function temizle(l, f) { for (let i = l.length; i--;) if (f(l[i])) { const e = l[i]; sahne.remove(e.m); if (e.sk) e.m.remove(e.sk); if (e.p) e.p.dolu = false; l.splice(i, 1); } }
function adim(dt) {
  if (mod === 'oyun') oyunAdim(dt); else if (mod === 'giris') { o.d += o.v * dt; o.adim += o.v * dt / .74; }
  if (mod === 'dur') return; arabaAdim(dt); yayaAdim(dt); figuranAdim(dt); uret(mod !== 'giris');
  for (const e of engeller) if (e.dev && e.dev < 1) { e.dev = Math.min(1, e.dev + dt * 3); if (e.tip !== 'cukur') { e.m.rotation.z = -e.yan * e.dev * 1.3; e.m.position.x = e.x + e.yan * e.dev * .9; e.m.position.z = -e.d - e.dev * .5; } }
  const g = o.d - 6; temizle(engeller, e => e.d < g); temizle(yayalar, e => e.d < o.d - 4 || e.d > o.d + 100); temizle(oduller, e => e.d < g); temizle(binalar, e => e.d < g - 6); temizle(suslar, e => e.d < g - 4); temizle(gecitler, e => e.d < g - 12); temizle(arabalar, e => e.sil);
  if (mod !== 'son') Akis.adim(dt, !bas && !o.bitti, o.carpan);
}
function yerlestir() { for (const m of zeminler) m.position.z = -Math.floor(o.d / 8) * 8 - 110; gunes.position.set(o.x * .3 + 13, 21, -o.d + 13); gunes.target.position.set(o.x * .3, 0, -o.d - 8); siluet.position.set(7, 14, -o.d - 230); gok.position.set(0, 0, -o.d); }
function hud(dt) {
  $('puan').textContent = fmt(o.puan); $('alt').textContent = `${fmt(o.d)} m`; $('keyif').className = o.keyif < 28 ? 'az' : ''; document.querySelector('#keyif i').style.transform = `scaleX(${clamp(o.keyif / 100, 0, 1)})`;
  const b = $('balon'); if (balon && (balon.t -= dt) > 0) { pv.setFromMatrixPosition(balon.m.matrixWorld); pv.y += 1.85; pv.project(kam); const bw = b.offsetWidth, on = pv.z < 1; b.style.opacity = 1; b.style.transform = `translate(${clamp((on ? (pv.x + 1) / 2 : .5) * W - bw / 2, 10, W - bw - 10)}px,${clamp((1 - pv.y) / 2 * H - 50, H * (dik ? .33 : .25), H * .42)}px)`; } else b.style.opacity = 0;
}
let once = performance.now(), ort = 16, say = 0;
function kare(n) {
  requestAnimationFrame(kare); const ham = n - once; let dt = Math.min(.1, ham / 1000); once = n; const gd = dt; dt *= o.bitti ? yavas : 1;
  for (let k = Math.ceil(dt / .034), i = 0; i < k; i++) adim(dt / k); yerlestir(); kamera(gd); if (mod === 'oyun') hud(dt); Ses.kare();
  if (ham < 200 && !document.hidden) { ort += (ham - ort) * .05; if (++say > 90 && ort > 24 && oran > .75) { oran = Math.max(.75, oran * .82); say = 0; boyut(); } } // cihaz yavaşsa çözünürlüğü düşür
  for (const b of binalar) b.m.visible = b.d - 12 < o.d + sahne.fog.far;
  cizer.setRenderTarget(hedef); cizer.render(sahne, kam); cizer.setRenderTarget(null); cizer.render(gozS, gozK);
}

/* ---------- kontroller ---------- */
$('kum').innerHTML = (dokunmatik ? [['Yukarı kaydır', 'sıradaki video'], ['Parmağını sağa, sola sürükle', 'yana kay'], ['Basılı tut', 'başını kaldır ve dur']] : [['Yukarı ok veya fare tekeri', 'sıradaki video'], ['Sol ve sağ oku basılı tut', 'yana kay'], ['Boşluğu basılı tut', 'başını kaldır ve dur']]).map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('');
const yazida = e => /^(TEXTAREA|INPUT)$/.test(e.target.tagName);
addEventListener('keydown', e => {
  if (yazida(e) || !$('vid').hidden) { if (e.code === 'Escape') $('vid').hidden = true; return; } const k = e.code; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(k) && !(k === 'Space' && e.target.tagName === 'BUTTON')) e.preventDefault(); if (e.repeat) return;
  if (k === 'ArrowLeft' || k === 'KeyA') tus.sol = 1; else if (k === 'ArrowRight' || k === 'KeyD') tus.sag = 1; else if (k === 'ArrowUp' || k === 'KeyW') kaydir(); else if (k === 'Space' || k === 'ArrowDown' || k === 'KeyS') kafa(true);
  else if (k === 'KeyP' || k === 'Escape') duraklat(mod === 'oyun'); else if (k === 'KeyM') sesDugme(); else if (k === 'Enter' && e.target.tagName !== 'BUTTON') { if (mod === 'giris' || mod === 'son') basla(); else if (mod === 'dur') duraklat(false); }
});
addEventListener('keyup', e => { const k = e.code; if (['Space', 'ArrowDown', 'KeyS'].includes(k)) kafa(false); if (k === 'ArrowLeft' || k === 'KeyA') tus.sol = 0; if (k === 'ArrowRight' || k === 'KeyD') tus.sag = 0; });
let tk = 0; addEventListener('wheel', e => { const n = performance.now(); if (Math.abs(e.deltaY) > 8 && n - tk > 320) { tk = n; kaydir(); } }, { passive: true });
let p0 = null, bt; // p0.y0: kaydırma başlangıcı, p0.tip: hareket türü
addEventListener('pointerdown', e => { if (mod !== 'oyun' || e.target.closest('button')) return; p0 = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId, tip: '' }; clearTimeout(bt); bt = setTimeout(() => { if (p0 && !p0.tip) kafa(true); }, 190); });
addEventListener('pointermove', e => {
  if (!p0 || e.pointerId !== p0.id) return; const dx = e.clientX - p0.x0, dy = e.clientY - p0.y0;
  if (!p0.tip && Math.hypot(dx, dy) > 12) { clearTimeout(bt); p0.tip = Math.abs(dx) > Math.abs(dy) ? 'yan' : 'dik'; }
  if (p0.tip === 'yan') { if (bas) kafa(false); o.tx = clamp(o.tx + (e.clientX - p0.x) / Math.min(W, 520) * 5.2, -2.8, 6); } else if (p0.tip === 'dik' && dy < -34) { kafa(false); kaydir(); p0.tip = 'bitti'; } else if (p0.tip === 'dik' && dy > 34) kafa(true); p0.x = e.clientX; p0.y = e.clientY;
});
const birak = () => { p0 = null; clearTimeout(bt); if (bas) kafa(false); }; addEventListener('pointerup', birak); addEventListener('pointercancel', birak); addEventListener('contextmenu', e => { if (!yazida(e)) e.preventDefault(); });
addEventListener('blur', () => setTimeout(() => { if (document.activeElement?.tagName !== 'IFRAME') duraklat(true); else { document.activeElement.blur(); focus(); } }, 0)); document.addEventListener('visibilitychange', () => document.hidden && duraklat(true));
function sesDugme() { const a = Ses.degis(); $('sesd').setAttribute('d', a ? 'M17 8.5a5 5 0 0 1 0 7' : 'M17 9.5l5 5M22 9.5l-5 5'); Akis.sessiz(!a); }
$('basla').onclick = $('tekrar').onclick = basla; $('devam').onclick = () => duraklat(false); $('bdur').onclick = () => duraklat(true); $('bses').onclick = () => { sesDugme(); $('bses').blur(); };

/* ---------- video kaynağı ---------- */
const AD = { viral: 'viral', yerel: 'NASA', dosya: 'senin', liste: 'listen', trend: 'trend' };
function kaynakYaz(m) { $('kad').textContent = AD[Akis.kaynak]; $('ag').hidden = Akis.gomuluYok; $('vdurum').textContent = m || (Akis.gomuluYok ? 'Bu sayfa TikTok ve YouTube oynatıcısına izin vermiyor. Kendi videolarını seçebilir veya NASA klipleriyle oynayabilirsin.' : `Şu an: ${AD[Akis.kaynak]} videolar`); }
Akis.dinle(t => { kaynakYaz(); if (t === 'acilmadi') toast('Viral videolar açılmadı, NASA kliplerine geçildi'); if (t !== 'gomuluYok' && mod === 'oyun') muzikAyar(); });
const sec = (k, l, m) => { Akis.kaynakSec(k, l); if (k !== 'dosya') depo.yaz('kaydir-kaynak', { k, l: k === 'liste' || k === 'trend' ? l.map(x => ({ tur: x.tur, id: x.id })) : null }); kaynakYaz(m); };
$('bvid').onclick = () => { kaynakYaz(); $('vid').hidden = false; }; $('vkap').onclick = () => { $('vid').hidden = true; };
$('vdos').onchange = e => { const l = Akis.dosyalar(e.target.files); if (l.length) sec('dosya', l, `${l.length} videon hazır.`); };
$('vvir').onclick = () => sec('viral'); $('vnas').onclick = () => sec('yerel');
$('vlis').onclick = () => { const l = Akis.coz($('vbag').value); if (l.length) { depo.yaz('kaydir-bag', $('vbag').value); sec('liste', l, `${l.length} video listende.`); } else $('vdurum').textContent = 'Uygun bağlantı bulamadım. Kısa bağlantıyı tarayıcıda açıp uzun adresi kopyala. Instagram bağlantıları burada oynamaz.'; };
$('vtre').onclick = async () => { const k = $('vkey').value.trim(); if (!k) return; $('vdurum').textContent = 'Trendler geliyor…'; try { const l = await Akis.trend(k); depo.yaz('kaydir-yt', k); sec('trend', l, `${l.length} trend video hazır.`); } catch (e) { $('vdurum').textContent = 'Trendler alınamadı: ' + e.message; } };

/* ---------- açılış ---------- */
$('vbag').value = depo.al('kaydir-bag') || ''; $('vkey').value = depo.al('kaydir-yt') || '';
{ const k = depo.al('kaydir-kaynak'); Akis.kaynakSec(k?.k && (k.l?.length || k.k === 'viral' || k.k === 'yerel') ? k.k : 'viral', k?.l, true); kaynakYaz(); }
modeller(p => { $('basla').textContent = `Sokak kuruluyor %${Math.round(p * 100)}`; }).then(async () => {
  { const d = ortam.image.data, F = T.DataUtils, k = [.62, .46, .3]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) d[i] = F.toHalfFloat(Math.min(60, F.fromHalfFloat(d[i]) * k[i % 4])); ortam.needsUpdate = true; } sahne.environment = ortam; // gökyüzünün mavisini akşam ışığına çek await document.fonts?.load('40px "Dela Gothic One"', 'Şğı').catch(() => { });
  binalariKur(); figuranKur(); boyut(); sifirla(false); hazir = true; $('basla').disabled = false; $('basla').textContent = 'Yürümeye başla'; if (!dik) $('tel').className = ''; requestAnimationFrame(kare);
}).catch(e => { console.error(e); $('basla').textContent = 'Sokak yüklenemedi, sayfayı yenile'; });
