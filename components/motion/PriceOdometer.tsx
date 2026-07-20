'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/** Mono price odometer: each digit rolls in its own overflow-hidden column (spec §6). */
export default function PriceOdometer({
  value,
  format,
}: {
  value: number;
  format: (n: number) => string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const prevRef = useRef<string | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const next = format(value);
    const prev = prevRef.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prev || reduced || prev.length !== next.length) {
      wrap.innerHTML = '';
      [...next].forEach((ch) => {
        const col = document.createElement('span');
        col.className = 'odo-col';
        col.textContent = ch;
        wrap.appendChild(col);
      });
      prevRef.current = next;
      return;
    }

    const cols = Array.from(wrap.children) as HTMLElement[];
    [...next].forEach((ch, i) => {
      const col = cols[i];
      if (!col || col.textContent === ch) return;
      gsap.to(col, {
        yPercent: -100,
        opacity: 0,
        duration: 0.22,
        delay: i * 0.03,
        ease: 'power3.in',
        onComplete: () => {
          col.textContent = ch;
          gsap.fromTo(
            col,
            { yPercent: 100, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.22, ease: 'power3.out' }
          );
        },
      });
    });
    prevRef.current = next;
  }, [value, format]);

  return <div className="odo" ref={wrapRef} aria-live="polite" />;
}
