// One-time, restrained viewport entrances. Content stays visible without JavaScript.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const selectors = [
    '.facts > div', '.about-photo', '.about-text', '.section-head',
    '.service',
    '.gallery-grid > button', '.contact-grid > div',
    '.division-overview', '.detail-section > h2', '.detail-card',
    '.division-cta > div'
  ];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('motion-enter');
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.08});
  document.querySelectorAll(selectors.join(',')).forEach(el => observer.observe(el));
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      observer.disconnect();
      document.querySelectorAll('.motion-enter').forEach(el=>el.classList.remove('motion-enter'));
    }
  });
})();
