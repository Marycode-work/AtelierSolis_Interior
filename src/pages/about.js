import { mountSiteChrome } from '../components/layout.js';
import { initEditorialAnimations, cleanupScrollTriggers } from '../utils/animations.js';

mountSiteChrome('about', { overDarkHero: false, showSoundToggle: false });
initEditorialAnimations();

window.addEventListener('beforeunload', cleanupScrollTriggers);
