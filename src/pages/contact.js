import { mountSiteChrome } from '../components/layout.js';
import { initEditorialAnimations, cleanupScrollTriggers } from '../utils/animations.js';
import { AGENCY_INFO } from '../data/projects.js';

mountSiteChrome('contact', { overDarkHero: false, showSoundToggle: false });
initEditorialAnimations();

// Populate studio contact placeholders
document.getElementById('sidebar-email').textContent = AGENCY_INFO.emailPlaceholder;
document.getElementById('sidebar-phone').textContent = AGENCY_INFO.phonePlaceholder;
document.getElementById('sidebar-address').textContent = AGENCY_INFO.addressPlaceholder;
document.getElementById('sidebar-hours').textContent = AGENCY_INFO.hoursPlaceholder;

/**
 * Configure a real form endpoint (e.g. Formspree, Netlify Forms, or studio API)
 * before going live. When left empty, the form validates inputs strictly and
 * informs the visitor honestly that no backend service is connected yet.
 */
const FORM_ENDPOINT = '';

const form = document.getElementById('contact-form');
const feedbackEl = document.getElementById('form-feedback');
const submitBtn = document.getElementById('contact-submit-btn');

const fields = {
  name: {
    input: document.getElementById('contact-name'),
    wrap: document.getElementById('field-name'),
    error: document.getElementById('error-name'),
    validate: (v) => (v.trim().length >= 2 ? '' : 'Please enter your full name (at least 2 characters).'),
  },
  email: {
    input: document.getElementById('contact-email'),
    wrap: document.getElementById('field-email'),
    error: document.getElementById('error-email'),
    validate: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.',
  },
  phone: {
    input: document.getElementById('contact-phone'),
    wrap: document.getElementById('field-phone'),
    error: document.getElementById('error-phone'),
    validate: (v) =>
      v.replace(/[^\d]/g, '').length >= 7 ? '' : 'Please enter a valid phone number (at least 7 digits).',
  },
  type: {
    input: document.getElementById('contact-type'),
    wrap: document.getElementById('field-type'),
    error: document.getElementById('error-type'),
    validate: (v) => (v.trim() !== '' ? '' : 'Please select a project type.'),
  },
  message: {
    input: document.getElementById('contact-message'),
    wrap: document.getElementById('field-message'),
    error: document.getElementById('error-message'),
    validate: (v) =>
      v.trim().length >= 15
        ? ''
        : 'Please share a brief overview of your project (at least 15 characters).',
  },
};

function validateField(key) {
  const f = fields[key];
  const msg = f.validate(f.input.value);
  f.wrap.classList.toggle('has-error', Boolean(msg));
  f.error.textContent = msg;
  return !msg;
}

Object.keys(fields).forEach((key) => {
  fields[key].input.addEventListener('blur', () => validateField(key));
  fields[key].input.addEventListener('input', () => {
    if (fields[key].wrap.classList.contains('has-error')) {
      validateField(key);
    }
  });
});

function showFeedback(type, htmlContent) {
  feedbackEl.className = `form-feedback is-visible form-feedback--${type}`;
  feedbackEl.innerHTML = htmlContent;
}

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  feedbackEl.className = 'form-feedback';
  feedbackEl.innerHTML = '';

  const allValid = Object.keys(fields).map(validateField).every(Boolean);
  if (!allValid) {
    showFeedback(
      'error',
      '<strong>Validation Error:</strong> Please review the highlighted fields above before submitting.'
    );
    return;
  }

  const payload = {
    name: fields.name.input.value.trim(),
    email: fields.email.input.value.trim(),
    phone: fields.phone.input.value.trim(),
    projectType: fields.type.input.value,
    message: fields.message.input.value.trim(),
  };

  if (!FORM_ENDPOINT) {
    const mailtoSubject = encodeURIComponent(`Studio Inquiry — ${payload.projectType}`);
    const mailtoBody = encodeURIComponent(
      `Name: ${payload.name}\nEmail: ${payload.email}\nPhone: ${payload.phone}\nScope: ${payload.projectType}\n\n${payload.message}`
    );
    showFeedback(
      'info',
      `<strong>Validation Passed — Form Service Not Connected:</strong> Your inputs are valid,
       however no live backend form endpoint is connected in this demo yet (to avoid faking a submission).
       Connect a real endpoint in <code>src/pages/contact.js</code>, or
       <a href="mailto:studio@ateliersolis.example?subject=${mailtoSubject}&body=${mailtoBody}" class="editorial-link" style="margin-left:0.35rem;">open an email draft →</a>`
    );
    return;
  }

  try {
    submitBtn.disabled = true;
    const res = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`Server responded with status ${res.status}`);
    }

    showFeedback(
      'info',
      '<strong>Inquiry Received:</strong> Thank you. Our studio principals will review your project brief and respond shortly.'
    );
    form.reset();
  } catch (err) {
    showFeedback(
      'error',
      `<strong>Submission Failed:</strong> Unable to transmit your inquiry (${err.message}). Please verify your connection or reach us directly via email.`
    );
  } finally {
    submitBtn.disabled = false;
  }
});

window.addEventListener('beforeunload', cleanupScrollTriggers);
