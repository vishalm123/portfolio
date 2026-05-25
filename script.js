// ── HAMBURGER MENU ──
const hamburger = document.getElementById('hamburger');
const navDrawer = document.getElementById('nav-drawer');

function closeDrawer() {
  hamburger.classList.remove('open');
  navDrawer.classList.remove('open');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  navDrawer.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

// ── DOTTED SURFACE V2 — RIPPLE RING (21st.dev variation 2) ──
// Core kept: BufferGeometry, PointsMaterial, per-frame Y animation loop
// New: wave formula is radial distance from a drifting epicentre → concentric rings
(function() {
  const canvas = document.getElementById('dotted-canvas');
  const hero   = document.getElementById('hero');

  function heroW() { return hero.offsetWidth; }
  function heroH() { return hero.offsetHeight; }

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(heroW(), heroH());
  renderer.setClearColor(0x000000, 0);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, heroW() / heroH(), 1, 10000);
  camera.position.set(0, 700, 800);
  camera.lookAt(0, 0, 0);

  const SEP = 130, AX = 35, AY = 50;
  const positions = [], colors = [];

  for (let ix = 0; ix < AX; ix++) {
    for (let iy = 0; iy < AY; iy++) {
      positions.push(
        ix * SEP - (AX * SEP) / 2,
        0,
        iy * SEP - (AY * SEP) / 2
      );
      // teal-white dots matching the ripple ring variation
      colors.push(0.78, 1.0, 0.96);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color',    new THREE.Float32BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 5,
    vertexColors: true,
    transparent: true,
    opacity: 0.65,
    sizeAttenuation: true
  });

  scene.add(new THREE.Points(geometry, material));

  let t = 0;
  let rafId = null;
  let running = true;

  function animate() {
    if (!running) return;
    rafId = requestAnimationFrame(animate);

    camera.aspect = heroW() / heroH();
    camera.updateProjectionMatrix();

    // Epicentre drifts slowly across the field
    const ex = Math.sin(t * 0.12) * (AX * SEP / 3);
    const ez = Math.cos(t * 0.09) * (AY * SEP / 3);

    const pos = geometry.attributes.position;
    const arr = pos.array;
    let i = 0;

    for (let ix = 0; ix < AX; ix++) {
      for (let iy = 0; iy < AY; iy++) {
        const px = ix * SEP - (AX * SEP) / 2;
        const pz = iy * SEP - (AY * SEP) / 2;
        // Radial distance from epicentre → concentric ripple rings
        const dist = Math.sqrt((px - ex) ** 2 + (pz - ez) ** 2);
        arr[i * 3 + 1] = Math.sin(dist * 0.018 - t * 2.5) * 70;
        i++;
      }
    }

    pos.needsUpdate = true;
    renderer.setSize(heroW(), heroH());
    renderer.render(scene, camera);
    t += 0.04;
  }

  // Pause when hero scrolls out of view
  const heroObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        if (!running) { running = true; animate(); }
      } else {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
      }
    });
  }, { threshold: 0 });
  heroObs.observe(hero);

  animate();
})();

// ── PRELOADER B — TERMINAL BOOT ──
// Sequential boot log lines, SVG curved bottom, slides out left on complete
(function() {
  const BOOT = [
    { t: 'ok',   l: '[  OK  ]', m: 'Initializing runtime environment'    },
    { t: 'ok',   l: '[  OK  ]', m: 'Loading core system modules'          },
    { t: 'info', l: '[  --  ]', m: 'Mounting asset file systems'          },
    { t: 'ok',   l: '[  OK  ]', m: 'Starting network interfaces'          },
    { t: 'warn', l: '[  WN  ]', m: 'GPU: using software fallback renderer'},
    { t: 'ok',   l: '[  OK  ]', m: 'Portfolio assets compiled · 0 errors' },
    { t: 'ok',   l: '[  OK  ]', m: 'WebGL context initialised'            },
    { t: 'ok',   l: '[  OK  ]', m: 'Ready — launching interface'          },
  ];

  const preloader = document.getElementById('preloader');
  const linesEl   = document.getElementById('preloader-lines');
  const svgEl     = document.getElementById('preloader-svg');
  const pathEl    = document.getElementById('preloader-path');

  // Build SVG curve (21st.dev bulge pattern)
  function setPath(curved) {
    const w = window.innerWidth, h = window.innerHeight;
    const bulge = curved ? h + 300 : h;
    svgEl.style.height = (h + 300) + 'px';
    pathEl.setAttribute('d',
      `M0 0 L${w} 0 L${w} ${h} Q${w / 2} ${bulge} 0 ${h} L0 0`
    );
  }

  setPath(true);
  window.addEventListener('resize', () => setPath(true));

  // Build log lines (hidden)
  BOOT.forEach((b, i) => {
    const div = document.createElement('div');
    div.className = 'pl-boot-line';
    const cls = b.t === 'ok' ? 'pl-ok' : b.t === 'warn' ? 'pl-warn' : 'pl-info';
    const cur = i === BOOT.length - 1 ? '<span class="pl-cursor"></span>' : '';
    div.innerHTML = `<span class="${cls}">${b.l}</span><span class="pl-txt">${b.m}</span>${cur}`;
    linesEl.appendChild(div);
  });

  const lines = linesEl.querySelectorAll('.pl-boot-line');

  // Stagger lines in — same per-item timing idea as original
  let cumDelay = 280;
  const timers = [];

  lines.forEach((el, i) => {
    const delay = i === 0 ? 380 : 210 + Math.random() * 170;
    cumDelay += delay;
    timers.push(setTimeout(() => el.classList.add('show'), cumDelay));
  });

  // After last line: flatten SVG curve → slide panel left → unlock scroll
  timers.push(setTimeout(() => {
    pathEl.style.transition = 'd 0.65s cubic-bezier(0.76, 0, 0.24, 1)';
    setPath(false);
  }, cumDelay + 420));

  timers.push(setTimeout(() => {
    preloader.classList.add('exit');
    document.body.classList.remove('preloading');
    setTimeout(() => preloader.classList.add('hidden'), 850);
  }, cumDelay + 820));
})();

// ── SCROLL REVEALS ──
const revealObs = new IntersectionObserver(entries => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('in'), i * 60);
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

// ── PROFICIENCY BAR ANIMATION ──
const barObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('.prof-fill').forEach(b => b.classList.add('animate'));
      barObs.unobserve(e.target);
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.prof-grid').forEach(el => barObs.observe(el));

// ── NAV ACTIVE STATE ──
const sections = document.querySelectorAll('section[id]');
const navAs = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let cur = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 140) cur = s.id; });
  navAs.forEach(a => {
    a.style.color = a.getAttribute('href') === '#' + cur ? 'var(--accent)' : '';
  });
});

// ── FORM ──
function handleSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById('submit-btn');
  btn.textContent = 'Sending...';
  btn.disabled = true;
  setTimeout(() => {
    btn.style.display = 'none';
    document.getElementById('form-ok').style.display = 'block';
  }, 1100);
}
