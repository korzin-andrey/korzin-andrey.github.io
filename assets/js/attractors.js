(() => {
  'use strict';

  const CONFIG = {
    trailCount: 18,
    trailLength: 90,
    switchIntervalMs: 32000,
    fadeDurationMs: 2200,
    rotationSpeed: 0.0022
  };

  const ATTRACTORS = [
    {
      name: 'Lorenz',
      dt: 0.0055,
      stepsPerFrame: 2,
      scale: 13.5,
      center: [0, 0, 25],
      spread: 0.35,
      init: () => [0.1, 0, 0],
      step: ([x, y, z]) => [
        10 * (y - x),
        x * (28 - z) - y,
        x * y - (8 / 3) * z
      ]
    },
    {
      name: 'Aizawa',
      dt: 0.012,
      stepsPerFrame: 2,
      scale: 155,
      center: [0, 0, 0.7],
      spread: 0.04,
      init: () => [0.1, 0, 0],
      step: ([x, y, z]) => {
        const a = 0.95;
        const b = 0.7;
        const c = 0.6;
        const d = 3.5;
        const e = 0.25;
        const f = 0.1;
        return [
          (z - b) * x - d * y,
          d * x + (z - b) * y,
          c + a * z - (z * z * z) / 3 - (x * x + y * y) * (1 + e * z) + f * z * x * x * x
        ];
      }
    },
    {
      name: 'Thomas',
      dt: 0.055,
      stepsPerFrame: 2,
      scale: 62,
      center: [0, 0, 0],
      spread: 0.25,
      init: () => [1.1, 1.1, -0.01],
      step: ([x, y, z]) => {
        const b = 0.19;
        return [
          Math.sin(y) - b * x,
          Math.sin(z) - b * y,
          Math.sin(x) - b * z
        ];
      }
    }
  ];

  function isDarkMode() {
    const mode = document.documentElement.getAttribute('data-mode');
    if (mode === 'dark') return true;
    if (mode === 'light') return false;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function rk4(point, dt, deriv) {
    const k1 = deriv(point);
    const k2 = deriv([
      point[0] + 0.5 * dt * k1[0],
      point[1] + 0.5 * dt * k1[1],
      point[2] + 0.5 * dt * k1[2]
    ]);
    const k3 = deriv([
      point[0] + 0.5 * dt * k2[0],
      point[1] + 0.5 * dt * k2[1],
      point[2] + 0.5 * dt * k2[2]
    ]);
    const k4 = deriv([
      point[0] + dt * k3[0],
      point[1] + dt * k3[1],
      point[2] + dt * k3[2]
    ]);

    return [
      point[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      point[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
      point[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])
    ];
  }

  function createSystem(attractor) {
    const base = attractor.init();
    const trails = [];

    for (let i = 0; i < CONFIG.trailCount; i++) {
      let p = [
        base[0] + (Math.random() - 0.5) * attractor.spread,
        base[1] + (Math.random() - 0.5) * attractor.spread,
        base[2] + (Math.random() - 0.5) * attractor.spread
      ];

      // Warm up trajectory onto the attractor manifold
      for (let w = 0; w < 220; w++) {
        p = rk4(p, attractor.dt, attractor.step);
      }

      const history = [];
      for (let h = 0; h < CONFIG.trailLength; h++) {
        p = rk4(p, attractor.dt, attractor.step);
        history.push(p);
      }

      trails.push({
        points: history,
        hueOffset: i / CONFIG.trailCount
      });
    }

    return { attractor, trails };
  }

  function stepSystem(system) {
    const { attractor, trails } = system;
    for (let i = 0; i < trails.length; i++) {
      const trail = trails[i];
      let head = trail.points[trail.points.length - 1];

      for (let s = 0; s < attractor.stepsPerFrame; s++) {
        head = rk4(head, attractor.dt, attractor.step);
        if (!Number.isFinite(head[0]) || !Number.isFinite(head[1]) || !Number.isFinite(head[2])) {
          const base = attractor.init();
          head = [
            base[0] + (Math.random() - 0.5) * attractor.spread,
            base[1] + (Math.random() - 0.5) * attractor.spread,
            base[2] + (Math.random() - 0.5) * attractor.spread
          ];
        }
        trail.points.push(head);
        if (trail.points.length > CONFIG.trailLength) {
          trail.points.shift();
        }
      }
    }
  }

  function project(point, center, scale, angleY, angleX, cx, cy) {
    const dx = point[0] - center[0];
    const dy = point[1] - center[1];
    const dz = point[2] - center[2];

    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const x1 = dx * cosY - dz * sinY;
    const z1 = dx * sinY + dz * cosY;

    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);
    const y2 = dy * cosX - z1 * sinX;
    const z2 = dy * sinX + z1 * cosX;

    const perspective = 650 / (650 + z2 * scale * 0.15);
    return [
      cx + x1 * scale * perspective,
      cy - y2 * scale * perspective
    ];
  }

  function init() {
    if (!document.body) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'attractor-bg';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let currentIndex = Math.floor(Math.random() * ATTRACTORS.length);
    let currentSystem = createSystem(ATTRACTORS[currentIndex]);
    let nextSystem = null;
    let transitionStart = 0;
    let lastSwitch = performance.now();

    let angleY = 0.6;
    let angleX = 0.35;
    let dark = isDarkMode();

    const updateTheme = () => {
      dark = isDarkMode();
    };

    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-mode']
    });

    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateTheme);
    }

    function drawSystem(system, alphaMultiplier) {
      const { attractor, trails } = system;
      const sidebarOffset = width >= 850 ? 130 : 0;
      const cx = width * 0.5 + sidebarOffset;
      const cy = height * 0.5;
      const responsiveScale = attractor.scale * Math.min(width, height) / 860;

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 0; i < trails.length; i++) {
        const trail = trails[i];
        const pts = trail.points;
        if (pts.length < 2) continue;

        const hue = dark
          ? 195 + trail.hueOffset * 65
          : 205 + trail.hueOffset * 55;
        const sat = dark ? '82%' : '68%';
        const light = dark ? '64%' : '45%';
        const baseAlpha = (dark ? 0.24 : 0.16) * alphaMultiplier;

        const segs = 3;
        const segLen = Math.floor((pts.length - 1) / segs);

        for (let s = 0; s < segs; s++) {
          const startIdx = s * segLen;
          const endIdx = s === segs - 1 ? pts.length - 1 : (s + 1) * segLen;
          const segAlpha = baseAlpha * ((s + 1) / segs);

          ctx.beginPath();
          const p0 = project(pts[startIdx], attractor.center, responsiveScale, angleY, angleX, cx, cy);
          ctx.moveTo(p0[0], p0[1]);

          for (let j = startIdx + 1; j <= endIdx; j++) {
            const pj = project(pts[j], attractor.center, responsiveScale, angleY, angleX, cx, cy);
            ctx.lineTo(pj[0], pj[1]);
          }

          ctx.strokeStyle = `hsla(${hue.toFixed(0)}, ${sat}, ${light}, ${segAlpha.toFixed(3)})`;
          ctx.lineWidth = dark ? 1.25 : 1.15;
          ctx.stroke();
        }
      }
    }

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      drawSystem(currentSystem, 1);
      return;
    }

    let rafId = null;

    function render(now) {
      if (document.hidden) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      angleY += CONFIG.rotationSpeed;
      angleX = 0.35 + Math.sin(now * 0.00018) * 0.18;

      if (!nextSystem && now - lastSwitch > CONFIG.switchIntervalMs) {
        currentIndex = (currentIndex + 1) % ATTRACTORS.length;
        nextSystem = createSystem(ATTRACTORS[currentIndex]);
        transitionStart = now;
      }

      stepSystem(currentSystem);

      if (nextSystem) {
        stepSystem(nextSystem);
        const progress = Math.min((now - transitionStart) / CONFIG.fadeDurationMs, 1);
        drawSystem(currentSystem, 1 - progress);
        drawSystem(nextSystem, progress);

        if (progress >= 1) {
          currentSystem = nextSystem;
          nextSystem = null;
          lastSwitch = now;
        }
      } else {
        drawSystem(currentSystem, 1);
      }

      rafId = requestAnimationFrame(render);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && rafId === null) {
        lastSwitch = performance.now();
        rafId = requestAnimationFrame(render);
      }
    });

    rafId = requestAnimationFrame(render);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
