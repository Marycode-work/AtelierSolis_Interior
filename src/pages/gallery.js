import gsap from 'gsap';
import { mountSiteChrome } from '../components/layout.js';
import { initProjectModal } from '../components/projectModal.js';
import { initEditorialAnimations, cleanupScrollTriggers } from '../utils/animations.js';
import { PROJECTS } from '../data/projects.js';

mountSiteChrome('gallery', { overDarkHero: false, showSoundToggle: false });
initProjectModal();

const grid = document.getElementById('gallery-grid');
const countLabel = document.getElementById('gallery-count');

function renderGallery(filter = 'All') {
  const list = filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);
  if (countLabel) {
    countLabel.textContent = `SHOWING ${String(list.length).padStart(2, '0')} SAMPLE PROJECT${
      list.length === 1 ? '' : 'S'
    }`;
  }

  if (!grid) return;
  grid.innerHTML = list
    .map(
      (project) => `
      <article class="gallery-item ${filter === 'All' ? project.gallerySpan : ''}">
        <div class="gallery-item__media">
          <span class="project-card__badge">${project.index} · Sample</span>
          <img src="${project.image}" alt="${project.title} — ${project.category}" loading="lazy" />
        </div>
        <div class="project-card__meta">
          <span>${project.category}</span>
          <span>${project.location}</span>
        </div>
        <h2 class="project-card__title">${project.title}</h2>
        <p class="body-text">${project.summary}</p>
        <div class="project-card__footer">
          <span class="font-mono" style="font-size:0.68rem; color:var(--text-warm-grey); letter-spacing:0.12em;">
            ${project.materials}
          </span>
          <button type="button" class="editorial-link" data-open-project="${project.id}">
            <span>View Project</span>
            <span class="arrow">→</span>
          </button>
        </div>
      </article>
    `
    )
    .join('');

  gsap.fromTo(
    grid.querySelectorAll('.gallery-item'),
    { y: 24, opacity: 0 },
    { y: 0, opacity: 1, stagger: 0.08, duration: 0.75, ease: 'power3.out' }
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
window.addEventListener('beforeunload', cleanupScrollTriggers);
