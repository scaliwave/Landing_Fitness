/*
 * Nevada navideña en la portada y en la sección final.
 * Se apaga sola al terminar el 6 de enero de 2027, hora de Colombia (SNOW_END).
 * No aparece para quien pide menos movimiento en su dispositivo.
 */
(() => {
  'use strict';

  const SNOW_END = new Date('2027-01-07T00:00:00-05:00').getTime();
  if (Date.now() >= SNOW_END) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const small = window.matchMedia('(hover: none), (max-width: 720px)').matches;

  // Escenas 0 (portada) y 4 (llamado final).
  document.querySelectorAll('[data-scene-index="0"] .scene-stage, [data-scene-index="4"] .scene-stage').forEach((stage) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'snow';
    canvas.setAttribute('aria-hidden', 'true');
    stage.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    let width = 0;
    let height = 0;
    let flakes = [];
    let frameId = 0;
    let last = 0;
    let visible = false;

    function resize() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h || (w === width && h === height)) return;
      width = w;
      height = h;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = Array.from({ length: small ? 45 : 90 }, () => {
        const r = 0.8 + Math.random() * 2.2;
        return { x: Math.random() * w, y: Math.random() * h, r, speed: 0.25 + r * 0.22, phase: Math.random() * Math.PI * 2 };
      });
    }

    function frame(now) {
      const step = last ? Math.min(3, (now - last) / 16.67) : 1; // misma velocidad a cualquier tasa de cuadros
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fff';
      flakes.forEach((f) => {
        f.y += f.speed * step;
        f.phase += 0.015 * step;
        if (f.y > height + 4) {
          f.y = -4;
          f.x = Math.random() * width;
        }
        ctx.globalAlpha = 0.25 + f.r / 6;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(f.phase) * 8, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      frameId = requestAnimationFrame(frame);
    }

    // Solo dibuja mientras la sección está en pantalla.
    function update() {
      cancelAnimationFrame(frameId);
      last = 0;
      if (!visible || document.hidden) return;
      resize();
      frameId = requestAnimationFrame(frame);
    }

    new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      update();
    }).observe(canvas);
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
    document.addEventListener('visibilitychange', update);
  });
})();
