// Shared scroll-reveal utility
// Replaces duplicated IntersectionObserver logic across components.
//
// Stagger is applied through the CSS custom property --reveal-delay
// (consumed by the transition in global.css / component styles), so the
// reveal stays a pure CSS transition — smoother than setTimeout timers
// and automatically disabled under prefers-reduced-motion.

interface RevealConfig {
  /** CSS selector for the elements to observe */
  selector: string;
  /** IntersectionObserver threshold */
  threshold?: number;
  /** IntersectionObserver rootMargin */
  rootMargin?: string;
  /** ms stagger delay multiplier (per column position) */
  staggerDelay?: number;
  /** Number of columns for stagger grouping, 0 = no stagger (reveal immediately) */
  staggerColumns?: number;
}

export function initReveal(configs: RevealConfig[]): void {
  configs.forEach((config) => {
    const {
      selector,
      threshold = 0.15,
      rootMargin = '0px 0px -10px 0px',
      staggerDelay = 150,
      staggerColumns = 3,
    } = config;

    const elements = Array.from(document.querySelectorAll<HTMLElement>(selector)).filter(
      (el) => !el.dataset.revealBound,
    );
    if (elements.length === 0) return;
    elements.forEach((el) => {
      el.dataset.revealBound = 'true';
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target as HTMLElement;
          const index = elements.indexOf(target);

          if (staggerColumns > 0) {
            const delay = (index % staggerColumns) * staggerDelay;
            target.style.setProperty('--reveal-delay', `${delay}ms`);
          }
          target.classList.add('reveal');

          observer.unobserve(target);
        });
      },
      { threshold, rootMargin },
    );

    elements.forEach((el) => observer.observe(el));
  });
}

/**
 * Auto-discover generic `.reveal-scroll` elements (about/now/career
 * sections) and reveal them on scroll. Safe to call repeatedly —
 * elements are bound only once (dataset.revealBound guard).
 */
export function initRevealScroll(): void {
  initReveal([
    { selector: '.reveal-scroll', staggerColumns: 0, threshold: 0.12 },
  ]);
}
