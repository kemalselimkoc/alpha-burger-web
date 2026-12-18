/* Alpha Burger & Makarna · web sitesi
   Kütüphane yok: tüm 3D/parallax efektleri tek bir requestAnimationFrame döngüsünde. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* Kış modunda değişecek görseller: { 'normal görsel yolu': 'kış görseli yolu' }
     Kış görselleri gelince img/kis/ klasörüne koyup buraya eklemek yeterli. */
  const WINTER_IMAGES = {
    'img/hero-1.jpg': 'img/kis/noel-burger.jpg',
    'img/hero-2.jpg': 'img/kis/noel-cephe.jpg',
    'img/hero-3.jpg': 'img/kis/noel-cephe-2.jpg',
    'img/7953.jpg': 'img/kis/noel-burger.jpg',
    'img/7962.jpg': 'img/kis/noel-cephe.jpg',
  };

  let W = innerWidth, H = innerHeight;
  let scrollY = window.scrollY, smoothY = scrollY, lastY = scrollY, velocity = 0;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  let winter = false;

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
      img.style.transform = `translate(${(0.5 - px) * 30}px, ${(0.5 - py) * 24}px) scale(1.06) rotate(${(px - 0.5) * 6}deg)`;
      inner.style.setProperty('--gx', px * 100 + '%');
      inner.style.setProperty('--gy', py * 100 + '%');
    });
    card.addEventListener('pointerleave', () => { inner.style.transform = ''; img.style.transform = ''; });
  });

  /* ---------- Kış modunda kar örtüsü alacak yüzeyler ---------- */
  $$('.tilt, .countdown > div').forEach(el => {
    const cap = document.createElement('span');
    cap.className = 'snowcap';
    cap.setAttribute('aria-hidden', 'true');
    el.appendChild(cap);
  });

  /* ---------- HERO: 3D kemerde dönen kareler ---------- */
  const slidesWrap = $('[data-slides]');
  const slides = $$('.arch__slide', slidesWrap);
  const dotsWrap = $('.arch__dots', slidesWrap);
  const SLIDE_MS = 4500;
  let slideI = 0;
  slidesWrap.style.setProperty('--slide', SLIDE_MS + 'ms');
  slides.forEach(() => dotsWrap.appendChild(document.createElement('i')));
  const dots = $$('i', dotsWrap);
  function showSlide(i) {
    slideI = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-on', k === slideI));
    dots.forEach((d, k) => { d.classList.remove('on'); if (k === slideI) { void d.offsetWidth; d.classList.add('on'); } });
  }
  showSlide(0);
  if (!reduce && slides.length > 1) setInterval(() => showSlide(slideI + 1), SLIDE_MS);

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

  const cardSec = $('[data-card]'), cardEl = $('[data-cardflip]');
  const stamps = $$('.stamps li');

  const foot = $('[data-foot]');

  const flow = $('[data-flow]'), flowTrack = $('[data-flow-track]'), flowBar = $('[data-flow-bar]');
  const flowCards = $$('.flow__card', flowTrack);

  /* ---------- MUTFAK: ürün sahnesi ---------- */
  const show = $('[data-show]');
  const showItems = $$('.show__item', show);
  const showStage = $('[data-show-stage]');
  const showWord = $('[data-show-word]');
  const showInfo = $('.show__info', show);
  const showNo = $('[data-show-no]'), showTitle = $('[data-show-title]'), showLine = $('[data-show-line]');
  const thumbsWrap = $('[data-show-thumbs]');
  const N = showItems.length;
  let showActive = 0, spin = 0, spinV = 0, dragging = false, dragX = 0;
  showItems.forEach((it, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `${i + 1}. ürün: ${it.dataset.title}`);
    b.innerHTML = `<img src="${it.getAttribute('src')}" alt="" loading="lazy">`;
    b.addEventListener('click', () => {
      const top = show.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + (i / (N - 1)) * (show.offsetHeight - H), behavior: reduce ? 'auto' : 'smooth' });
    });
    thumbsWrap.appendChild(b);
  });
  const thumbs = $$('button', thumbsWrap);
  thumbs[0].classList.add('on');
  // Arka plandaki büyük yazı ekrana sığsın: uzun adlarda yazı küçülür
  function fitWord() {
    showWord.style.fontSize = '';
    const w = showWord.offsetWidth, max = W * 0.94;
    if (w > max) showWord.style.fontSize = parseFloat(getComputedStyle(showWord).fontSize) * max / w + 'px';
  }
  function setShowText(i) {
    const it = showItems[i];
    showWord.classList.add('is-out');
    showInfo.classList.add('is-out');
    setTimeout(() => {
      showWord.textContent = it.dataset.name;
      fitWord();
      showNo.textContent = String(i + 1).padStart(2, '0');
      showTitle.textContent = it.dataset.title;
      showLine.textContent = it.dataset.line;
      showWord.classList.remove('is-out');
      showInfo.classList.remove('is-out');
    }, 260);
    thumbs.forEach((b, k) => b.classList.toggle('on', k === i));
  }
  // Tabağı fareyle / parmakla çevirme
  showStage.addEventListener('pointerdown', e => { dragging = true; dragX = e.clientX; showStage.setPointerCapture(e.pointerId); });
  showStage.addEventListener('pointermove', e => { if (!dragging) return; spinV = (e.clientX - dragX) * 0.6; spin += spinV; dragX = e.clientX; });
  const endDrag = () => { dragging = false; };
  showStage.addEventListener('pointerup', endDrag);
  showStage.addEventListener('pointercancel', endDrag);

  // Bir bölümün kaydırma ilerlemesi: 0 = üstü ekranın üstünde, 1 = altı ekranın altında
  const prog = sec => {
    const r = sec.getBoundingClientRect();
    return clamp(-r.top / (r.height - H), 0, 1);
  };

  let t0 = performance.now();
  function frame(now) {
    const time = (now - t0) / 1000;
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

    // MUTFAK: ürünler sırayla sahneye çıkar, her biri bir süre durur
    const sr = show.getBoundingClientRect();
    if (sr.top < H && sr.bottom > 0) {
      const raw = prog(show) * (N - 1);
      const base = Math.min(Math.floor(raw), N - 2);
      const f = base + smooth(clamp((raw - base - 0.3) / 0.4, 0, 1));
      const sw = showStage.offsetWidth;
      if (!dragging) { spinV *= 0.94; spin += spinV; spin *= 0.97; }
      items: for (let i = 0; i < N; i++) {
        const it = showItems[i];
        const d = i - f, ad = Math.abs(d);
        const o = clamp(1 - ad * 1.25, 0, 1);
        it.style.opacity = o.toFixed(3);
        it.style.visibility = o <= 0 ? 'hidden' : 'visible';
        if (o <= 0) continue items;
        const bob = reduce ? 0 : Math.sin(time * 1.4 + i) * 6;
        const own = ad < 0.5 ? spin + mouse.sx * 26 : 0;
        it.style.transform =
          `translate3d(${d * sw * 0.95}px, ${bob + ad * 40}px, ${-ad * 420}px) ` +
          `rotateY(${d * -55 + own}deg) rotateX(${ad < 0.5 ? mouse.sy * -14 : 0}deg) rotateZ(${d * 10}deg) scale(${1 - ad * 0.2})`;
      }
      const act = clamp(Math.round(f), 0, N - 1);
      if (act !== showActive) { showActive = act; setShowText(act); }
      showWord.style.transform = `translate3d(${(act - f) * W * 0.3 + mouse.sx * -40}px, ${mouse.sy * -16}px, 0)`;
    }

    // GALERİ: kaydırdıkça şerit yana akar, kartlar ortaya göre 3D döner
    const flr = flow.getBoundingClientRect();
    if (flr.top < H && flr.bottom > 0) {
      const p = prog(flow);
      const span = flowTrack.scrollWidth - W;
      flowTrack.style.transform = `translate3d(${-p * span}px, 0, 0)`;
      flowBar.style.transform = `scaleX(${p})`;
      flowCards.forEach(c => {
        const cx = c.offsetLeft + c.offsetWidth / 2 - p * span;
        const dx = clamp((cx - W / 2) / (W / 2), -1.5, 1.5);
        c.style.transform = `rotateY(${dx * -32 + mouse.sx * 8}deg) translateZ(${-Math.abs(dx) * 160}px) translateY(${Math.abs(dx) * 18}px)`;
        c.style.opacity = (1 - Math.min(Math.abs(dx), 1.2) * 0.45).toFixed(3);
      });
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

  /* ---------- Kar ---------- */
  // Yumuşak kenarlı kar tanesi ve altı kollu kristal, bir kez çizilip tekrar kullanılır
  const sc = $('.snow'), sx = sc.getContext('2d');
  let flakes = [], dpr = 1, wind = 0, lastSnow = performance.now();
  const softSprite = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,.85)');
    gr.addColorStop(0.7, 'rgba(240,247,255,.25)');
    gr.addColorStop(1, 'rgba(240,247,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return c;
  })();
  const crystalSprite = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    g.translate(32, 32); g.strokeStyle = '#fff'; g.lineCap = 'round';
    g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 4;
    for (let k = 0; k < 6; k++) {
      g.rotate(Math.PI / 3);
      g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -26); g.stroke();
      g.lineWidth = 1.6;
      [[-10, 6], [-18, 5]].forEach(([y, l]) => { g.beginPath(); g.moveTo(0, y); g.lineTo(-l, y - l); g.moveTo(0, y); g.lineTo(l, y - l); g.stroke(); });
    }
    g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fillStyle = '#fff'; g.fill();
    return c;
  })();
  const snowTarget = () => {
    if (reduce) return 0;
    const base = clamp(W * H / 9000, 50, 200);
    return Math.round(winter ? clamp(base * 2.6, 140, 480) : base);
  };
  function newFlake(anyY) {
    const z = Math.pow(Math.random(), 1.6);   // çoğu uzakta, azı yakında
    const bokeh = z > 0.93 && Math.random() < 0.5;
    const crystal = winter && !bokeh && z > 0.55 && Math.random() < 0.22;
    return {
      x: Math.random() * (W + 200) - 100, y: anyY ? Math.random() * H : -30 - Math.random() * 60,
      z, bokeh, crystal,
      r: bokeh ? 9 + Math.random() * 10 : crystal ? 5 + z * 7 : 0.8 + z * z * 4.2,
      vy: 18 + z * 70 + Math.random() * 12,                 // px/sn
      sw: 0.6 + Math.random() * 1.4, swA: 8 + z * 26,        // salınım
      ph: Math.random() * 6.28,
      a: bokeh ? 0.16 + Math.random() * 0.12 : 0.35 + z * 0.6,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 1.2
    };
  }
  function makeFlakes() {
    const n = snowTarget();
    while (flakes.length < n) flakes.push(newFlake(true));
    flakes.length = n;
  }
  function drawSnow(now) {
    const dt = Math.min((now - lastSnow) / 1000, 0.05); lastSnow = now;
    const t = now / 1000;
    // Rüzgâr: yavaş dalga + ara sıra esinti
    const gust = Math.max(0, Math.sin(t * 0.23) * Math.sin(t * 0.71 + 1)) * 60;
    wind = lerp(wind, Math.sin(t * 0.17) * 22 + gust - mouse.sx * 50, 0.02);
    sx.clearRect(0, 0, W, H);
    const v = velocity;
    for (const p of flakes) {
      p.ph += p.sw * dt;
      p.y += (p.vy - v * p.z * 18) * dt;
      p.x += (wind * (0.3 + p.z) + Math.cos(p.ph) * p.swA) * dt;
      p.rot += p.vr * dt;
      if (p.y > H + 30) Object.assign(p, newFlake(false));
      if (p.y < -80) p.y = H + 20;
      if (p.x < -110) p.x = W + 100; else if (p.x > W + 110) p.x = -100;
      sx.globalAlpha = p.a;
      const s = p.r * 2;
      if (p.crystal) {
        sx.save(); sx.translate(p.x, p.y); sx.rotate(p.rot);
        sx.drawImage(crystalSprite, -s, -s, s * 2, s * 2);
        sx.restore();
      } else {
        sx.drawImage(softSprite, p.x - s, p.y - s, s * 2, s * 2);
      }
    }
    sx.globalAlpha = 1;
    requestAnimationFrame(drawSnow);
  }

  /* ---------- Havai fişek ---------- */
  const fw = $('.fireworks'), fx = fw.getContext('2d');
  const finalSec = $('[data-final]');
  let sparks = [], rockets = [], fwOn = false, fwW = 0, fwH = 0, autoT = 0;
  const PALETTES = {
    normal: ['#EF5B24', '#FF7A45', '#F4ECD8', '#F4B23E', '#2E8A63'],
    winter: ['#E23B45', '#F6FAFF', '#9CC8FF', '#F2C94C', '#5B8FD0']
  };
  const pick = () => { const c = PALETTES[winter ? 'winter' : 'normal']; return c[(Math.random() * c.length) | 0]; };
  function sizeFw() {
    fwW = finalSec.offsetWidth; fwH = finalSec.offsetHeight;
    fw.width = fwW * dpr; fw.height = fwH * dpr; fx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function launch() {
    const ty = fwH * (0.12 + Math.random() * 0.3);
    rockets.push({ x: fwW * (0.1 + Math.random() * 0.8), y: fwH, ty, vy: -Math.sqrt(2 * 0.12 * (fwH - ty)) - 0.3, c: pick() });
  }
  function burst(x, y, c) {
    const n = 70 + (Math.random() * 40 | 0), alpha = Math.random() < 0.35;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, sp = 2.5 + Math.random() * 5.5;
      sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c: Math.random() < 0.2 ? '#F4ECD8' : c, d: 0.008 + Math.random() * 0.009 });
    }
    if (alpha) sparks.push({ x, y, vx: 0, vy: 0, life: 1, c, d: 0.02, glyph: winter ? '❄' : 'α' });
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
        if (s.glyph) { fx.font = `900 ${60 + (1 - s.life) * 60}px Unbounded, sans-serif`; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.fillText(s.glyph, s.x, s.y); }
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
    rockets.push({ x, y: fwH, ty: y, vy: -Math.sqrt(2 * 0.12 * (fwH - y)) - 0.5, c: pick() });
  });

  /* ---------- Zil sesi (Web Audio ile sentezlenir, dosya yok) ---------- */
  let ac = null, master = null;
  function audio() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0.55;
      const comp = ac.createDynamicsCompressor();
      master.connect(comp); comp.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  // Çan: uyumsuz kısmi tonlar, hızlı vuruş, uzun sönüm
  function bell(t, f, dur = 1.6, vol = 0.22) {
    [[1, 1], [2.01, 0.5], [3.0, 0.28], [4.2, 0.18], [5.43, 0.1]].forEach(([m, a]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * a, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur / (1 + m * 0.35));
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
    });
  }
  // Kızak zili: metal çıngırak öbeği (çın çın)
  let noiseBuf = null;
  function jingle(t, vol = 0.5) {
    if (!noiseBuf) {
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const n = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain();
    n.buffer = noiseBuf; hp.type = 'highpass'; hp.frequency.value = 7000;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * 0.35, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    n.connect(hp); hp.connect(g); g.connect(master); n.start(t); n.stop(t + 0.3);
    for (let k = 0; k < 7; k++) {
      const o = ac.createOscillator(), og = ac.createGain(), dt = Math.random() * 0.05;
      o.type = 'triangle'; o.frequency.value = 3800 + Math.random() * 4200;
      og.gain.setValueAtTime(0, t + dt); og.gain.linearRampToValueAtTime(vol * 0.05, t + dt + 0.003);
      og.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.12 + Math.random() * 0.15);
      o.connect(og); og.connect(master); o.start(t + dt); o.stop(t + dt + 0.35);
    }
  }
  function playJingle() {
    if (!audio()) return;
    const t = ac.currentTime + 0.05, q = 0.36;
    master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(0.55, t);
    // Kızak zilleri her vuruşta, araya küçük sallamalar
    for (let i = 0; i < 16; i++) { jingle(t + i * q, 0.55); jingle(t + i * q + q / 2, 0.28); }
    // "Jingle Bells" nakaratı (kamu malı ezgi): Mi Mi Mi, Mi Mi Mi, Mi Sol Do Re Mi
    const E = 659.25, G = 783.99, C = 523.25, D = 587.33;
    const mel = [[E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [D, 0.5], [E, 4]];
    let at = t;
    mel.forEach(([f, len]) => { bell(at, f, len === 4 ? 2.6 : 1.4, 0.2); at += len * q; });
  }
  function stopSound() {
    if (!ac) return;
    const t = ac.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(0.0001, t + 0.4);
  }

  /* ---------- Kış modu ---------- */
  const toggleBtn = $('[data-winter-toggle]');
  const stateTxt = $('[data-winter-state]');
  const wTexts = $$('[data-w]');
  wTexts.forEach(el => { el.dataset.o = el.innerHTML; });
  const allImgs = $$('img');
  allImgs.forEach(img => { img.dataset.src0 = img.getAttribute('src'); });
  function applyWinter(on) {
    winter = on;
    document.body.classList.toggle('is-winter', on);
    toggleBtn.setAttribute('aria-pressed', on);
    toggleBtn.setAttribute('aria-label', on ? 'Kış modunu kapat' : 'Kış modunu aç');
    stateTxt.textContent = on ? 'Açık' : 'Kapalı';
    wTexts.forEach(el => { el.innerHTML = on ? el.dataset.w : el.dataset.o; });
    allImgs.forEach(img => {
      const w = WINTER_IMAGES[img.dataset.src0];
      if (w) img.setAttribute('src', on ? w : img.dataset.src0);
    });
    showSlide(0); // kış modunda ilk kare Noel Babalı burger
    document.querySelector('meta[name="theme-color"]').setAttribute('content', on ? '#0A1A31' : '#0B2C20');
    // Kış modunda kar yoğunlaşır, kristaller düşer
    flakes = flakes.map(() => newFlake(true));
    makeFlakes();
    try { localStorage.setItem('alphaWinter', on ? '1' : '0'); } catch (e) {}
  }
  toggleBtn.addEventListener('click', () => {
    const on = !winter;
    if (on) playJingle(); else stopSound();
    const r = toggleBtn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (document.startViewTransition && !reduce) {
      const vt = document.startViewTransition(() => applyWinter(on));
      vt.ready.then(() => {
        const rad = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
          { duration: 1100, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    } else {
      document.body.classList.add('is-swapping');
      setTimeout(() => { applyWinter(on); document.body.classList.remove('is-swapping'); }, 300);
    }
  });

  /* ---------- 2027 geri sayımı (Türkiye saati) ---------- */
  const target = new Date('2027-01-01T00:00:00+03:00').getTime();
  const cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function tick() {
    let ms = target - Date.now();
    if (ms <= 0) {
      $('[data-final-eyebrow]').textContent = 'Yeni yıl açıldı';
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
    makeFlakes(); sizeFw(); fitWord();
  }
  addEventListener('resize', resize);
  resize();

  // Önceki ziyarette kış modu açık kaldıysa sessizce aç
  try { if (localStorage.getItem('alphaWinter') === '1') applyWinter(true); } catch (e) {}

  requestAnimationFrame(frame);
  requestAnimationFrame(drawSnow);
  requestAnimationFrame(drawFw);
})();
