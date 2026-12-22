// Accessible navigation and gently animated feature slides.
const menu = document.querySelector('#menu');
const nav = document.querySelector('#navigation');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded','false'); }));
const slides = [
 {title:'Growing possibilities. Building futures.',desc:'Creating opportunities across agriculture, infrastructure, trade and commerce through Nigerian enterprise and international partnerships.',img:'assets/IMG-20261221-WA0115.jpg',alt:'Tractor operating on agricultural land',caption:'Agriculture & agribusiness',link:'#businesses',cta:'Explore our businesses'},
 {title:'Connecting businesses. Delivering value.',desc:'Goods sourcing, equipment procurement, transportation and logistics for businesses and institutions.',img:'assets/image4.jpg',alt:'Truck transporting a shipping container',caption:'Procurement & logistics',link:'procurement-logistics.html',cta:'Explore procurement services'},
 {title:'Building infrastructure. Supporting commerce.',desc:'Civil works, water resources, procurement, transportation and international business engagement.',img:'assets/image5.jpg',alt:'Construction site from company profile',caption:'Construction & commercial services',link:'#businesses',cta:'Explore our businesses'}
];
let current=0;
function showSlide(i, animate=false){
 current=(i+slides.length)%slides.length;
 const s=slides[current];
 document.querySelector('#hero-title').textContent=s.title;
 document.querySelector('#hero-desc').textContent=s.desc;
 const image=document.querySelector('#hero-img');image.src=s.img;image.alt=s.alt;
 document.querySelector('#hero-caption').textContent=s.caption;
 const cta=document.querySelector('#hero-link');cta.href=s.link;cta.textContent=s.cta;
 document.querySelector('#slide-count').textContent='0'+(current+1)+' / 03';
 document.querySelectorAll('[data-slide]').forEach((btn,index)=>{btn.classList.toggle('active',index===current);btn.setAttribute('aria-pressed',String(index===current));});
 if (animate && !reducedMotion.matches && typeof image.animate==='function') {
  // Cancel previous animations if the visitor quickly selects another slide.
  [image, ...document.querySelectorAll('#hero-title,#hero-desc,#hero-caption')].forEach(el => el.getAnimations().forEach(a=>a.cancel()));
  image.animate([{opacity:0.55,transform:'scale(1.025)'},{opacity:1,transform:'scale(1)'}],{duration:650,easing:'ease-out'});
  document.querySelectorAll('#hero-title,#hero-desc,#hero-caption').forEach(el=>el.animate([{opacity:0.45,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'ease-out'}));
 }

}
// Automatic rotation is slow, pauses when the hero is not visible, and can be stopped.
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const hero=document.querySelector('.hero');
const toggle=document.querySelector('#toggle-slides');
let paused=reducedMotion.matches, hovering=false, focused=false, visible=true, timer;
function updateToggle(){
 toggle.hidden=reducedMotion.matches;
 toggle.textContent=paused?'▶':'Ⅱ';
 toggle.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');
}
function schedule(){
 clearTimeout(timer);
 if (!paused && !reducedMotion.matches && !hovering && !focused && visible && !document.hidden)
  timer=setTimeout(()=>{showSlide(current+1,true);schedule();},8000);
}
function choose(i){showSlide(i,true);schedule();}
document.querySelector('#prev').addEventListener('click',()=>choose(current-1));
document.querySelector('#next').addEventListener('click',()=>choose(current+1));
document.querySelectorAll('[data-slide]').forEach(btn=>btn.addEventListener('click',()=>choose(Number(btn.dataset.slide))));
toggle.addEventListener('click',()=>{paused=!paused;updateToggle();schedule();});
hero.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovering=true;schedule();}});
hero.addEventListener('pointerleave',()=>{hovering=false;schedule();});
hero.addEventListener('focusin',()=>{focused=true;schedule();});
hero.addEventListener('focusout',e=>{focused=hero.contains(e.relatedTarget);schedule();});
document.addEventListener('visibilitychange',schedule);
if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();},{threshold:0.2}).observe(hero);
reducedMotion.addEventListener('change',()=>{paused=reducedMotion.matches;updateToggle();schedule();});
slides.slice(1).forEach(slide=>{const preload=new Image();preload.src=slide.img;});
showSlide(0);updateToggle();schedule();
// Display full-size gallery photos in a native modal.
const lightbox=document.querySelector('#lightbox');
document.querySelectorAll('[data-image]').forEach(btn=>btn.addEventListener('click',()=>{const img=document.querySelector('#large-image');img.src=btn.dataset.image;img.alt=btn.querySelector('img').alt;document.querySelector('#image-caption').textContent=btn.dataset.caption;lightbox.showModal();}));
document.querySelector('#close-gallery').addEventListener('click',()=>lightbox.close());
lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close();});
document.querySelector('#year').textContent=new Date().getFullYear();
