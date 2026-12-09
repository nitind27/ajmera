'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const REVEAL_SELECTOR = [
  '.section-title',
  '.stat-card',
  '.product-card',
  '.shop-card',
  '.home-cat-card',
  '.seo-card',
  '.export-country-card',
  '.adm-kpi',
].join(', ');

function animateCountUp(el) {
  if (!el || el.dataset.counted === '1') return;
  const raw = (el.textContent || '').trim();
  const match = raw.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) return;
  const [, prefix, numStr, suffix] = match;
  const target = parseFloat(numStr.replace(/,/g, ''));
  if (!Number.isFinite(target) || target <= 0) return;

  el.dataset.counted = '1';
  const hasComma = numStr.includes(',');
  const isFloat = numStr.includes('.');
  const duration = 900;
  const start = performance.now();

  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const cur = target * eased;
    const formatted = isFloat
      ? cur.toFixed(1)
      : hasComma
      ? Math.round(cur).toLocaleString('en-IN')
      : String(Math.round(cur));
    el.textContent = `${prefix}${formatted}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = raw;
  };
  requestAnimationFrame(step);
}

export default function MotionEnhancer() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const nodes = Array.from(document.querySelectorAll(REVEAL_SELECTOR));
    const statNums = Array.from(document.querySelectorAll('.stat-number'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (entry.target.classList.contains('stat-number')) {
              animateCountUp(entry.target);
            } else {
              entry.target.classList.add('is-revealed');
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    const viewH = window.innerHeight || 800;
    nodes.forEach((el, idx) => {
      if (el.dataset.revealBound === pathname) return;
      el.dataset.revealBound = pathname || '1';

      const rect = el.getBoundingClientRect();
      if (rect.top < viewH * 0.92) {
        el.classList.add('reveal-ready', 'is-revealed');
      } else {
        el.style.setProperty('--reveal-delay', `${(idx % 4) * 55}ms`);
        el.classList.add('reveal-ready');
        el.classList.remove('is-revealed');
        observer.observe(el);
      }
    });

    statNums.forEach((numEl) => {
      if (numEl.dataset.countBound === pathname) return;
      numEl.dataset.countBound = pathname || '1';
      const rect = numEl.getBoundingClientRect();
      if (rect.top < viewH * 0.92) animateCountUp(numEl);
      else observer.observe(numEl);
    });

    const failsafe = setTimeout(() => {
      nodes.forEach((el) => el.classList.add('is-revealed'));
    }, 1100);

    return () => {
      clearTimeout(failsafe);
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
