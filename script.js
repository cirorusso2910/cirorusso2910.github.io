(() => {
  'use strict';
  document.documentElement.classList.add('js');

  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  function closeMenu() {
    menu.setAttribute('aria-expanded', 'false');
    nav.classList.remove('open');
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  const allowTilt = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  document.querySelectorAll('[data-tilt]').forEach(card => {
    const reset = () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--lift', '0px');
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
    };
    let frame = 0;
    card.addEventListener('pointermove', e => {
      if (!allowTilt.matches || e.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      const x = e.clientX, y = e.clientY;
      frame = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (y - rect.top) / rect.height));
        const scale = card.classList.contains('project-card') ? 4 : 7;
        card.style.setProperty('--rx', ((.5 - py) * scale).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ((px - .5) * scale).toFixed(2) + 'deg');
        card.style.setProperty('--lift', '-4px');
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      });
    });
    card.addEventListener('pointerleave', () => { cancelAnimationFrame(frame); reset(); });
    card.addEventListener('pointercancel', () => { cancelAnimationFrame(frame); reset(); });
    allowTilt.addEventListener('change', () => { cancelAnimationFrame(frame); reset(); });
  });

  // The publication list remains fully visible without JavaScript.
  const filters = document.querySelector('.publication-controls');
  const articles = [...document.querySelectorAll('.publication')];
  const status = document.getElementById('publication-status');
  if (filters) {
    filters.hidden = false;
    filters.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
      const year = button.dataset.year;
      filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      let count = 0;
      articles.forEach(article => {
        const match = year === 'all' || article.dataset.years.split(' ').includes(year);
        article.hidden = !match;
        if (match) count++;
      });
      status.textContent = count + ' publications shown';
    }));
  }

  document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const value = button.dataset.copy;
    const label = button.textContent;
    try {
      if (!navigator.clipboard) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(value);
      button.textContent = 'Copied';
    } catch (error) {
      // Local file previews may not have clipboard permission.
      const range = document.createRange();
      range.selectNodeContents(button.previousElementSibling);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Selected';
    }
    setTimeout(() => { button.textContent = label; }, 1600);
  }));

  if ('IntersectionObserver' in window) {
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) links.forEach(a => a.classList.toggle('active', a.hash === '#' + entry.target.id));
      }
    }, { rootMargin: '-15% 0px -63% 0px', threshold: 0 });
    sections.forEach(section => observer.observe(section));
  }
})();
