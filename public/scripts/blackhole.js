// Black Hole Canvas — Gargantua-inspired with orbiting topic stars
// Supports Stars ↔ Cards view toggle with animated transition
import {
  calculateOrbitRadius,
  createLatestTransitionScheduler,
} from './someday-state.js';

(function () {
  const canvas = document.getElementById('space');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const tooltip = document.getElementById('tooltip');
  const ttTitle = document.getElementById('ttTitle');
  const ttDesc = document.getElementById('ttDesc');
  const ttTag = document.getElementById('ttTag');
  const dotsLayer = document.getElementById('dotsLayer');
  const cardsLayer = document.getElementById('cardsLayer');
  const cardsGrid = document.getElementById('cardsGrid');
  const pageLabel = document.getElementById('pageLabel');

  let W, H, cx, cy;
  let bhRadius = 52;
  let diskInner = 60;
  let diskOuter = 180;
  let currentView = 'stars'; // 'stars' | 'cards'
  let drawStars = true; // whether to render topic stars on canvas

  function resizeCanvas() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    cx = W / 2;
    cy = H / 2;
    bhRadius = Math.max(38, Math.min(58, Math.min(W, H) * 0.065));
    diskInner = bhRadius + 8;
    diskOuter = Math.max(130, Math.min(190, Math.min(W, H) * 0.22));
  }
  resizeCanvas();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const transitionMs = () => reducedMotion.matches ? 0 : 1300;
  const transitions = createLatestTransitionScheduler();

  function syncMotionPreference() {
    document.getElementById('spacePage')?.classList.toggle('reduced-motion', reducedMotion.matches);
  }

  syncMotionPreference();
  reducedMotion.addEventListener('change', syncMotionPreference);

  // Load topics
  const topics = window.__TOPICS__ && window.__TOPICS__.length > 0
    ? window.__TOPICS__
    : [{ title: 'Add topics', description: 'Create .md files in src/content/want-to-learn/', tag: 'setup' }];

  const t0 = Date.now();

  // Create orbiting stars
  const stars = topics.map((topic, i) => {
    const angle = (Math.PI * 2 * i / topics.length) + Math.random() * 0.5;
    const speed = (0.0003 + Math.random() * 0.0006) * (Math.random() > 0.5 ? 1 : -1);
    const eccentricity = 0.7 + Math.random() * 0.5;
    const size = 2.5 + Math.random() * 2;
    return {
      ...topic,
      orbitFactor: Math.random(),
      orbitRadius: 0,
      angle,
      speed,
      eccentricity,
      size,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.02 + Math.random() * 0.03,
      x: 0, y: 0,
    };
  });

  function positionStar(star) {
    star.x = cx + Math.cos(star.angle) * star.orbitRadius;
    star.y = cy + Math.sin(star.angle) * star.orbitRadius * star.eccentricity;
  }

  function recalculateStarOrbits() {
    stars.forEach((star) => {
      star.orbitRadius = calculateOrbitRadius({
        width: W,
        height: H,
        diskOuter,
        eccentricity: star.eccentricity,
        size: star.size,
        orbitFactor: star.orbitFactor,
      });
      positionStar(star);
    });
  }

  recalculateStarOrbits();
  window.addEventListener('resize', () => {
    resizeCanvas();
    recalculateStarOrbits();
    hoveredStar = null;
    tooltip.classList.remove('visible');
  });

  // Background stars
  const bgStars = Array.from({ length: 200 }, () => ({
    x: Math.random() * 4000 - 500,
    y: Math.random() * 3000 - 200,
    size: Math.random() * 1.2,
    alpha: 0.2 + Math.random() * 0.5,
    twinkle: Math.random() * Math.PI * 2,
  }));

  let mouseX = -1000, mouseY = -1000;
  let hoveredStar = null;

  canvas.addEventListener('mousemove', (e) => {
    if (currentView !== 'stars') return;
    mouseX = e.clientX;
    mouseY = e.clientY;

    hoveredStar = null;
    for (const star of stars) {
      const dx = mouseX - star.x;
      const dy = mouseY - star.y;
      if (Math.sqrt(dx * dx + dy * dy) < 28) {
        hoveredStar = star;
        break;
      }
    }

    if (hoveredStar) {
      canvas.style.cursor = 'pointer';
      ttTitle.textContent = hoveredStar.title;
      ttDesc.textContent = hoveredStar.description;
      ttTag.textContent = hoveredStar.tag;
      tooltip.classList.add('visible');
      let tx = mouseX + 18;
      let ty = mouseY - 10;
      if (tx + 270 > W) tx = mouseX - 278;
      if (ty + 100 > H) ty = mouseY - 100;
      tooltip.style.left = tx + 'px';
      tooltip.style.top = ty + 'px';
    } else {
      canvas.style.cursor = 'default';
      tooltip.classList.remove('visible');
    }
  });

  canvas.addEventListener('mouseleave', () => {
    hoveredStar = null;
    tooltip.classList.remove('visible');
  });

  // ═══════════════════════════════════════
  // VIEW TOGGLE — Stars ↔ Cards animation
  // ═══════════════════════════════════════

  // Build card DOM elements once
  function textElement(className, value) {
    const element = document.createElement('div');
    element.className = className;
    element.textContent = value;
    return element;
  }

  function buildCards() {
    cardsGrid.replaceChildren();
    topics.forEach((topic) => {
      const card = document.createElement('article');
      card.className = 'someday-card';
      const tag = document.createElement('span');
      tag.className = 'sc-tag';
      tag.textContent = topic.tag;
      card.append(tag, textElement('sc-title', topic.title), textElement('sc-desc', topic.description));
      cardsGrid.appendChild(card);
    });
  }
  buildCards();

  function transitionToCards() {
    const generation = transitions.begin();
    currentView = 'cards';
    hoveredStar = null;
    tooltip.classList.remove('visible');
    canvas.style.cursor = 'default';

    // Hide page label
    pageLabel.classList.add('hidden');

    // Create glowing dots at each star's current canvas position
    dotsLayer.innerHTML = '';
    const dotSize = 12; // visible starting size
    const dots = stars.map((star, i) => {
      const dot = document.createElement('div');
      dot.className = 'dot';
      // Center the dot on the star position
      dot.style.left = (star.x - dotSize / 2) + 'px';
      dot.style.top = (star.y - dotSize / 2) + 'px';
      dot.style.width = dotSize + 'px';
      dot.style.height = dotSize + 'px';
      dotsLayer.appendChild(dot);
      return dot;
    });

    // Stop drawing topic stars on canvas (black hole + bg stars continue)
    drawStars = false;

    // Measure card grid positions while cards layer is invisible
    cardsLayer.style.transition = 'none';
    cardsLayer.style.opacity = '0';
    cardsLayer.style.pointerEvents = 'none';
    cardsLayer.classList.add('visible');

    const cardEls = cardsGrid.querySelectorAll('.someday-card');
    const cardRects = Array.from(cardEls).map(el => el.getBoundingClientRect());

    // Let the dots render at star positions for one frame, then fly to card positions
    transitions.frame(generation, () => {
      transitions.frame(generation, () => {
        dots.forEach((dot, i) => {
          const rect = cardRects[i];
          if (!rect) return;
          dot.classList.add('to-card');
          dot.style.left = rect.left + 'px';
          dot.style.top = rect.top + 'px';
          dot.style.width = rect.width + 'px';
          dot.style.height = rect.height + 'px';
        });

        // After flight animation completes, show real cards and remove dots
        transitions.timer(generation, () => {
          cardsLayer.style.transition = '';
          cardsLayer.style.opacity = '1';
          cardsLayer.style.pointerEvents = 'auto';
          dotsLayer.innerHTML = '';
        }, transitionMs());
      });
    });
  }

  function transitionToStars() {
    const generation = transitions.begin();
    currentView = 'stars';

    // Get current card positions
    const cardEls = cardsGrid.querySelectorAll('.someday-card');
    const cardRects = Array.from(cardEls).map(el => el.getBoundingClientRect());

    // Hide cards layer immediately
    cardsLayer.style.transition = 'none';
    cardsLayer.style.opacity = '0';
    cardsLayer.style.pointerEvents = 'none';

    // Create dots at card positions (card-shaped with white glow)
    dotsLayer.innerHTML = '';
    const dotSize = 12;
    const dots = stars.map((star, i) => {
      const rect = cardRects[i];
      const dot = document.createElement('div');
      dot.className = 'dot to-card';
      if (rect) {
        dot.style.left = rect.left + 'px';
        dot.style.top = rect.top + 'px';
        dot.style.width = rect.width + 'px';
        dot.style.height = rect.height + 'px';
      }
      dotsLayer.appendChild(dot);
      return dot;
    });

    // Animate dots from card shapes back to glowing star dots
    transitions.frame(generation, () => {
      transitions.frame(generation, () => {
        dots.forEach((dot, i) => {
          const star = stars[i];
          dot.classList.remove('to-card');
          dot.style.left = (star.x - dotSize / 2) + 'px';
          dot.style.top = (star.y - dotSize / 2) + 'px';
          dot.style.width = dotSize + 'px';
          dot.style.height = dotSize + 'px';
        });

        // After flight animation, remove dots and resume canvas stars
        transitions.timer(generation, () => {
          dotsLayer.innerHTML = '';
          drawStars = true;
          cardsLayer.classList.remove('visible');
          pageLabel.classList.remove('hidden');
        }, transitionMs());
      });
    });
  }

  // Wire up toggle buttons
  document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      if (view === currentView) return;

      document.querySelectorAll('.toggle-btn').forEach(b => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      if (view === 'cards') transitionToCards();
      else transitionToStars();
    });
  });

  // ═══════════════════════
  // DRAWING
  // ═══════════════════════

  function drawAccretionDisk(scaleY, startAngle, endAngle, t, alphaMultiplier) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, scaleY);

    const layers = [
      { rMin: diskInner, rMax: diskInner + 30, color: [255, 240, 200], baseAlpha: 0.18, width: 28 },
      { rMin: diskInner + 10, rMax: diskInner + 55, color: [255, 200, 100], baseAlpha: 0.12, width: 40 },
      { rMin: diskInner + 30, rMax: diskInner + 85, color: [255, 160, 50], baseAlpha: 0.08, width: 50 },
      { rMin: diskInner + 60, rMax: diskOuter, color: [200, 100, 30], baseAlpha: 0.04, width: 35 },
    ];

    layers.forEach((layer, li) => {
      const r = (layer.rMin + layer.rMax) / 2;
      const segments = 60;
      const step = (endAngle - startAngle) / segments;
      for (let s = 0; s < segments; s++) {
        const a1 = startAngle + s * step;
        const a2 = a1 + step;
        const brightness = 0.6 + 0.4 * Math.sin(a1 * 2 + t * (0.4 + li * 0.1));
        const flicker = 0.9 + 0.1 * Math.sin(a1 * 7 + t * 3 + li);
        const alpha = layer.baseAlpha * brightness * flicker * alphaMultiplier;
        ctx.beginPath();
        ctx.arc(0, 0, r, a1, a2);
        ctx.strokeStyle = `rgba(${layer.color[0]}, ${layer.color[1]}, ${layer.color[2]}, ${alpha})`;
        ctx.lineWidth = layer.width;
        ctx.stroke();
      }
    });

    const innerSegments = 80;
    const innerStep = (endAngle - startAngle) / innerSegments;
    for (let s = 0; s < innerSegments; s++) {
      const a1 = startAngle + s * innerStep;
      const a2 = a1 + innerStep;
      const brightness = 0.5 + 0.5 * Math.sin(a1 * 3 + t * 0.8);
      const alpha = 0.3 * brightness * alphaMultiplier;
      ctx.beginPath();
      ctx.arc(0, 0, diskInner + 2, a1, a2);
      ctx.strokeStyle = `rgba(255, 250, 230, ${alpha})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawBlackHole() {
    const t = (Date.now() - t0) * 0.001;

    const ambGrad = ctx.createRadialGradient(cx, cy, bhRadius, cx, cy, diskOuter * 1.6);
    ambGrad.addColorStop(0, 'rgba(255, 179, 45, 0)');
    ambGrad.addColorStop(0.2, 'rgba(255, 160, 40, 0.03)');
    ambGrad.addColorStop(0.5, 'rgba(255, 120, 20, 0.02)');
    ambGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = ambGrad;
    ctx.fillRect(cx - diskOuter * 2, cy - diskOuter * 2, diskOuter * 4, diskOuter * 4);

    drawAccretionDisk(0.28, Math.PI, Math.PI * 2, t, 0.6);

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 6; i++) {
      const r = bhRadius + 6 + i * 4;
      const alpha = (0.12 - i * 0.018) * (0.85 + 0.15 * Math.sin(t * 1.5 + i));
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = i < 3
        ? `rgba(255, 230, 180, ${alpha})`
        : `rgba(255, 180, 80, ${alpha * 0.7})`;
      ctx.lineWidth = 3 - i * 0.3;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, bhRadius + 3, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 240, 210, ${0.35 + 0.1 * Math.sin(t * 2)})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, bhRadius + 1.5, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 240, ${0.2 + 0.08 * Math.sin(t * 3)})`;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();

    const bhGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, bhRadius + 2);
    bhGrad.addColorStop(0, '#000000');
    bhGrad.addColorStop(0.88, '#000000');
    bhGrad.addColorStop(0.96, 'rgba(0, 0, 0, 0.97)');
    bhGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy, bhRadius + 2, 0, Math.PI * 2);
    ctx.fillStyle = bhGrad;
    ctx.fill();

    drawAccretionDisk(0.28, 0, Math.PI, t, 1.0);

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 4; i++) {
      const r = bhRadius + 2 + i * 2.5;
      const alpha = (0.3 - i * 0.06) * (0.8 + 0.2 * Math.sin(t * 1.8 + i * 0.5));
      ctx.beginPath();
      ctx.arc(0, 0, r, -Math.PI * 0.85, -Math.PI * 0.15);
      const topGrad = ctx.createLinearGradient(-r, 0, r, 0);
      topGrad.addColorStop(0, `rgba(255, 200, 100, 0)`);
      topGrad.addColorStop(0.2, `rgba(255, 220, 160, ${alpha})`);
      topGrad.addColorStop(0.5, `rgba(255, 245, 220, ${alpha * 1.2})`);
      topGrad.addColorStop(0.8, `rgba(255, 220, 160, ${alpha})`);
      topGrad.addColorStop(1, `rgba(255, 200, 100, 0)`);
      ctx.strokeStyle = topGrad;
      ctx.lineWidth = 2.5 - i * 0.4;
      ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const r = bhRadius + 2 + i * 2.5;
      const alpha = (0.12 - i * 0.03) * (0.8 + 0.2 * Math.sin(t * 1.8 + i * 0.5));
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI * 0.15, Math.PI * 0.85);
      const botGrad = ctx.createLinearGradient(-r, 0, r, 0);
      botGrad.addColorStop(0, `rgba(255, 160, 60, 0)`);
      botGrad.addColorStop(0.3, `rgba(255, 180, 100, ${alpha})`);
      botGrad.addColorStop(0.5, `rgba(255, 200, 140, ${alpha})`);
      botGrad.addColorStop(0.7, `rgba(255, 180, 100, ${alpha})`);
      botGrad.addColorStop(1, `rgba(255, 160, 60, 0)`);
      ctx.strokeStyle = botGrad;
      ctx.lineWidth = 2 - i * 0.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Background stars (always drawn)
    bgStars.forEach(s => {
      s.twinkle += 0.01;
      const a = s.alpha * (0.6 + 0.4 * Math.sin(s.twinkle));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 210, 230, ${a})`;
      ctx.fill();
    });

    drawBlackHole();

    // Topic stars — only when in stars view
    if (drawStars) {
      stars.forEach(star => {
        if (!hoveredStar && !reducedMotion.matches) {
          star.angle += star.speed;
        }
        star.twinkle += star.twinkleSpeed;

        positionStar(star);

        const twinkleAlpha = 0.6 + 0.4 * Math.sin(star.twinkle);
        const isHovered = hoveredStar === star;
        const size = isHovered ? star.size * 2 : star.size;

        const glowGrad = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, size * 6);
        glowGrad.addColorStop(0, isHovered
          ? 'rgba(187, 146, 243, 0.4)'
          : `rgba(187, 146, 243, ${0.12 * twinkleAlpha})`);
        glowGrad.addColorStop(1, 'rgba(187, 146, 243, 0)');
        ctx.beginPath();
        ctx.arc(star.x, star.y, size * 6, 0, Math.PI * 2);
        ctx.fillStyle = glowGrad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(star.x, star.y, size, 0, Math.PI * 2);
        ctx.fillStyle = isHovered ? '#bb92f3' : `rgba(220, 210, 255, ${twinkleAlpha})`;
        ctx.fill();

        if (isHovered) {
          ctx.beginPath();
          ctx.arc(star.x, star.y, size + 2, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(187, 146, 243, 0.5)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });
    } else {
      // Still update positions even when not drawing (for transition back)
      stars.forEach(star => {
        if (!reducedMotion.matches) {
          star.angle += star.speed;
        }
        positionStar(star);
      });
    }

    requestAnimationFrame(draw);
  }

  draw();
})();
