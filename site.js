// Phone menu: the top links don't fit on a phone, so a button opens them as a list.
(() => {
  const btn = document.querySelector('.menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;
  const set = (open) => {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', () => set(menu.hidden));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) set(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') set(false);
  });
  document.addEventListener('click', (e) => {
    if (!menu.hidden && !e.target.closest('.nav')) set(false);
  });
  matchMedia('(min-width: 860px)').addEventListener('change', (m) => m.matches && set(false));
})();

(() => {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const sync = () => nav.classList.toggle('is-scrolled', window.scrollY > 16);
  sync();
  window.addEventListener('scroll', sync, { passive: true });
})();

(() => {
  const section = document.querySelector('.promise');
  const img = section && section.querySelector('.promise-printer');
  if (!section || !img) return;
  const fineHover = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!fineHover.matches || reduced.matches) return;

  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;

  const tick = () => {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    if (Math.abs(tx - cx) < 0.001 && Math.abs(ty - cy) < 0.001) {
      cx = tx;
      cy = ty;
      img.style.transform = `translate3d(${(cx * 14).toFixed(2)}px, ${(cy * 10).toFixed(2)}px, 0) rotateX(${(-cy * 8).toFixed(2)}deg) rotateY(${(cx * 10).toFixed(2)}deg)`;
      raf = 0;
      return;
    }
    img.style.transform = `translate3d(${(cx * 14).toFixed(2)}px, ${(cy * 10).toFixed(2)}px, 0) rotateX(${(-cy * 8).toFixed(2)}deg) rotateY(${(cx * 10).toFixed(2)}deg)`;
    raf = requestAnimationFrame(tick);
  };

  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  const onMove = (e) => {
    if (!fineHover.matches || reduced.matches) return;
    const r = section.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    tx = Math.max(-1, Math.min(1, nx));
    ty = Math.max(-1, Math.min(1, ny));
    kick();
  };

  const onLeave = () => {
    tx = 0;
    ty = 0;
    kick();
  };

  const cleanup = () => {
    section.removeEventListener('pointermove', onMove);
    section.removeEventListener('pointerleave', onLeave);
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  };

  section.addEventListener('pointermove', onMove, { passive: true });
  section.addEventListener('pointerleave', onLeave, { passive: true });
  window.addEventListener('pagehide', cleanup, { once: true });
})();


