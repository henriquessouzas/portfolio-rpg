import { useEffect, useState } from 'react';

/** True when the visitor uses a mouse-like pointer and has not asked for reduced motion. */
export function prefersRichPointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Magnetic pull: the element drifts a little toward the cursor while hovered
 * and springs back on leave. Writes --mx / --my, which CSS turns into `translate`.
 */
export function useMagnetic<T extends HTMLElement>(strength = 0.22) {
  // A callback ref (state) so listeners follow the element across remounts.
  const [el, ref] = useState<T | null>(null);
  useEffect(() => {
    if (!el || !prefersRichPointer()) return;
    const move = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      el.style.setProperty('--mx', `${(dx * strength).toFixed(1)}px`);
      el.style.setProperty('--my', `${(dy * strength).toFixed(1)}px`);
    };
    const leave = () => {
      el.style.setProperty('--mx', '0px');
      el.style.setProperty('--my', '0px');
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [el, strength]);
  return ref;
}

/**
 * Tilt + spotlight for every `[data-tilt]` card inside the returned container.
 * One delegated listener; each card gets --rx / --ry (tilt, degrees) and
 * --sx / --sy (spotlight position, %) while the pointer is over it.
 */
export function useTiltCards<T extends HTMLElement>(maxDeg = 7) {
  const [root, ref] = useState<T | null>(null);
  useEffect(() => {
    if (!root || !prefersRichPointer()) return;
    let active: HTMLElement | null = null;
    const reset = (card: HTMLElement) => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.removeAttribute('data-tilting');
    };
    const move = (event: PointerEvent) => {
      const card = (event.target as Element | null)?.closest<HTMLElement>('[data-tilt]');
      if (active && active !== card) reset(active);
      active = card && root.contains(card) ? card : null;
      if (!active) return;
      const box = active.getBoundingClientRect();
      const px = (event.clientX - box.left) / box.width;
      const py = (event.clientY - box.top) / box.height;
      active.setAttribute('data-tilting', '');
      active.style.setProperty('--ry', `${((px - 0.5) * 2 * maxDeg).toFixed(2)}deg`);
      active.style.setProperty('--rx', `${((0.5 - py) * 2 * maxDeg).toFixed(2)}deg`);
      active.style.setProperty('--sx', `${(px * 100).toFixed(1)}%`);
      active.style.setProperty('--sy', `${(py * 100).toFixed(1)}%`);
    };
    const leave = () => {
      if (active) reset(active);
      active = null;
    };
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerleave', leave);
    return () => {
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', leave);
    };
  }, [root, maxDeg]);
  return ref;
}

/**
 * Reveals `[data-reveal]` elements as they scroll into view. Re-scans when
 * `key` changes (a new screen mounted). Content stays visible without JS,
 * because the hidden state only applies under `html.reveal-ready`.
 */
export function useScrollReveal(key: unknown) {
  useEffect(() => {
    const html = document.documentElement;
    if (!('IntersectionObserver' in window)) return;
    html.classList.add('reveal-ready');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    document.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [key]);
}

/** True once the page has scrolled past `threshold` pixels. */
export function useScrolledPast(threshold: number) {
  const [past, setPast] = useState(() => typeof window !== 'undefined' && window.scrollY > threshold);
  useEffect(() => {
    let frame = 0;
    const check = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setPast(window.scrollY > threshold));
    };
    window.addEventListener('scroll', check, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', check);
    };
  }, [threshold]);
  return past;
}

/** Smooth scroll to the top, or a jump when motion is reduced. */
export function scrollToTop() {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
}
