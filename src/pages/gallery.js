import gsap from 'gsap';
import { mountSiteChrome } from '../components/layout.js';
import { initProjectModal } from '../components/projectModal.js';
import { initArcGallery } from '../components/arcGallery.js';
import { initEditorialAnimations, cleanupScrollTriggers } from '../utils/animations.js';
import { PROJECTS } from '../data/projects.js';

mountSiteChrome('gallery', { overDarkHero: false, showSoundToggle: false });
initProjectModal();
const cleanupArcGallery = initArcGallery();

const grid = document.getElementById('gallery-grid');
const countLabel = document.getElementById('gallery-count');

function renderGallery(filter = 'All') {
  const list = filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);
  if (countLabel) {
    countLabel.textContent = `SHOWING ${String(list.length).padStart(2, '0')} SELECTED WORK${
      list.length === 1 ? '' : 'S'
    }`;
  }

  if (!grid) return;
  const colCount = list.length <= 1 ? '1' : list.length === 2 ? '2' : '3';
  grid.dataset.cols = colCount;

  grid.innerHTML = list
    .map(
      (project) => `
      <article class="masonry-card ${project.masonryRatio || ''}" data-open-project="${project.id}">
        <div class="masonry-card__media">
          <span class="project-card__badge">${project.index} · ${project.year}</span>
          <img src="${project.image}" alt="${project.title} — ${project.category}" loading="lazy" />
        </div>
        <div class="masonry-card__body">
          <div class="masonry-card__meta">
            <span>${project.category}</span>
            <span>${project.location}</span>
          </div>
          <div class="masonry-card__row">
            <h3 class="masonry-card__title">${project.title}</h3>
            <button type="button" class="editorial-link masonry-card__btn" data-open-project="${project.id}">
              <span>View</span>
              <span class="arrow">→</span>
            </button>
          </div>
          <p class="masonry-card__materials">${project.materials}</p>
        </div>
      </article>
    `
    )
    .join('');

  gsap.fromTo(
    grid.querySelectorAll('.masonry-card'),
    { y: 18, opacity: 0 },
    { y: 0, opacity: 1, stagger: 0.06, duration: 0.65, ease: 'power3.out' }
  );
}

renderGallery('All');

document.querySelectorAll('.filter-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    renderGallery(btn.dataset.filter || 'All');
  });
});

initEditorialAnimations();
window.addEventListener('beforeunload', () => {
  cleanupArcGallery();
  cleanupScrollTriggers();
});
