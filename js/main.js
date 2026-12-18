/* Alpha Burger & Makarna · sezon finali sitesi
   Kütüphane yok: tüm 3D/parallax efektleri tek bir requestAnimationFrame döngüsünde. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  let W = innerWidth, H = innerHeight;
  let scrollY = window.scrollY, smoothY = scrollY, lastY = scrollY, velocity = 0;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };

  /* ---------- Harf harf başlıklar ---------- */
  $$('.split').forEach(el => {
    const text = el.textContent;
    el.textContent = '';
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'char';
      s.style.setProperty('--i', i);
      s.textContent = ch === ' ' ? '\u00a0' : ch;
      el.appendChild(s);
    });
  });

  /* ---------- Loader ---------- */
  const loader = $('.loader');
  const finishLoad = () => {
    loader.classList.add('is-done');
    document.body.classList.remove('is-loading');
    setTimeout(() => $('.hero').classList.add('is-in'), 250);
    setTimeout(() => loader.remove(), 1200);
  };
  document.addEventListener('DOMContentLoaded', () => setTimeout(finishLoad, reduce ? 0 : 1900));
  setTimeout(() => document.body.contains(loader) && !loader.classList.contains('is-done') && finishLoad(), 5000);

  /* ---------- Görünür olunca açılanlar ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { threshold: 0.25 });
  $$('.reveal, .sec-title').forEach(el => io.observe(el));

  /* ---------- Fare ---------- */
  if (fine) addEventListener('pointermove', e => {
    mouse.x = e.clientX / W - 0.5;
    mouse.y = e.clientY / H - 0.5;
  });

  /* ---------- Mıknatıs butonlar ---------- */
  if (fine && !reduce) $$('.magnet').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)'; b.style.transform = ''; setTimeout(() => b.style.transition = '', 500); });
  });

  /* ---------- 3D tilt kartlar ---------- */
  if (fine && !reduce) $$('.tilt').forEach(card => {
    const inner = $('.tilt__inner', card), img = $('.tilt__img', card);
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      inner.style.transform = `rotateY(${(px - 0.5) * 16}deg) rotateX(${(0.5 - py) * 14}deg) scale(1.02)`;
      img.style.transform = `translate(${(0.5 - px) * 24}px, ${(0.5 - py) * 24}px) scale(1.04)`;
      inner.style.setProperty('--gx', px * 100 + '%');
      inner.style.setProperty('--gy', py * 100 + '%');
    });
    card.addEventListener('pointerleave', () => { inner.style.transform = ''; img.style.transform = ''; });
  });

  /* ---------- Bölümler ---------- */
  const nav = $('.nav');
  const bar = $('.progress i');
  const heroLayers = $$('.hero [data-depth]').map(el => ({ el, d: +el.dataset.depth }));
  const arch = $('.arch');
  const tapes = $$('[data-tape]').map(el => ({ el, dir: +el.dataset.tape, x: 0 }));

  const tunnel = $('[data-tunnel]');
  const world = $('[data-world]');
  const tItems = $$('.t-item', world).map(el => ({ el, z: +el.dataset.z, x: +el.dataset.x, y: +el.dataset.y }));
  const tNum = $('[data-tunnel-num]');
  const photoZs = tItems.filter(t => t.el.classList.contains('t-photo') || t.el.classList.contains('t-year')).map(t => t.z);
  const maxZ = Math.max(...tItems.map(t => t.z)) + 250;

  const ring = $('[data-ring]'), spin = $('[data-spin]');
  const ringImgs = $$('img', spin);

  const cardSec = $('[data-card]'), cardEl = $('[data-cardflip]');
  const stamps = $$('.stamps li');

  const foot = $('[data-foot]');

  function layoutRing() {
    const n = ringImgs.length;
    const w = spin.offsetWidth;
    const radius = Math.round((w / 2) / Math.tan(Math.PI / n) * 1.4);
    ringImgs.forEach((img, i) => { img.style.transform = `rotateY(${(360 / n) * i}deg) translateZ(${radius}px)`; });
    spin.dataset.r = radius;
  }

  // Bir bölümün kaydırma ilerlemesi: 0 = üstü ekranın üstünde, 1 = altı ekranın altında
  const prog = sec => {
    const r = sec.getBoundingClientRect();
    return clamp(-r.top / (r.height - H), 0, 1);
  };

  function frame() {
    scrollY = window.scrollY;
    // Büyük atlamalarda (menü linki, sekme dönüşü) yumuşatmayı bekletme
    smoothY = reduce || Math.abs(scrollY - smoothY) > H ? scrollY : lerp(smoothY, scrollY, 0.12);
    velocity = lerp(velocity, scrollY - lastY, 0.1);
    lastY = scrollY;
    mouse.sx = lerp(mouse.sx, mouse.x, 0.07);
    mouse.sy = lerp(mouse.sy, mouse.y, 0.07);

    const docH = document.documentElement.scrollHeight - H;
    bar.style.transform = `scaleX(${docH > 0 ? scrollY / docH : 0})`;
    nav.classList.toggle('is-solid', scrollY > 40);

    // HERO katmanları: derinliğe göre kaydırma + fare
    if (scrollY < H * 1.3) {
      heroLayers.forEach(({ el, d }) => {
        el.style.transform = `translate3d(${mouse.sx * d * -60}px, ${smoothY * d * 0.45 + mouse.sy * d * -40}px, 0)`;
      });
      if (arch) arch.style.transform = `rotateY(${-14 + mouse.sx * 18}deg) rotateX(${4 - mouse.sy * 12 + smoothY * 0.01}deg)`;
    }

    // Şeritler: kaydırma hızıyla akar
    tapes.forEach(t => {
      t.x -= (1.2 + Math.abs(velocity) * 0.6) * t.dir;
      const w = t.el.scrollWidth / 2;
      if (t.x < -w) t.x += w; if (t.x > 0) t.x -= w;
      t.el.style.transform = `translate3d(${t.x}px,0,0)`;
    });

    // TÜNEL: kamera Z ekseninde ileri uçar
    const tr = tunnel.getBoundingClientRect();
    if (tr.top < H && tr.bottom > 0) {
      const p = prog(tunnel);
      const cam = p * maxZ;
      world.style.transform = `translateZ(${cam}px) rotateX(${mouse.sy * -4}deg) rotateY(${mouse.sx * 6}deg)`;
      let active = 0;
      tItems.forEach(t => {
        const rel = cam - t.z; // 0 = ekran düzlemi, + = kameranın arkasında
        let o = 1;
        if (rel < -2600) o = 0;
        else if (rel < -1300) o = (rel + 2600) / 1300;
        if (rel > 120) o = clamp(1 - (rel - 120) / 500, 0, 1);
        t.el.style.opacity = o.toFixed(3);
        t.el.style.visibility = o <= 0 ? 'hidden' : 'visible';
        if (o > 0) {
          // Mobilde yazılar üste, fotoğraflar alta: üst üste binmesinler
          const m = W < 820, side = t.el.matches('.t-word--left,.t-word--right'), photo = t.el.matches('.t-photo');
          const x = t.x * W * (m ? (side ? 0.15 : 0.35) : 1);
          const y = t.y * H + (m ? (side ? -0.24 * H : photo ? 0.08 * H : 0) : 0);
          t.el.style.transform = `translate3d(${x}px, ${y}px, ${-t.z}px)`;
        }
      });
      photoZs.forEach((z, i) => { if (cam > z - 1200) active = i + 1; });
      tNum.textContent = String(clamp(active, 1, 6)).padStart(2, '0');
    }

    // HALKA: kaydırma ile döner
    const rr = ring.getBoundingClientRect();
    if (rr.top < H && rr.bottom > 0) {
      const p = prog(ring);
      const tilt = Math.sin(p * Math.PI) * 10;
      spin.style.transform = `translateZ(${-(+spin.dataset.r || 600) * 0.35}px) rotateX(${-6 + mouse.sy * 8 - tilt * 0.3}deg) rotateY(${p * -300 + mouse.sx * 20}deg)`;
    }

    // KART: döner, damgalar dolar
    const cr = cardSec.getBoundingClientRect();
    if (cr.top < H && cr.bottom > 0) {
      const p = prog(cardSec);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      cardEl.style.transform = `rotateY(${e * 180 + mouse.sx * 14}deg) rotateX(${12 - e * 12 + mouse.sy * -10}deg) rotateZ(${(1 - e) * -6}deg) translateY(${Math.sin(p * Math.PI) * -20}px)`;
      cardEl.style.setProperty('--shine', `${100 - p * 120}%`);
      const filled = Math.floor(clamp((p - 0.25) / 0.65, 0, 1) * stamps.length);
      stamps.forEach((s, i) => s.classList.toggle('on', i < filled));
    }

    // Footer büyük ALPHA
    const fr = foot.getBoundingClientRect();
    if (fr.top < H) foot.style.transform = `translate3d(${(fr.top / H) * -12}%, 0, 0)`;

    requestAnimationFrame(frame);
  }

  /* ---------- Susam karı (marka deseni: susam) ---------- */
  const sc = $('.sesame'), sx = sc.getContext('2d');
  let seeds = [], dpr = 1;
  function makeSeeds() {
    const n = reduce ? 0 : Math.round(clamp(W * H / 16000, 30, 110));
    seeds = Array.from({ length: n }, () => newSeed(true));
  }
  function newSeed(anyY) {
    const z = Math.random();               // 0 uzak, 1 yakın
    return {
      x: Math.random() * W, y: anyY ? Math.random() * H : -20,
      z, s: 2 + z * 5, vy: 0.25 + z * 1.1, vx: (Math.random() - 0.5) * 0.3,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.04, ph: Math.random() * 6.28
    };
  }
  function drawSeeds() {
    sx.clearRect(0, 0, W, H);
    const v = velocity;
    seeds.forEach(p => {
      p.ph += 0.01;
      p.y += p.vy - v * p.z * 0.35;
      p.x += p.vx + Math.sin(p.ph) * 0.3 * p.z - mouse.sx * p.z * 0.8;
      p.r += p.vr;
      if (p.y > H + 20) Object.assign(p, newSeed(false));
      if (p.y < -30) p.y = H + 10;
      if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      sx.save();
      sx.translate(p.x, p.y); sx.rotate(p.r);
      sx.globalAlpha = 0.25 + p.z * 0.55;
      sx.fillStyle = p.z > 0.85 ? '#F4B23E' : '#F4ECD8';
      sx.beginPath();
      sx.ellipse(0, 0, p.s * 0.45, p.s, 0, 0, Math.PI * 2);
      sx.fill();
      sx.restore();
    });
    requestAnimationFrame(drawSeeds);
  }

  /* ---------- Havai fişek ---------- */
  const fw = $('.fireworks'), fx = fw.getContext('2d');
  const finalSec = $('[data-final]');
  let sparks = [], rockets = [], fwOn = false, fwW = 0, fwH = 0, autoT = 0;
  const COLORS = ['#EF5B24', '#FF7A45', '#F4ECD8', '#F4B23E', '#2E8A63'];
  function sizeFw() {
    fwW = finalSec.offsetWidth; fwH = finalSec.offsetHeight;
    fw.width = fwW * dpr; fw.height = fwH * dpr; fx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function launch() {
    const ty = fwH * (0.12 + Math.random() * 0.3);
    rockets.push({ x: fwW * (0.1 + Math.random() * 0.8), y: fwH, ty, vy: -Math.sqrt(2 * 0.12 * (fwH - ty)) - 0.3, c: COLORS[(Math.random() * COLORS.length) | 0] });
  }
  function burst(x, y, c) {
    const n = 70 + (Math.random() * 40 | 0), alpha = Math.random() < 0.35;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, sp = 2.5 + Math.random() * 5.5;
      sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c: Math.random() < 0.2 ? '#F4ECD8' : c, d: 0.008 + Math.random() * 0.009 });
    }
    if (alpha) { // ortada küçük bir α parlaması
      sparks.push({ x, y, vx: 0, vy: 0, life: 1, c, d: 0.02, glyph: true });
    }
  }
  function drawFw() {
    if (fwOn) {
      fx.globalCompositeOperation = 'destination-out';
      fx.fillStyle = 'rgba(0,0,0,.16)';
      fx.fillRect(0, 0, fwW, fwH);
      fx.globalCompositeOperation = 'lighter';
      if (!reduce && (autoT -= 1) <= 0) { launch(); autoT = 40 + Math.random() * 60; }
      rockets = rockets.filter(r => {
        r.y += r.vy; r.vy += 0.12;
        fx.fillStyle = r.c; fx.beginPath(); fx.arc(r.x, r.y, 2.2, 0, 7); fx.fill();
        if (r.y <= r.ty || r.vy >= 0) { burst(r.x, r.y, r.c); return false; }
        return true;
      });
      sparks = sparks.filter(s => {
        s.vx *= 0.97; s.vy = s.vy * 0.97 + 0.05; s.x += s.vx; s.y += s.vy; s.life -= s.d;
        fx.globalAlpha = Math.max(s.life, 0);
        fx.fillStyle = s.c;
        if (s.glyph) { fx.font = `900 ${60 + (1 - s.life) * 60}px Unbounded, sans-serif`; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.fillText('α', s.x, s.y); }
        else { fx.beginPath(); fx.arc(s.x, s.y, 2.6 * s.life + 0.8, 0, 7); fx.fill(); }
        fx.globalAlpha = 1;
        return s.life > 0;
      });
    }
    requestAnimationFrame(drawFw);
  }
  new IntersectionObserver(es => es.forEach(e => { fwOn = e.isIntersecting; if (fwOn) { launch(); launch(); } }), { threshold: 0.2 }).observe(finalSec);
  finalSec.addEventListener('pointerdown', e => {
    const r = finalSec.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    rockets.push({ x, y: fwH, ty: y, vy: -Math.sqrt(2 * 0.12 * (fwH - y)) - 0.5, c: COLORS[(Math.random() * COLORS.length) | 0] });
  });

  /* ---------- 2027 geri sayımı (Türkiye saati) ---------- */
  const target = new Date('2027-01-01T00:00:00+03:00').getTime();
  const cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function tick() {
    let ms = target - Date.now();
    if (ms <= 0) {
      $('[data-final-eyebrow]').textContent = 'Yeni sezon açıldı';
      $('[data-countdown]').style.display = 'none';
      return;
    }
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4); ms -= m * 6e4;
    const s = Math.floor(ms / 1e3);
    cd.d.textContent = String(d).padStart(2, '0');
    cd.h.textContent = String(h).padStart(2, '0');
    cd.m.textContent = String(m).padStart(2, '0');
    cd.s.textContent = String(s).padStart(2, '0');
    setTimeout(tick, 1000 - (Date.now() % 1000));
  }
  tick();
  $('[data-year]').textContent = new Date().getFullYear();

  /* ---------- Boyutlar ---------- */
  function resize() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    sc.width = W * dpr; sc.height = H * dpr; sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeSeeds(); sizeFw(); layoutRing();
  }
  addEventListener('resize', resize);
  resize();

  requestAnimationFrame(frame);
  requestAnimationFrame(drawSeeds);
  requestAnimationFrame(drawFw);
})();
