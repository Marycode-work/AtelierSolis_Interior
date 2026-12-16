import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountSiteChrome } from '../components/layout.js';
import { initProjectModal } from '../components/projectModal.js';
import { initEditorialAnimations, cleanupScrollTriggers } from '../utils/animations.js';
import { HeroExperience } from '../three/HeroExperience.js';
import { AmbientAudio } from '../three/AmbientAudio.js';
import { PROJECTS, PILLARS, TESTIMONIALS, HERO_OBJECTS } from '../data/projects.js';

gsap.registerPlugin(ScrollTrigger);

mountSiteChrome('home', { overDarkHero: true, showSoundToggle: true });
initProjectModal();

const audio = new AmbientAudio();
const soundBtn = document.getElementById('header-sound-toggle');

function updateSoundUI(playing) {
  if (!soundBtn) return;
  soundBtn.classList.toggle('is-playing', playing);
  const label = soundBtn.querySelector('.sound-toggle__text');
  if (label) label.textContent = playing ? 'Sound On' : 'Sound Off';
}

soundBtn?.addEventListener('click', () => {
  const playing = audio.toggle();
  updateSoundUI(playing);
});

// =========================================================================
// 1. RENDER HOMEPAGE SECTIONS (Selected Works, Pillars, Testimonials)
// =========================================================================

const worksGrid = document.getElementById('selected-works-grid');
const COMPACT_SPANS = [
  'works-card--span-6',
  'works-card--span-6',
  'works-card--span-5',
  'works-card--span-7',
  'works-card--span-6',
  'works-card--span-6',
];

function renderSelectedWorks(filter = 'All', animate = false) {
  if (!worksGrid) return;
  const list =
    filter === 'All' ? PROJECTS.slice(0, 6) : PROJECTS.filter((p) => p.category === filter);

  worksGrid.innerHTML = list
    .map((project, i) => {
      const spanClass = filter === 'All' ? COMPACT_SPANS[i] || 'works-card--span-6' : 'works-card--span-6';
      return `
      <article class="works-card ${spanClass}" data-open-project="${project.id}">
        <img src="${project.image}" alt="${project.title} — ${project.category}" loading="lazy" />
        <div class="works-card__scrim"></div>
        <div class="works-card__overlay">
          <div>
            <span class="works-card__cat">${project.category}</span>
            <h3 class="works-card__title">${project.title}</h3>
            <span class="works-card__loc">${project.location}</span>
          </div>
          <button type="button" class="works-card__btn" data-open-project="${project.id}">
            <span>View Project</span>
            <span class="works-circle-arrow works-circle-arrow--light">→</span>
          </button>
        </div>
      </article>
    `;
    })
    .join('');

  if (animate) {
    gsap.fromTo(
      worksGrid.querySelectorAll('.works-card'),
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, stagger: 0.06, duration: 0.55, ease: 'power3.out' }
    );
  }
}

renderSelectedWorks('All', false);

document.querySelectorAll('[data-works-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-works-filter]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    renderSelectedWorks(btn.dataset.worksFilter || 'All', true);
  });
});

const pillarsList = document.getElementById('pillars-list');
if (pillarsList) {
  pillarsList.innerHTML = PILLARS.map(
    (p) => `
      <div class="pillar-row" data-stagger-item>
        <span class="pillar-row__num">${p.num}</span>
        <h3 class="pillar-row__title">${p.title}</h3>
        <p class="body-text pillar-row__desc">${p.desc}</p>
      </div>
    `
  ).join('');
}

// Testimonial Slider
let activeTestimonial = 0;
const quoteEl = document.getElementById('testimonial-quote');
const clientEl = document.getElementById('testimonial-client');
const projectEl = document.getElementById('testimonial-project');
const indexEl = document.getElementById('testimonial-index');

function renderTestimonial(idx, animate = true) {
  const item = TESTIMONIALS[idx];
  if (!item || !quoteEl) return;

  if (!animate) {
    quoteEl.textContent = item.quote;
    clientEl.textContent = item.client;
    projectEl.textContent = item.project;
    indexEl.textContent = item.index;
    return;
  }

  gsap.to([quoteEl, clientEl, projectEl], {
    opacity: 0,
    y: -12,
    duration: 0.28,
    ease: 'power2.in',
    onComplete: () => {
      quoteEl.textContent = item.quote;
      clientEl.textContent = item.client;
      projectEl.textContent = item.project;
      indexEl.textContent = item.index;
      gsap.fromTo(
        [quoteEl, clientEl, projectEl],
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power3.out' }
      );
    },
  });
}

renderTestimonial(0, false);

document.getElementById('testimonial-prev')?.addEventListener('click', () => {
  activeTestimonial = (activeTestimonial - 1 + TESTIMONIALS.length) % TESTIMONIALS.length;
  renderTestimonial(activeTestimonial, true);
});

document.getElementById('testimonial-next')?.addEventListener('click', () => {
  activeTestimonial = (activeTestimonial + 1) % TESTIMONIALS.length;
  renderTestimonial(activeTestimonial, true);
});

// =========================================================================
// 2. IMMERSIVE 3D HERO + PRELOADER ENTRY TIMELINE
// =========================================================================

const canvasWrap = document.getElementById('hero-canvas-wrap');
const compassNeedle = document.getElementById('compass-needle');
const compassDeg = document.getElementById('compass-deg');
const inspector = document.getElementById('hero-inspector');
const pills = document.querySelectorAll('.hero-pill');

function openInspector(id) {
  const data = HERO_OBJECTS.find((o) => o.id === id);
  if (!data) return;

  pills.forEach((btn) => btn.classList.toggle('is-active', btn.dataset.focus === id));

  if (id === 'overview') {
    inspector?.classList.remove('is-open');
    return;
  }

  document.getElementById('inspector-code').textContent = data.code;
  document.getElementById('inspector-title').textContent = data.title;
  document.getElementById('inspector-copy').textContent = data.description;
  document.getElementById('inspector-specs').innerHTML = data.specs
    .map((s) => `<span>${s}</span>`)
    .join('');
  inspector?.classList.add('is-open');
}

let hero3D = null;
if (canvasWrap) {
  hero3D = new HeroExperience(canvasWrap, {
    onAngleChange: (deg) => {
      if (compassDeg) compassDeg.textContent = `${String(deg).padStart(3, '0')}°`;
      if (compassNeedle) compassNeedle.style.transform = `rotate(${deg}deg)`;
    },
    onObjectSelect: (id) => {
      openInspector(id);
    },
  });
}

pills.forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.focus;
    hero3D?.focusObject(id);
    openInspector(id);
  });
});

document.getElementById('inspector-close')?.addEventListener('click', () => {
  hero3D?.focusObject('overview');
  openInspector('overview');
});

// Preloader Progress & Entry Sequence
const preloader = document.getElementById('preloader');
const preloaderFill = document.getElementById('preloader-fill');
const preloaderPercent = document.getElementById('preloader-percent');
const preloaderActions = document.getElementById('preloader-actions');

const progressObj = { val: 0 };
gsap.to(progressObj, {
  val: 100,
  duration: 1.55,
  ease: 'power2.inOut',
  onUpdate: () => {
    const v = Math.round(progressObj.val);
    if (preloaderPercent) preloaderPercent.textContent = String(v).padStart(3, '0');
    if (preloaderFill) preloaderFill.style.transform = `scaleX(${v / 100})`;
  },
  onComplete: () => {
    preloaderActions?.classList.add('is-ready');
  },
});

function dismissPreloader(withSound = false) {
  if (withSound) {
    audio.start();
    updateSoundUI(true);
  }

  document.body.classList.remove('is-locked');
  hero3D?.playIntro();

  gsap.to(preloader, {
    opacity: 0,
    duration: 0.9,
    ease: 'power3.inOut',
    onComplete: () => {
      preloader?.classList.add('is-hidden');
      if (preloader) preloader.style.display = 'none';
    },
  });

  // Hero introductory typography entrance
  gsap.fromTo(
    ['#hero-title', '#hero-desc', '.hero-3d__object-switcher', '.hero-3d__cta-col'],
    { y: 28, opacity: 0 },
    { y: 0, opacity: 1, stagger: 0.12, duration: 1.1, delay: 0.35, ease: 'power3.out' }
  );
}

document.getElementById('enter-with-sound')?.addEventListener('click', () => dismissPreloader(true));
document.getElementById('enter-silent')?.addEventListener('click', () => dismissPreloader(false));

// Smooth Hero-to-About transition on button click or scroll
document.getElementById('hero-explore-btn')?.addEventListener('click', () => {
  const aboutEl = document.getElementById('section-about');
  if (!aboutEl) return;
  const top = aboutEl.getBoundingClientRect().top + window.scrollY;
  const scrollState = { y: window.scrollY };
  gsap.to(scrollState, {
    y: top,
    duration: 1.25,
    ease: 'power3.inOut',
    onUpdate: () => window.scrollTo(0, scrollState.y),
  });
});

// Hero ScrollTrigger camera push-through + GPU pause when offscreen
ScrollTrigger.create({
  trigger: '#hero-section',
  start: 'top top',
  end: 'bottom top',
  scrub: true,
  onUpdate: (self) => {
    hero3D?.setScrollProgress(self.progress);
  },
  onLeave: () => hero3D?.setPaused(true),
  onEnterBack: () => hero3D?.setPaused(false),
});

initEditorialAnimations();

window.addEventListener('beforeunload', () => {
  hero3D?.dispose();
  cleanupScrollTriggers();
});
