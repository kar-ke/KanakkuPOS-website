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

(() => {
  const grid = document.querySelector('.counter-cards');
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll('.counter-card'));
  if (!cards.length) return;
  const fineHover = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!fineHover.matches) return;

  const ROT_X = 5, ROT_Y = 6, MOVE_X = 8, MOVE_Y = 6, EASE = 0.08;

  const setActive = (index) => {
    cards.forEach((card, i) => card.classList.toggle('is-active', i === index));
  };

  const states = cards.map((card) => ({
    card,
    mockup: card.querySelector('.counter-mockup'),
    tx: 0, ty: 0, cx: 0, cy: 0, raf: 0,
  }));

  const paint = (s) => {
    if (!s.mockup) return;
    s.mockup.style.transform = `perspective(900px) translate3d(${(s.cx * MOVE_X).toFixed(2)}px, ${(s.cy * MOVE_Y).toFixed(2)}px, 0) rotateX(${(-s.cy * ROT_X).toFixed(2)}deg) rotateY(${(s.cx * ROT_Y).toFixed(2)}deg)`;
  };

  const tick = (s) => {
    s.cx += (s.tx - s.cx) * EASE;
    s.cy += (s.ty - s.cy) * EASE;
    if (Math.abs(s.tx - s.cx) < 0.001 && Math.abs(s.ty - s.cy) < 0.001) {
      s.cx = s.tx;
      s.cy = s.ty;
      paint(s);
      s.raf = 0;
      return;
    }
    paint(s);
    s.raf = requestAnimationFrame(() => tick(s));
  };

  const kick = (s) => { if (!s.raf) s.raf = requestAnimationFrame(() => tick(s)); };

  states.forEach((s, i) => {
    s.card.addEventListener('pointerenter', () => setActive(i));
    s.card.addEventListener('pointermove', (e) => {
      if (reduced.matches) return;
      const r = s.card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      s.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      s.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      kick(s);
    }, { passive: true });
    s.card.addEventListener('pointerleave', () => { s.tx = 0; s.ty = 0; kick(s); }, { passive: true });
  });

  grid.addEventListener('pointerleave', () => setActive(0));
  setActive(0);
  window.addEventListener('pagehide', () => states.forEach((s) => { if (s.raf) cancelAnimationFrame(s.raf); }), { once: true });
})();

(() => {
  const initDocModal = () => {
    const template = document.getElementById('doc-modal-template');
    if (!template) return;
    const tabletUp = matchMedia('(min-width: 768px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

    let backdrop = null;
    let dialog = null;
    let closeBtn = null;
    let lastFocused = null;
    let isClosing = false;
    let dismissed = false;
    let closeTimer = 0;

    const getFocusable = () => (dialog ? Array.from(dialog.querySelectorAll(focusableSelector)) : []);

    const onKeydown = (e) => {
      if (!backdrop || backdrop.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === 'Tab') {
        const items = getFocusable();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!dialog.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const unmountModal = () => {
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = 0;
      }
      document.documentElement.classList.remove('modal-open');
      document.removeEventListener('keydown', onKeydown);
      if (backdrop && backdrop.parentNode) {
        backdrop.parentNode.removeChild(backdrop);
      }
      backdrop = null;
      dialog = null;
      closeBtn = null;
      isClosing = false;
      if (lastFocused && typeof lastFocused.focus === 'function' && document.contains(lastFocused)) {
        lastFocused.focus({ preventScroll: true });
      }
    };

    const closeModal = (immediate = false) => {
      dismissed = true;
      if (!backdrop || isClosing) {
        document.documentElement.classList.remove('modal-open');
        return;
      }
      isClosing = true;
      backdrop.classList.remove('is-open');
      if (immediate || reduced.matches) {
        unmountModal();
        return;
      }
      closeTimer = window.setTimeout(unmountModal, 200);
    };

    const openModal = (force = false) => {
      if (!tabletUp.matches) return;
      if (force && isClosing) {
        unmountModal();
      }
      if ((!force && dismissed) || backdrop) return;
      const fragment = template.content.cloneNode(true);
      backdrop = fragment.querySelector('#doc-modal');
      if (!backdrop) return;
      dialog = backdrop.querySelector('.doc-modal');
      closeBtn = backdrop.querySelector('.doc-modal-close');
      if (!dialog || !closeBtn) return;

      lastFocused = document.activeElement;
      isClosing = false;
      backdrop.hidden = false;
      document.body.appendChild(fragment);
      document.documentElement.classList.add('modal-open');

      closeBtn.addEventListener('click', () => closeModal(false));
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(false);
      });
      document.addEventListener('keydown', onKeydown);

      void backdrop.offsetWidth;
      requestAnimationFrame(() => {
        if (!backdrop) return;
        backdrop.classList.add('is-open');
        closeBtn.focus({ preventScroll: true });
      });
    };

    tabletUp.addEventListener('change', (m) => {
      if (!m.matches && backdrop) {
        closeModal(true);
      }
    });

    window.addEventListener('pagehide', () => {
      document.documentElement.classList.remove('modal-open');
    });

    if (tabletUp.matches) {
      openModal();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDocModal, { once: true });
  } else {
    initDocModal();
  }
})();

(() => {
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  const navEntry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const isReload = navEntry && navEntry.type === 'reload';

  if (isReload) {
    if (location.hash) {
      history.replaceState(null, '', location.pathname + location.search);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    e.preventDefault();
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    if (location.hash) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  });
})();
