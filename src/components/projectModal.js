import { PROJECTS } from '../data/projects.js';

export function initProjectModal() {
  const modal = document.createElement('div');
  modal.className = 'project-modal';
  modal.id = 'project-modal';
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="project-modal__panel" role="dialog" aria-modal="true" aria-labelledby="modal-project-title">
      <div class="project-modal__img">
        <img id="modal-project-img" src="" alt="" />
      </div>
      <div class="project-modal__body">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem;">
            <span class="eyebrow" id="modal-project-cat"></span>
            <button type="button" class="editorial-link" id="modal-close-btn">Close ✕</button>
          </div>
          <h3 class="display-md" id="modal-project-title" style="margin-bottom:1rem;"></h3>
          <p class="body-text" id="modal-project-summary" style="margin-bottom:1.75rem;"></p>
          <div style="border-top:1px solid var(--hairline); padding-top:1.1rem; display:grid; gap:0.65rem;">
            <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:0.68rem; letter-spacing:0.14em;">
              <span style="color:var(--text-warm-grey);">LOCATION</span>
              <span id="modal-project-location"></span>
            </div>
            <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:0.68rem; letter-spacing:0.14em;">
              <span style="color:var(--text-warm-grey);">SURFACE AREA</span>
              <span id="modal-project-area"></span>
            </div>
            <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:0.68rem; letter-spacing:0.14em;">
              <span style="color:var(--text-warm-grey);">PALETTE</span>
              <span id="modal-project-materials" style="text-align:right; max-width:60%;"></span>
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; padding-top:1.25rem; border-top:1px solid var(--hairline);">
          <span class="font-mono" style="font-size:0.66rem; letter-spacing:0.14em; color:var(--text-warm-grey);">ARCHITECTURAL MONOGRAPH</span>
          <a href="/contact.html" class="editorial-btn" data-nav-link><span>Inquire About Similar Work</span></a>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
  };

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.getElementById('modal-close-btn')?.addEventListener('click', closeModal);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-project]');
    if (!trigger) return;
    e.preventDefault();
    const project = PROJECTS.find((p) => p.id === trigger.dataset.openProject);
    if (!project) return;

    document.getElementById('modal-project-img').src = project.image;
    document.getElementById('modal-project-img').alt = project.title;
    document.getElementById('modal-project-cat').textContent = `${project.index} · ${project.category}`;
    document.getElementById('modal-project-title').textContent = project.title;
    document.getElementById('modal-project-summary').textContent = project.summary;
    document.getElementById('modal-project-location').textContent = project.location;
    document.getElementById('modal-project-area').textContent = project.area;
    document.getElementById('modal-project-materials').textContent = project.materials;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
  });
}
