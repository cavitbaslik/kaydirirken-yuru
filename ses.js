// Tüm sesler WebAudio ile üretilir. Her videonun kendi müziği vardır; baş kalkınca müzik boğuklaşır.
'use strict';
const Ses = (() => {
  let ac, ana, muz, suz, gur, acik = true, adim = 0, sonraki = 0, parca = null, kapali = true;
  const DIZI = [0, 3, 5, 7, 10, 12, 15];
  function kur() {
    if (ac) { ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    ana = ac.createGain(); ana.gain.value = acik ? .7 : 0; ana.connect(ac.destination);
    suz = ac.createBiquadFilter(); suz.type = 'lowpass'; suz.frequency.value = 6000;
    muz = ac.createGain(); muz.gain.value = .5; muz.connect(suz); suz.connect(ana);
    const n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; gur = b;
    // sokak uğultusu
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 240; v.gain.value = .16; s.connect(f).connect(v).connect(ana); s.start();
  }
  function nota(f, t, u, tip, g, hedef = ana, f2) {
    if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + u);
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + u); o.connect(v).connect(hedef); o.start(t); o.stop(t + u + .02);
  }
  function hiss(t, u, fr, g, hedef = ana) {
    if (!ac) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = gur; f.type = 'bandpass'; f.frequency.value = fr; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + u); s.connect(f).connect(v).connect(hedef); s.start(t, Math.random() * .5); s.stop(t + u);
  }
  return {
    kur, get acik() { return acik; },
    degis() { acik = !acik; if (ac) ana.gain.value = acik ? .7 : 0; return acik; },
    muzik(no) { const r = n => ((no * 9301 + n * 49297) % 233280) / 233280; parca = { bpm: 92 + r(1) * 50, kok: 110 * Math.pow(2, Math.floor(r(2) * 9) / 12), m: Array.from({ length: 16 }, (_, i) => r(i + 5) < .5 ? DIZI[Math.floor(r(i + 40) * 7)] : -1), tip: ['square', 'triangle', 'sawtooth'][Math.floor(r(3) * 3)] }; adim = 0; if (ac) sonraki = ac.currentTime + .05; },
    // Videonun kendi sesi varsa üretilen müzik susar, sokak sesi kalır
    cal(v) { kapali = !v; if (ac && v) sonraki = ac.currentTime + .05; },
    boguk(b) { if (ac) suz.frequency.setTargetAtTime(b ? 420 : 6000, ac.currentTime, .06); },
    kare() {
      if (!ac || kapali || !parca) return; if (sonraki < ac.currentTime - .5) sonraki = ac.currentTime;
      while (sonraki < ac.currentTime + .12) {
        const i = adim % 16, t = sonraki, s = 60 / parca.bpm / 4;
        if (i % 4 === 0) nota(130, t, .16, 'sine', .7, muz, 42); if (i % 8 === 4) hiss(t, .12, 1900, .4, muz); if (i % 2) hiss(t, .03, 8000, .15, muz);
        if ([0, 3, 6, 10].includes(i)) nota(parca.kok / 2 * (i === 10 ? 1.2 : 1), t, .2, 'triangle', .5, muz);
        const n = parca.m[i]; if (n >= 0) nota(parca.kok * 2 * Math.pow(2, n / 12), t, .15, parca.tip, .11, muz);
        adim++; sonraki += s;
      }
    },
    kaydir() { if (ac) hiss(ac.currentTime, .14, 2600, .3); },
    adimSes() { if (ac) hiss(ac.currentTime, .05, 480, .22); },
    kayma() { if (ac) hiss(ac.currentTime, .09, 1000, .2); },
    carp() { if (!ac) return; const t = ac.currentTime; nota(190, t, .25, 'square', .35, ana, 55); hiss(t, .2, 900, .7); for (let i = 0; i < 6; i++) nota(rnd(2400, 5200), t + .04 + i * .025, .09, 'triangle', .13); },
    korna() { if (!ac) return; const t = ac.currentTime; for (const f of [392, 494]) for (const k of [0, .24]) nota(f, t + k, .2, 'sawtooth', .16); },
    odul() { if (!ac) return; const t = ac.currentTime;[660, 880, 1320].forEach((f, i) => nota(f, t + i * .07, .16, 'triangle', .3)); },
    bitti(iyi) { if (!ac) return; const t = ac.currentTime; (iyi ? [392, 494, 587, 784] : [392, 370, 349, 262]).forEach((f, i) => nota(f, t + .5 + i * .22, .4, 'triangle', .35)); }
  };
})();
