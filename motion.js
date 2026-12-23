// ============================================================
// Shared scroll animations
// Content remains visible without JavaScript or with reduced motion.
// ============================================================

(() => {
  // Respect the visitor's motion preference and browser support.
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (reduced.matches || !('IntersectionObserver' in window)) {
    return;
  }

  // Sections and cards that receive a one-time entrance animation.
  const selectors = [
    '.facts > div',
    '.about-photo',
    '.about-text',
    '.section-head',
    '.service',
    '.gallery-grid > button',
    '.contact-grid > div',
    '.division-overview',
    '.detail-section > h2',
    '.detail-card',
    '.about-registration',
    '.executive-card',
    '.division-cta > div'
  ];

  // Unobserve each element once its animation has been triggered.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) {
        continue;
      }

      entry.target.classList.add('motion-enter');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.08 });

  document.querySelectorAll(selectors.join(',')).forEach(el => observer.observe(el));

  // Stop animations immediately if the visitor enables reduced motion.
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      observer.disconnect();
      document.querySelectorAll('.motion-enter').forEach(el => {
        el.classList.remove('motion-enter');
      });
    }
  });
})();
