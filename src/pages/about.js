import { mountSiteChrome } from '../components/layout.js';
import { initEditorialAnimations, cleanupScrollTriggers } from '../utils/animations.js';

mountSiteChrome('about', { overDarkHero: true, showSoundToggle: false });
initEditorialAnimations();

window.addEventListener('beforeunload', cleanupScrollTriggers);
