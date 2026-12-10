import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Splits elements marked with [data-split-lines] into masked line reveals,
 * animates [data-reveal] blocks, [data-curtain-reveal] image clips, and [data-parallax] depth.
 */
export function initEditorialAnimations() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    document.querySelectorAll('.reveal-curtain').forEach((el) => {
      el.style.display = 'none';
    });
    return;
  }

  // 1. Editorial text block reveals
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    const delay = Number(el.dataset.delay || 0);
    gsap.fromTo(
      el,
      { y: 36, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1.05,
        delay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      }
    );
  });

  // 2. Architectural Image Curtain Clip Reveals
  gsap.utils.toArray('.reveal-frame').forEach((frame) => {
    const curtain = frame.querySelector('.reveal-curtain');
    const img = frame.querySelector('img');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: frame,
        start: 'top 84%',
        once: true,
      },
    });

    if (curtain) {
      tl.to(curtain, {
        scaleY: 0,
        duration: 1.15,
        ease: 'power4.inOut',
      });
    }

    if (img) {
      tl.fromTo(
        img,
        { scale: 1.14 },
        { scale: 1.02, duration: 1.35, ease: 'power3.out' },
        0.1
      );
    }
  });

  // 3. Subtle Parallax Image Scrubbing
  gsap.utils.toArray('[data-parallax]').forEach((el) => {
    const speed = Number(el.dataset.parallax || -12);
    gsap.fromTo(
      el,
      { yPercent: -speed },
      {
        yPercent: speed,
        ease: 'none',
        scrollTrigger: {
          trigger: el.parentElement || el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  });

  // 4. Staggered Pillar / Process Rows
  gsap.utils.toArray('[data-stagger-group]').forEach((group) => {
    const items = group.querySelectorAll('[data-stagger-item]');
    if (!items.length) return;
    gsap.fromTo(
      items,
      { y: 26, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.1,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: group,
          start: 'top 82%',
          once: true,
        },
      }
    );
  });
}

export function cleanupScrollTriggers() {
  ScrollTrigger.getAll().forEach((st) => st.kill());
}
