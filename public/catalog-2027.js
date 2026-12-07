/* Navegação acessível e movimento do catálogo MIURA 2027. */
(() => {
  'use strict';
  const catalog = document.querySelector('.m27-catalog');
  if (!catalog) return;
  const tabs = Array.from(catalog.querySelectorAll('[data-m27-front]'));
  const panels = Array.from(catalog.querySelectorAll('.m27-panel'));
  function activate(tab) {
    for (const candidate of tabs) {
      const selected = candidate === tab;
      candidate.setAttribute('aria-selected', String(selected));
      candidate.tabIndex = selected ? 0 : -1;
    }
    for (const panel of panels) panel.hidden = panel.id !== tab.getAttribute('aria-controls');
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activate(tabs[next]);
      tabs[next].focus();
    });
  });
  const disclosures = Array.from(catalog.querySelectorAll('[data-m27-group]'));
  disclosures.forEach(details => details.addEventListener('toggle', () => {
    if (!details.open) return;
    for (const other of disclosures) {
      if (other !== details && other.dataset.m27Group === details.dataset.m27Group) other.open = false;
    }
  }));
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const pause = document.querySelector('#motion-toggle');
  let scheduled = 0;
  function floatCards() {
    scheduled = 0;
    const stopped = media.matches || root.classList.contains('motion-paused') || window.innerWidth < 700;
    let offset = 0;
    if (!stopped && tabs.length) {
      const rect = tabs[0].getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        offset = Math.max(-5, Math.min(5, (window.innerHeight / 2 - rect.top - rect.height / 2) * .014));
      }
    }
    for (const tab of tabs) tab.style.setProperty('--m27-float', offset.toFixed(2) + 'px');
  }
  function scheduleFloat() {
    if (!scheduled) scheduled = window.requestAnimationFrame(floatCards);
  }
  window.addEventListener('scroll', scheduleFloat, {passive:true});
  window.addEventListener('resize', scheduleFloat, {passive:true});
  media.addEventListener('change', scheduleFloat);
  if (pause) pause.addEventListener('click', scheduleFloat);
  floatCards();
  if ('IntersectionObserver' in window && !media.matches) {
    const reveals = Array.from(document.querySelectorAll('[data-m27-reveal]'));
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('m27-visible', entry.isIntersecting);
    }, {threshold:0, rootMargin:'0px 0px -20px 0px'});
    for (const element of reveals) observer.observe(element);
    root.classList.add('m27-motion-ready');
  }
})();
