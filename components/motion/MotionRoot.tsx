'use client';

import { ReactNode, useEffect } from 'react';
import gsap from 'gsap';
import Lenis from 'lenis';

const LINK_SEL = 'a, button, .chip, .size-btn, .card, select, .link-more, .logo';
const ROW_SEL = '.row';
const ZOOM_SEL = '.zoom-hint';

type Mode = 'default' | 'link' | 'hidden' | 'drag';

/**
 * Lenis smooth scroll (desktop) + FORMA's mono "[ ]" bracket cursor.
 * Lookbook drag state is fed in via forma:drag-start/-end/-skew CustomEvents
 * so this component stays decoupled from the Draggable instance.
 */
export default function MotionRoot({ children }: { children: ReactNode }) {
  useEffect(() => {
    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    const noMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    let lenis: Lenis | null = null;
    if (fine && !noMotion) {
      lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, touchMultiplier: 1, autoRaf: false });
      const raf = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    let cleanupCursor = () => {};
    if (fine && !noMotion) {
      const dot = document.createElement('div');
      dot.id = 'cur-dot';
      const ring = document.createElement('div');
      ring.id = 'cur-ring';
      const bl = document.createElement('div');
      bl.id = 'cur-bl';
      bl.textContent = '[';
      const br = document.createElement('div');
      br.id = 'cur-br';
      br.textContent = ']';
      const plus = document.createElement('div');
      plus.id = 'cur-plus';
      plus.textContent = '+';
      const drag = document.createElement('div');
      drag.id = 'cur-drag';
      drag.textContent = 'DRAG';
      document.body.append(dot, ring, bl, br, plus, drag);
      document.body.classList.add('cur-on');

      let mx = innerWidth / 2,
        my = innerHeight / 2,
        rx = mx,
        ry = my,
        mode: Mode = 'default',
        dragAngle = 0;

      const onMove = (e: MouseEvent) => {
        mx = e.clientX;
        my = e.clientY;
        dot.style.transform = `translate(${mx - 3}px,${my - 3}px)`;
        plus.style.transform = `translate(${mx - 6}px,${my - 9}px)`;
        drag.style.transform = `translate(${mx - 26}px,${my - 11}px) rotate(${-dragAngle}deg)`;
      };
      addEventListener('mousemove', onMove);

      const loop = () => {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        ring.style.transform = `translate(${rx - 19}px,${ry - 19}px)`;
      };
      gsap.ticker.add(loop);

      const setMode = (next: Mode) => {
        if (mode === next) return;
        mode = next;
        ring.classList.toggle('hide', mode !== 'default');
        dot.classList.toggle('hide', mode === 'hidden' || mode === 'drag');
        bl.classList.toggle('show', mode === 'link');
        br.classList.toggle('show', mode === 'link');
        drag.classList.toggle('show', mode === 'drag');
        if (mode !== 'link') plus.classList.remove('show');
      };

      const hugTarget = (target: Element) => {
        const r = target.getBoundingClientRect();
        const pad = 6;
        gsap.to(bl, {
          left: r.left - pad,
          top: r.top - pad,
          height: r.height + pad * 2,
          duration: 0.25,
          ease: 'power3.out',
        });
        gsap.to(br, {
          left: r.right + pad - 14,
          top: r.top - pad,
          height: r.height + pad * 2,
          duration: 0.25,
          ease: 'power3.out',
        });
        plus.classList.toggle('show', !!target.closest(ZOOM_SEL));
      };

      const over = (e: MouseEvent) => {
        const t = e.target as Element;
        if (t.closest?.(ROW_SEL)) {
          setMode('hidden');
          return;
        }
        const link = t.closest?.(LINK_SEL);
        if (link) {
          setMode('link');
          hugTarget(link);
        }
      };
      const out = (e: MouseEvent) => {
        const t = e.target as Element;
        const related = e.relatedTarget as Element | null;
        if (t.closest?.(ROW_SEL) || t.closest?.(LINK_SEL)) {
          if (!related?.closest?.(LINK_SEL) && !related?.closest?.(ROW_SEL)) {
            setMode('default');
          }
        }
      };
      document.addEventListener('mouseover', over);
      document.addEventListener('mouseout', out);

      const onDragStart = () => setMode('drag');
      const onDragEnd = () => setMode('default');
      const onDragSkew = (e: Event) => {
        dragAngle = (e as CustomEvent<number>).detail ?? 0;
      };
      addEventListener('forma:drag-start', onDragStart);
      addEventListener('forma:drag-end', onDragEnd);
      addEventListener('forma:drag-skew', onDragSkew);

      cleanupCursor = () => {
        gsap.ticker.remove(loop);
        removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseover', over);
        document.removeEventListener('mouseout', out);
        removeEventListener('forma:drag-start', onDragStart);
        removeEventListener('forma:drag-end', onDragEnd);
        removeEventListener('forma:drag-skew', onDragSkew);
        dot.remove();
        ring.remove();
        bl.remove();
        br.remove();
        plus.remove();
        drag.remove();
        document.body.classList.remove('cur-on');
      };
    }

    return () => {
      lenis?.destroy();
      cleanupCursor();
    };
  }, []);

  return <>{children}</>;
}
