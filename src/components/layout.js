import gsap from 'gsap';
import { AGENCY_INFO } from '../data/projects.js';

const NAV_ITEMS = [
  { key: 'home', label: 'Home', href: '/index.html', num: '01' },
  { key: 'about', label: 'About', href: '/about.html', num: '02' },
  { key: 'gallery', label: 'Gallery', href: '/gallery.html', num: '03' },
  { key: 'contact', label: 'Contact', href: '/contact.html', num: '04' },
];

export function mountSiteChrome(activePage = 'home', options = {}) {
  const { overDarkHero = false, showSoundToggle = false } = options;

  // 1. Page transition curtain
  const curtain = document.createElement('div');
  curtain.className = 'page-curtain';
  curtain.innerHTML = `<div class="page-curtain__label">${AGENCY_INFO.name}</div>`;
  document.body.appendChild(curtain);

  // Reveal current page by lifting curtain if coming from internal link
  if (sessionStorage.getItem('solis_transitioning') === '1') {
    sessionStorage.removeItem('solis_transitioning');
    gsap.set(curtain, { yPercent: 0 });
    gsap.set(curtain.querySelector('.page-curtain__label'), { opacity: 1 });
    gsap.to(curtain, {
      yPercent: -100,
      duration: 0.9,
      ease: 'power3.inOut',
      delay: 0.08,
    });
  }

  // 2. Header
  const headerMount = document.getElementById('site-header');
  if (headerMount) {
    headerMount.className = `site-header ${overDarkHero ? 'site-header--hero' : 'site-header--solid'}`;
    headerMount.innerHTML = `
      <a href="/index.html" class="site-logo" data-nav-link>
        <span class="site-logo__mark">${AGENCY_INFO.name}</span>
        <span class="site-logo__sub">Interior Architecture</span>
      </a>

      <nav class="site-nav" aria-label="Primary Navigation">
        ${NAV_ITEMS.map(
          (item) =>
            `<a href="${item.href}" class="site-nav__link ${
              activePage === item.key ? 'is-active' : ''
            }" data-nav-link>${item.label}</a>`
        ).join('')}
      </nav>

      <div class="header-controls">
        ${
          showSoundToggle
            ? `<button type="button" class="sound-toggle" id="header-sound-toggle" aria-label="Toggle ambient gallery sound">
                 <span class="sound-bars"><i></i><i></i><i></i></span>
                 <span class="sound-toggle__text">Sound Off</span>
               </button>`
            : ''
        }
        <button type="button" class="menu-toggle" id="mobile-menu-open" aria-expanded="false" aria-controls="mobile-nav">
          <span>Menu</span>
          <span class="menu-toggle__lines" aria-hidden="true"><span></span><span></span></span>
        </button>
      </div>
    `;

    const syncHeaderHeight = () => {
      document.documentElement.style.setProperty('--header-h', `${headerMount.offsetHeight}px`);
    };
    syncHeaderHeight();
    window.addEventListener('resize', syncHeaderHeight);
  }

  // 3. Fullscreen Mobile Navigation Drawer
  const mobileNav = document.createElement('div');
  mobileNav.id = 'mobile-nav';
  mobileNav.className = 'mobile-nav';
  mobileNav.setAttribute('aria-hidden', 'true');
  mobileNav.innerHTML = `
    <div class="mobile-nav__header">
      <div class="site-logo">
        <span class="site-logo__mark">${AGENCY_INFO.name}</span>
        <span class="site-logo__sub">Interior Architecture</span>
      </div>
      <button type="button" class="editorial-link" id="mobile-menu-close" style="border-color: rgba(250,248,244,0.3);">
        Close ✕
      </button>
    </div>

    <div class="mobile-nav__links">
      ${NAV_ITEMS.map(
        (item) => `
          <a href="${item.href}" class="mobile-nav__link ${activePage === item.key ? 'is-active' : ''}" data-nav-link>
            <span class="mobile-nav__num">${item.num}</span>
            <span>${item.label}</span>
          </a>
        `
      ).join('')}
    </div>

    <div class="mobile-nav__footer">
      <span>${AGENCY_INFO.email}</span>
      <span>${AGENCY_INFO.phone}</span>
    </div>
  `;
  document.body.appendChild(mobileNav);

  // Mobile Menu GSAP open/close
  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');

  const toggleMenu = (open) => {
    mobileNav.classList.toggle('is-open', open);
    mobileNav.setAttribute('aria-hidden', String(!open));
    openBtn?.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('is-locked', open);

    if (open) {
      gsap.to(mobileNav, {
        clipPath: 'inset(0 0 0% 0)',
        duration: 0.75,
        ease: 'power4.inOut',
      });
      gsap.fromTo(
        mobileNav.querySelectorAll('.mobile-nav__link'),
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.65, delay: 0.2, ease: 'power3.out' }
      );
    } else {
      gsap.to(mobileNav, {
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.6,
        ease: 'power3.inOut',
      });
    }
  };

  openBtn?.addEventListener('click', () => toggleMenu(true));
  closeBtn?.addEventListener('click', () => toggleMenu(false));

  // Header transparency transition on scroll over hero
  if (overDarkHero && headerMount) {
    const onScroll = () => {
      const hero = document.getElementById('hero-section');
      const threshold = hero ? hero.offsetHeight - 90 : window.innerHeight * 0.75;
      headerMount.classList.toggle('is-scrolled', window.scrollY > threshold);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 4. Footer
  const footerMount = document.getElementById('site-footer');
  if (footerMount) {
    footerMount.className = 'site-footer';
    footerMount.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="site-logo">
              <span class="site-logo__mark">${AGENCY_INFO.name}</span>
              <span class="site-logo__sub">${AGENCY_INFO.tagline}</span>
            </div>
            <p class="footer-brand__desc">
              A contemporary interior design and architectural studio crafting serene residences,
              cultural sanctuaries, and bespoke sculptural spaces shaped by mineral permanence and light.
            </p>
          </div>

          <div>
            <h3 class="footer-col__title">Navigation</h3>
            <ul class="footer-links">
              ${NAV_ITEMS.map((item) => `<li><a href="${item.href}" data-nav-link>${item.label}</a></li>`).join('')}
            </ul>
          </div>

          <div>
            <h3 class="footer-col__title">Inquiries</h3>
            <ul class="footer-links">
              <li><a href="mailto:${AGENCY_INFO.email}">${AGENCY_INFO.email}</a></li>
              <li><span>${AGENCY_INFO.phone}</span></li>
              <li><span>${AGENCY_INFO.address}</span></li>
            </ul>
          </div>

          <div>
            <h3 class="footer-col__title">Social Channels</h3>
            <ul class="footer-links">
              <li><a href="/contact.html" data-nav-link aria-label="Instagram inquiry">Instagram</a></li>
              <li><a href="/gallery.html" data-nav-link aria-label="Pinterest monograph">Pinterest</a></li>
              <li><a href="/about.html" data-nav-link aria-label="LinkedIn studio profile">LinkedIn</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>${AGENCY_INFO.copyright}</span>
          <span>New York · Milan · Zurich</span>
        </div>
      </div>
    `;
  }

  // 5. Smooth GSAP Page Transition on internal links (delegated so modal links work too)
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[data-nav-link]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#')) return;

    const currentPath = window.location.pathname.endsWith('/')
      ? '/index.html'
      : window.location.pathname;
    if (currentPath === href) {
      e.preventDefault();
      if (mobileNav.classList.contains('is-open')) toggleMenu(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    e.preventDefault();
    if (mobileNav.classList.contains('is-open')) {
      mobileNav.classList.remove('is-open');
      document.body.classList.remove('is-locked');
    }

    sessionStorage.setItem('solis_transitioning', '1');
    gsap.set(curtain, { yPercent: 100 });
    gsap.to(curtain, {
      yPercent: 0,
      duration: 0.65,
      ease: 'power3.inOut',
      onComplete: () => {
        window.location.href = href;
      },
    });
    gsap.to(curtain.querySelector('.page-curtain__label'), {
      opacity: 1,
      duration: 0.4,
      delay: 0.2,
    });
  });
}
