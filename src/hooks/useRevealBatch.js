import { useEffect } from 'react';

/**
 * Observes elements matching `selector` inside `containerRef` and adds
 * `.is-revealed` with staggered transition delays once they enter the viewport.
 */
export default function useRevealBatch(containerRef, selector, staggerMs = 100) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return undefined;

    const items = Array.from(root.querySelectorAll(selector));
    if (items.length === 0) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      items.forEach((el) => el.classList.add('is-revealed'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => entry.target);

        entering.forEach((el, idx) => {
          el.style.transitionDelay = `${idx * staggerMs}ms`;
          el.classList.add('is-revealed');
          observer.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    items.forEach((el) => {
      if (!el.classList.contains('is-revealed')) {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [containerRef, selector, staggerMs]);
}
