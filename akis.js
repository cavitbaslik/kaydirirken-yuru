// Telefondaki akış. Dört kaynak: TikTok/YouTube resmî oynatıcıları, kullanıcının bağlantıları,
// kullanıcının seçtiği video dosyaları ve oyunla gelen NASA klipleri (kamu malı).
'use strict';
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const depo = { al(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };

const Akis = (() => {
  const yuva = document.getElementById('slaytlar'), cv = document.getElementById('ekran'), g = cv.getContext('2d'), W = 360, H = 706;
  const UZ = document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"') ? 'mp4' : 'webm';
  const YEREL = [['aurora', 'Kutup ışıklarının üstünden geçiyoruz'], ['su', 'Uzayda su böyle duruyor'], ['roket', 'Ay\'a giden roket kalkıyor'], ['yemek', 'Uzayda akşam yemeği'], ['patlama', 'Tankı bilerek patlattılar'], ['parasut', 'Dört paraşüt aynı anda'], ['kure', 'Su topunun içinden bakan astronot'], ['gece', 'Gece dünya böyle görünüyor'], ['jet', 'Sessiz süpersonik uçak piste çıktı'], ['gezgin', 'Mars aracının ikizi ilk sürüşünde'], ['motor', 'Roket motoru testi, sesi hayal et'], ['rampa', 'Rampada bekleyen roket']].map(([f, c]) => ({ tur: 'dosya', src: `varlik/v_${f}.${UZ}`, u: 'NASA', c }));
  const tt = i => ({ tur: 'tt', id: i }), yt = i => ({ tur: 'yt', id: i });
  const VIRAL = [...`6768504823336815877 6797767532389403910 7359963875984379178 7428241194594880811 7617490147587771661 7278334925391056160 7532465100771413270 7483143881148665110 7551741889947487506 7475728300388683026 7574327387899546900 7455986475872587026 7395482690968997127 7343714973455092997 7569794231011773751 7507654469291724054 7479064461186288918 7492918450013162795 7530617601974652173 7475058698721840430 7169955319123119366 7209698180290596102 7172183875538488582 6953999550747036933 7234244820003343658`.split(' ').map(tt), ...'jNQXAC9IVRw J---aiyznGQ 0Bmhjf0rKe8 z3U0udLH974 nGeKSiCQkPw OQSNhk5ICTI dQw4w9WgXcQ'.split(' ').map(yt)];
  const BILD = ['Annem: Neredesin?', 'Annem: Önüne bak', 'Kanka: Videoyu gördün mü', 'Şarj %12', 'Grup: 148 yeni mesaj', 'Kargo: Evde bulamadık'];

  let kaynak = 'viral', liste = VIRAL, torba = [], simdi, sonraki, catlak = [], bild = null, bt = 6, son = 0, gomuluYok = false, hataSay = 0, calan = 0, aktif = false, olay = () => { };

  /* ---- çizim yardımcıları ---- */
  const daire = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const kutu = (x, y, w, h, c, r = 0, k = g) => { k.fillStyle = c; k.beginPath(); k.roundRect(x, y, w, h, r); k.fill(); };
  const cizgi = (p, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const cok = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
  const yazi = (s, x, y, px, c, al = 'left', w = 700, k = g) => { k.font = `${w} ${px}px Rubik, system-ui, sans-serif`; k.textAlign = al; k.fillStyle = c; k.fillText(s, x, y); };
  function ikon(x, y, tip, renk) {
    g.save(); g.translate(x, y); g.fillStyle = renk; g.shadowColor = '#0008'; g.shadowBlur = 5;
    if (tip === 0) { g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-32, -6, -14, -26, 0, -9); g.bezierCurveTo(14, -26, 32, -6, 0, 14); g.fill(); }
    if (tip === 1) { g.beginPath(); g.ellipse(0, -2, 17, 14, 0, 0, TAU); g.fill(); cok([[-12, 4], [-14, 17], [0, 9]], renk); }
    if (tip === 2) cok([[-17, -4], [18, -16], [6, 16], [-1, 3]], renk); g.restore();
  }
  function reklam(c) { const k = c.getContext('2d'); k.fillStyle = '#f3ebe4'; k.fillRect(0, 0, W, H); kutu(0, 110, W, 84, '#c9241a', 0, k); yazi('SÜPER İNDİRİM', 180, 166, 38, '#fff', 'center', 900, k); for (const q of [-1, 1]) { k.save(); k.translate(180 + q * 56, 330); k.rotate(q * .14); k.fillStyle = '#1f4f9e'; k.beginPath(); k.ellipse(0, 0, 42, 98, 0, 0, TAU); k.fill(); k.fillStyle = '#3f78cf'; k.beginPath(); k.ellipse(0, 0, 33, 88, 0, 0, TAU); k.fill(); k.strokeStyle = '#e8b52c'; k.lineWidth = 14; k.beginPath(); k.moveTo(-36, 6); k.lineTo(0, -52); k.lineTo(36, 6); k.stroke(); k.restore(); } kutu(60, 480, 240, 72, '#e8b52c', 18, k); yazi('%90', 180, 534, 52, '#2a1633', 'center', 900, k); yazi('Sponsorlu: Son gün! Yine son gün!', 18, 612, 16, '#2a1633', 'left', 700, k); }

  /* ---- slaytlar ---- */
  const gonder = (v, type, value) => { const w = v.el?.contentWindow; if (!w) return; if (v.tur === 'tt') w.postMessage({ type, value, 'x-tiktok-player': true }, '*'); else { const f = { play: 'playVideo', pause: 'pauseVideo', mute: 'mute', unMute: 'unMute', ses: 'setVolume' }[type]; if (f) w.postMessage(JSON.stringify({ event: 'command', func: f, args: value == null ? [] : [value] }), '*'); } };
  function sec() {
    if (!torba.length) torba = liste.filter(x => !x.olu).map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    if (!torba.length) { kaynakSec('yerel', null, true); return sec(); }
    return torba.pop();
  }
  function hazirla(ilk) {
    const ad = !ilk && !(simdi && simdi.ad) && Math.random() < .13, x = ad ? { tur: 'ad' } : sec(), d = document.createElement('div'); d.className = 'slayt';
    const v = { ...x, x, ad, viral: !ad && !ilk && Math.random() < .17, t: 0, bek: 0, n: rnd(1, 900), no: Math.random() * 1e6 | 0, d, oyn: ad, basladi: false };
    if (x.tur === 'dosya') { const e = document.createElement('video'); Object.assign(e, { src: x.src, loop: true, playsInline: true, preload: 'auto', muted: !x.sesli || !Ses.acik }); e.setAttribute('playsinline', ''); e.onplaying = () => { v.oyn = true; }; e.onerror = () => { v.hata = true; }; v.el = e; d.append(e); }
    else if (ad) { const c = document.createElement('canvas'); c.width = W; c.height = H; reklam(c); d.append(c); }
    else {
      const e = document.createElement('iframe'); e.allow = 'autoplay; encrypted-media; fullscreen'; e.tabIndex = -1; e.title = 'Video'; e.referrerPolicy = 'strict-origin-when-cross-origin'; if (x.tur === 'yt') d.classList.add('yatay');
      e.src = x.tur === 'tt' ? `https://www.tiktok.com/player/v1/${x.id}?controls=0&progress_bar=0&play_button=0&volume_control=0&fullscreen_button=0&timestamp=0&loop=1&music_info=0&description=1&rel=0` : `https://www.youtube.com/embed/${x.id}?enablejsapi=1&controls=0&playsinline=1&rel=0&loop=1&playlist=${x.id}` + (location.origin.startsWith('http') ? '&origin=' + encodeURIComponent(location.origin) : '');
      e.onload = () => { if (x.tur === 'yt') e.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*'); if (v.basladi) gonder(v, 'play'); }; v.el = e; d.append(e);
    }
    yuva.append(d); return v;
  }
  function oynat(v) { v.basladi = true; if (v.tur === 'dosya') { v.el.play().catch(() => { v.el.muted = true; v.el.play().catch(() => { }); }); } else if (v.el) { gonder(v, 'play'); if (aktif && Ses.acik) gonder(v, 'unMute'); } }
  const durdur = v => { if (!v) return; if (v.tur === 'dosya') v.el.pause(); else if (v.el) gonder(v, 'pause'); };
  addEventListener('message', e => {
    const v = [simdi, sonraki].find(q => q?.el?.contentWindow && q.el.contentWindow === e.source); if (!v) return; let m = e.data; if (typeof m === 'string') { try { m = JSON.parse(m); } catch { return; } } if (!m) return;
    const s = m.type || m.event, a = m.value ?? m.info;
    if (s === 'onPlayerReady' || s === 'onReady') { v.hazir = true; if (v.basladi) oynat(v); }
    else if (s === 'onStateChange') { if (a === 1) { v.oyn = true; hataSay = 0; calan++; if (!v.basladi) durdur(v); } }
    else if (s === 'onPlayerError' || s === 'onError') v.hata = true;
  });
  // Sayfa gömülü oynatıcıya izin vermiyorsa (claude.ai gibi) hemen yerel videolara geç
  document.addEventListener('securitypolicyviolation', e => { if (/frame|child|default/.test(e.effectiveDirective || e.violatedDirective) && !gomuluYok) { gomuluYok = true; if (kaynak !== 'yerel' && kaynak !== 'dosya') kaynakSec('yerel', null, true); olay('gomuluYok'); } });

  function kur() { yuva.textContent = ''; torba = []; simdi = sonraki = null; simdi = hazirla(true); simdi.d.style.transform = 'none'; oynat(simdi); sonraki = hazirla(); }
  function kaynakSec(k, l, sessiz) { if (gomuluYok && k !== 'dosya') k = 'yerel'; kaynak = k; liste = k === 'yerel' ? YEREL : k === 'viral' ? VIRAL : l; for (const x of liste) x.olu = false; hataSay = 0; kur(); if (!sessiz) olay('kaynak'); }
  function ilerle() { const e = simdi; durdur(e); e.d.style.transform = 'translateY(-101%)'; setTimeout(() => e.d.remove(), 330); simdi = sonraki; void simdi.d.offsetWidth; simdi.d.style.transform = 'none'; oynat(simdi); sonraki = hazirla(); }

  function ciz(ilgi, carpan) {
    const v = simdi; g.clearRect(0, 0, W, H); const y0 = 300;
    if (v.tur === 'dosya') { const q = g.createLinearGradient(0, 520, 0, H); q.addColorStop(0, '#0000'); q.addColorStop(1, '#000a'); g.fillStyle = q; g.fillRect(0, 520, W, 186); ikon(326, y0, 0, v.t > 1.2 ? '#ff3b4e' : '#fff'); yazi(v.n.toFixed(0) + ' B', 326, y0 + 32, 14, '#fff', 'center'); ikon(326, y0 + 70, 1, '#fff'); yazi((v.n / 9 + 1).toFixed(0) + ' B', 326, y0 + 104, 14, '#fff', 'center'); ikon(326, y0 + 142, 2, '#fff'); yazi(v.u || 'Galerin', 18, 618, 19, '#fff', 'left', 900); if (v.c) yazi(v.c, 18, 643, 15.5, '#fff', 'left', 500); }
    if (!v.oyn && v.bek > .5) { const a = performance.now() / 180; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(180, 340, 22, a, a + 4.2); g.stroke(); }
    if (v.ad) { kutu(18, 562, 84, 28, '#2a1633', 8); yazi('Reklam', 60, 582, 16, '#fff', 'center'); }
    if (v.viral) { g.strokeStyle = '#ffc531'; g.lineWidth = 12; g.beginPath(); g.roundRect(5, 5, W - 10, H - 10, 34); g.stroke(); kutu(18, 560, 122, 32, '#ffc531', 9); yazi('Viral ×3', 79, 583, 19, '#2a1633', 'center', 900); }
    g.shadowColor = '#000a'; g.shadowBlur = 6; yazi(`×${carpan.toLocaleString('tr')}`, 26, 58, 25, '#ffc531', 'left', 900); g.shadowBlur = 0;
    kutu(22, 668, 316, 6, '#fff5', 3); kutu(22, 668, 316 * ilgi, 6, ilgi > .35 ? '#fff' : '#ff4326', 3);
    if (ilgi < .3 && v.oyn) { const b = Math.sin(performance.now() / 130) * 7; kutu(104, 236 + b, 152, 46, '#fff', 14); yazi('Kaydır', 172, 266 + b, 20, '#2a1633', 'center', 900); cok([[214, 268 + b], [224, 252 + b], [234, 268 + b]], '#ff4326'); }
    if (bild) { const e = Math.min(1, bild.t * 5, (3 - bild.t) * 5), y = -60 + e * 82; kutu(16, y, 328, 58, '#ffffffee', 18); kutu(28, y + 12, 34, 34, '#0c7c84', 10); yazi(bild.s, 74, y + 36, 17, '#2a1633'); }
    for (const c of catlak) { for (const p of c.p) { cizgi(p, '#000a', 3.2); cizgi(p, '#fffd', 1.3); } daire(c.x, c.y, 6, '#fffb'); }
  }
  return {
    cv, get v() { return simdi; }, get kaynak() { return kaynak; }, get gomuluYok() { return gomuluYok; }, dinle(f) { olay = f; }, kaynakSec, kur,
    sifirla() { catlak = []; bild = null; bt = 9; aktif = true; simdi.t = 0; oynat(simdi); },
    kaydir() { ilerle(); },
    dur(b) { b ? durdur(simdi) : oynat(simdi); },
    sessiz(b) { const v = simdi; if (v.tur === 'dosya') v.el.muted = b || !v.sesli; else if (v.el) gonder(v, b ? 'mute' : 'unMute'); },
    kis(b) { const v = simdi; if (v.tur === 'dosya') v.el.volume = b ? .25 : 1; else if (v.tur === 'yt') gonder(v, 'ses', b ? 25 : 100); },
    sesli() { return simdi.tur !== 'ad' && (simdi.tur !== 'dosya' || !!simdi.sesli); },
    catlat() {
      const x = rnd(50, 310), y = rnd(110, 540), p = [], n = 11;
      for (let i = 0; i < n; i++) { let a = i / n * TAU + rnd(-.2, .2), px = x, py = y; const s = [[x, y]], k = 5 + Math.random() * 5; for (let j = 0; j < k; j++) { a += rnd(-.35, .35); const l = rnd(18, 48); px += Math.cos(a) * l; py += Math.sin(a) * l; s.push([px, py]); } p.push(s); }
      for (const r of [22, 50, 84]) { const s = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = r * (i % n ? rnd(.75, 1.25) : 1); s.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } p.push(s); }
      catlak.push({ x, y, p });
    },
    onar() { catlak.pop(); },
    ilgi() { const v = simdi, uz = v.viral ? 5.2 : 3.3; return v.ad ? 0 : clamp((uz + 1.4 - v.t) / 1.4, 0, 1); },
    adim(dt, izliyor, carpan) {
      const v = simdi; if (v.oyn) { if (izliyor) v.t += dt; } else {
        v.bek += dt; if (v.el && v.tur !== 'dosya' && v.bek > 2 && !v.sus) { v.sus = true; gonder(v, 'mute'); gonder(v, 'play'); }
        if (v.hata || v.bek > 8) { v.x.olu = true; hataSay++; if (hataSay >= 4 && !calan && kaynak !== 'yerel') { kaynakSec('yerel', null, true); olay('acilmadi'); } else { ilerle(); olay('atla'); } }
      }
      if (bild) { bild.t += dt; if (bild.t > 3) bild = null; } else if ((bt -= dt) < 0) { bild = { s: pick(BILD), t: 0 }; bt = rnd(8, 16); }
      const n = performance.now(); if (n - son > 40) { son = n; ciz(v.ad ? 0 : this.ilgi(), carpan); }
    },
    // Bağlantı metninden TikTok / YouTube videolarını ayıkla
    coz(s) { const L = []; for (const p of s.split(/\s+/)) { let m; if (m = p.match(/tiktok\.com\/.*\/(?:video|v1)\/(\d{15,})/)) L.push(tt(m[1])); else if (m = p.match(/(?:shorts\/|[?&]v=|youtu\.be\/|embed\/)([\w-]{11})/)) L.push(yt(m[1])); } return L; },
    dosyalar(F) { return [...F].map(f => ({ tur: 'dosya', src: URL.createObjectURL(f), sesli: true, u: 'Galerin', c: '' })); },
    async trend(key) { const r = await fetch('https://www.googleapis.com/youtube/v3/videos?part=snippet,status&chart=mostPopular&regionCode=TR&maxResults=50&key=' + encodeURIComponent(key)), j = await r.json(); if (!r.ok) throw new Error(j.error?.message || r.status); return j.items.filter(i => i.status.embeddable).map(i => yt(i.id)); }
  };
})();
