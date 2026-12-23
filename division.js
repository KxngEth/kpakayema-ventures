// ============================================================
// Business division page interactions
// Shared navigation, photograph gallery and footer.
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
