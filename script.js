// ============================================================
// Homepage interactions
// Navigation, cinematic carousel, image gallery and footer.
// ============================================================

// Responsive navigation
const menu = document.querySelector('#menu');
const nav = document.querySelector('#navigation');

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
});

nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  });
});

// Carousel content: keep these entries in the same order as the HTML images.
const slides = [
  {
    title: 'Growing possibilities. Building futures.',
    desc: 'Creating opportunities across agriculture, infrastructure, trade and commerce through Nigerian enterprise and international partnerships.',
    caption: 'Agriculture & agribusiness',
    link: '#businesses',
    cta: 'Explore our businesses'
  },
  {
    title: 'Cultivating a stronger future.',
    desc: 'Agricultural production, modern farming practices, agro-inputs and practical solutions that support growth.',
    caption: 'Farm mechanisation',
    link: 'agriculture-agro-inputs.html',
    cta: 'Explore agriculture'
  },
  {
    title: 'Building partnerships. Creating value.',
    desc: 'Connecting businesses and institutions through trade, market development and international collaboration.',
    caption: 'Agricultural collaboration',
    link: 'trade-consultancy.html',
    cta: 'Explore consultancy'
  }
];

// Carousel elements and playback state
const hero = document.querySelector('.hero');
const frames = [...hero.querySelectorAll('.hero-frame')];
const tabs = [...hero.querySelectorAll('[data-slide]')];
const title = document.querySelector('#hero-title');
const desc = document.querySelector('#hero-desc');
const cta = document.querySelector('#hero-link');
const caption = document.querySelector('#hero-caption');
const count = document.querySelector('#slide-count');
const toggle = document.querySelector('#toggle-slides');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let current = 0;
let paused = reducedMotion.matches;
let hovering = false;
let focused = false;
let visible = true;
let timer;

const duration = 8000;

// Set the active image, text, call to action and slide indicator.
function showSlide(i, animate = false) {
  const next = (i + slides.length) % slides.length;
  const changed = next !== current;
  current = next;
  const s = slides[current];

  frames.forEach((frame, index) => {
    frame.classList.toggle('is-active', index === current);
  });

  tabs.forEach((tab, index) => {
    tab.classList.toggle('active', index === current);
    tab.setAttribute('aria-pressed', String(index === current));
  });

  title.textContent = s.title;
  desc.textContent = s.desc;
  cta.href = s.link;
  cta.textContent = s.cta;
  caption.textContent = s.caption;
  count.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');

  // Animate the copy independently of the image crossfade.
  if (animate && changed && !reducedMotion.matches && typeof title.animate === 'function') {
    [title, desc, cta, caption].forEach((el, index) => {
      el.getAnimations().forEach(a => a.cancel());

      el.animate(
        [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ],
        {
          duration: 620,
          delay: index * 60,
          easing: 'cubic-bezier(.22,.61,.36,1)',
          fill: 'both'
        }
      );
    });
  }
}

// Playback and automatic rotation
function updateToggle() {
  toggle.hidden = reducedMotion.matches;
  toggle.textContent = paused ? '▶' : 'Ⅱ';
  toggle.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
}

// Pause when the carousel cannot be viewed or is being interacted with.
function schedule() {
  clearTimeout(timer);
  const running = !paused && !reducedMotion.matches && !hovering && !focused && visible && !document.hidden;

  hero.classList.toggle('is-playing', running);
  tabs.forEach(tab => tab.classList.remove('timing'));

  if (running) {
    // Restart the visual progress timer after selection, hover or pause.
    void tabs[current].offsetWidth;
    tabs[current].classList.add('timing');

    timer = setTimeout(() => {
      showSlide(current + 1, true);
      schedule();
    }, duration);
  }
}

function choose(i) {
  showSlide(i, true);
  schedule();
}

// Manual carousel controls
document.querySelector('#prev').addEventListener('click', () => choose(current - 1));
document.querySelector('#next').addEventListener('click', () => choose(current + 1));

tabs.forEach(btn => {
  btn.addEventListener('click', () => choose(Number(btn.dataset.slide)));
});

toggle.addEventListener('click', () => {
  paused = !paused;
  updateToggle();
  schedule();
});

// Mouse, focus and keyboard accessibility
hero.addEventListener('pointerenter', e => {
  if (e.pointerType === 'mouse') {
    hovering = true;
    schedule();
  }
});

hero.addEventListener('pointerleave', () => {
  hovering = false;
  schedule();
});

hero.addEventListener('focusin', () => {
  focused = true;
  schedule();
});

hero.addEventListener('focusout', e => {
  focused = hero.contains(e.relatedTarget);
  schedule();
});

hero.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    choose(current + (e.key === 'ArrowRight' ? 1 : -1));
  }
});

// Touch gestures: respond only to predominantly horizontal swipes.
let startX = 0;
let startY = 0;

hero.querySelector('.hero-main').addEventListener('touchstart', e => {
  startX = e.changedTouches[0].clientX;
  startY = e.changedTouches[0].clientY;
}, { passive: true });

hero.querySelector('.hero-main').addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - startX;
  const dy = e.changedTouches[0].clientY - startY;

  if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    choose(current + (dx < 0 ? 1 : -1));
  }
}, { passive: true });

// Visibility and reduced-motion preferences
document.addEventListener('visibilitychange', schedule);

if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: 0.2 }).observe(hero);
}

reducedMotion.addEventListener('change', () => {
  paused = reducedMotion.matches;
  updateToggle();
  schedule();
});

// Initialize the carousel.
showSlide(0);
updateToggle();
schedule();

// Gallery: open the selected photograph in the native dialog.
const lightbox = document.querySelector('#lightbox');

document.querySelectorAll('[data-image]').forEach(btn => {
  btn.addEventListener('click', () => {
    const img = document.querySelector('#large-image');
    img.src = btn.dataset.image;
    img.alt = btn.querySelector('img').alt;
    document.querySelector('#image-caption').textContent = btn.dataset.caption;
    lightbox.showModal();
  });
});

document.querySelector('#close-gallery').addEventListener('click', () => lightbox.close());

lightbox.addEventListener('click', e => {
  if (e.target === lightbox) {
    lightbox.close();
  }
});

// Footer: display the current copyright year.
document.querySelector('#year').textContent = new Date().getFullYear();
