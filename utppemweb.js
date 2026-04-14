/* ============================================================
   ARKHAN AL HAKIM LARABE — PORTFOLIO
   script.js — All Animations & Interactions
   ============================================================ */

/* ═══════════════════════════════════════
   1. CUSTOM CURSOR
═══════════════════════════════════════ */
(function initCursor() {
  const outer = document.getElementById('cur-outer');
  const inner = document.getElementById('cur-inner');
  if (!outer || !inner) return;

  let mouseX = 0, mouseY = 0;
  let outerX = 0, outerY = 0;

  // Track mouse position
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Inner dot follows instantly
    inner.style.left = mouseX + 'px';
    inner.style.top  = mouseY + 'px';

    // Spawn trail
    spawnTrail(mouseX, mouseY);
  });

  // Outer ring follows with smooth lag
  function animateOuter() {
    outerX += (mouseX - outerX) * 0.12;
    outerY += (mouseY - outerY) * 0.12;
    outer.style.left = outerX + 'px';
    outer.style.top  = outerY + 'px';
    requestAnimationFrame(animateOuter);
  }
  animateOuter();

  // Hover effect on interactive elements
  const hoverEls = document.querySelectorAll('a, button, input, textarea, .p-card, .sk-row, .glass-card');
  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    outer.style.opacity = '0';
    inner.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    outer.style.opacity = '1';
    inner.style.opacity = '1';
  });
})();


/* ═══════════════════════════════════════
   2. CURSOR TRAIL PARTICLES
═══════════════════════════════════════ */
let trailTimer = null;

function spawnTrail(x, y) {
  // Throttle: only spawn every 30ms
  if (trailTimer) return;
  trailTimer = setTimeout(() => { trailTimer = null; }, 30);

  const dot = document.createElement('div');
  dot.className = 'trail';
  dot.style.left = x + 'px';
  dot.style.top  = y + 'px';
  document.body.appendChild(dot);

  // Fade out and remove
  requestAnimationFrame(() => {
    setTimeout(() => { dot.style.opacity = '0'; }, 60);
    setTimeout(() => { dot.remove(); }, 600);
  });
}


/* ═══════════════════════════════════════
   3. BACKGROUND PARTICLES (Canvas)
═══════════════════════════════════════ */
(function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;
  let mouseX = W / 2;
  let mouseY = H / 2;

  window.addEventListener('resize', () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  const COLORS = [
    'rgba(167, 139, 250,',  // violet
    'rgba(34,  211, 238,',  // cyan
    'rgba(244, 63,  94, ',  // rose (rare)
  ];

  class Particle {
    constructor() { this.reset(); }

    reset() {
      this.x     = Math.random() * W;
      this.y     = Math.random() * H;
      this.size  = Math.random() * 1.5 + 0.3;
      this.vx    = (Math.random() - 0.5) * 0.35;
      this.vy    = (Math.random() - 0.5) * 0.35;
      this.alpha = Math.random() * 0.35 + 0.08;
      this.color = COLORS[Math.random() < 0.85 ? (Math.random() < 0.6 ? 0 : 1) : 2];
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      // Soft mouse attraction within 160px
      const dx   = mouseX - this.x;
      const dy   = mouseY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 160) {
        this.x += dx * 0.004;
        this.y += dy * 0.004;
      }

      // Wrap edges
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color + this.alpha + ')';
      ctx.fill();
    }
  }

  // Draw connection lines between nearby particles
  function drawConnections(pts) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x;
        const dy = pts[i].y - pts[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < 100) {
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = `rgba(124, 58, 237, ${0.07 * (1 - d / 100)})`;
          ctx.lineWidth   = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  const particles = Array.from({ length: 65 }, () => new Particle());

  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawConnections(particles);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }
  loop();
})();


/* ═══════════════════════════════════════
   4. SCROLL REVEAL (Intersection Observer)
═══════════════════════════════════════ */
(function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .tl-item');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // animate once
      }
    });
  }, { threshold: 0.15 });

  targets.forEach(el => observer.observe(el));

  // Trigger hero elements on load (already in view)
  setTimeout(() => {
    document.querySelectorAll('.hero .reveal, .hero .reveal-right, .hero .reveal-left').forEach(el => {
      el.classList.add('visible');
    });
  }, 100);
})();


/* ═══════════════════════════════════════
   5. SKILL BAR ANIMATION
═══════════════════════════════════════ */
(function initSkillBars() {
  const bars = document.querySelectorAll('.sk-bar[data-width]');
  if (!bars.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar   = entry.target;
        const width = bar.getAttribute('data-width');
        setTimeout(() => {
          bar.style.width = width + '%';
        }, 200);
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.5 });

  bars.forEach(bar => observer.observe(bar));
})();


/* ═══════════════════════════════════════
   6. HACKER TEXT EFFECT (for logo / headings)
═══════════════════════════════════════ */
(function initHackerText() {
  const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%';

  document.querySelectorAll('[data-hacker]').forEach(el => {
    const original = el.dataset.hacker;

    el.addEventListener('mouseenter', () => {
      let iteration = 0;
      clearInterval(el._hackerInterval);

      el._hackerInterval = setInterval(() => {
        el.textContent = original
          .split('')
          .map((char, i) => {
            if (char === ' ') return ' ';
            if (i < iteration) return original[i];
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join('');

        if (iteration >= original.length) {
          clearInterval(el._hackerInterval);
          el.textContent = original;
        }
        iteration += 1 / 3;
      }, 28);
    });
  });
})();


/* ═══════════════════════════════════════
   7. PAGE TRANSITION
═══════════════════════════════════════ */
(function initPageTransition() {
  const overlay = document.getElementById('page-overlay');
  if (!overlay) return;

  // Exit animation: slide in overlay, then navigate
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    // Only internal pages
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto')) return;

    link.addEventListener('click', (e) => {
      e.preventDefault();
      overlay.style.transition = 'transform 0.45s cubic-bezier(0.76, 0, 0.24, 1)';
      overlay.style.transformOrigin = 'left';
      overlay.style.transform = 'scaleX(1)';
      setTimeout(() => { window.location.href = href; }, 450);
    });
  });

  // Entry animation: overlay exits on page load
  window.addEventListener('load', () => {
    overlay.style.transformOrigin = 'right';
    overlay.style.transform = 'scaleX(1)';
    overlay.style.transition = 'none';

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay.style.transition = 'transform 0.6s cubic-bezier(0.76, 0, 0.24, 1)';
        overlay.style.transform  = 'scaleX(0)';
      });
    });
  });
})();


/* ═══════════════════════════════════════
   8. NAVBAR — active link highlight
═══════════════════════════════════════ */
(function highlightActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
})();


/* ═══════════════════════════════════════
   9. PARALLAX — hero bg text drift on mouse
═══════════════════════════════════════ */
(function initParallax() {
  const bgText = document.querySelector('[style*="bgDrift"]');
  if (!bgText) return;

  document.addEventListener('mousemove', (e) => {
    const xMove = (e.clientX / window.innerWidth - 0.5) * 24;
    bgText.style.transform = `translateX(${xMove}px)`;
  });
})();


/* ═══════════════════════════════════════
   10. COUNTER ANIMATION (stat numbers)
═══════════════════════════════════════ */
(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      let current  = 0;
      const step   = target / 60;
      const timer  = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        el.textContent = Math.round(current) + suffix;
      }, 20);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();