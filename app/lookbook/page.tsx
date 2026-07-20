'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { LOOKS } from '@/lib/data';
import TransitionLink from '@/components/motion/TransitionLink';

gsap.registerPlugin(Draggable, InertiaPlugin, ScrambleTextPlugin);

const pad2 = (n: number) => String(n).padStart(2, '0');

export default function LookbookPage() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    const counter = counterRef.current;
    if (!wrap || !track || !counter) return;

    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let currentIndex = 0;

    const setCounter = (i: number) => {
      i = gsap.utils.clamp(0, LOOKS.length - 1, i);
      if (i === currentIndex) return;
      const big = Math.abs(i - currentIndex) > 1;
      currentIndex = i;
      if (big && !reduced) {
        gsap.to(counter, {
          duration: 0.2,
          scrambleText: { text: pad2(i + 1), chars: '0123456789' },
        });
      } else {
        counter.textContent = pad2(i + 1);
      }
    };

    // ---- touch / coarse-pointer / reduced-motion: native scroll-snap fallback (§9-10) ----
    if (!fine || reduced) {
      const onScroll = () => {
        const w = track.children[0]?.clientWidth || 1;
        setCounter(Math.round(wrap.scrollLeft / w));
      };
      wrap.addEventListener('scroll', onScroll, { passive: true });
      return () => wrap.removeEventListener('scroll', onScroll);
    }

    // ---- fine pointer: GSAP Draggable with inertia + velocity skew + snap (spec §5) ----
    wrap.classList.add('dragmode');
    let lookWidth = track.children[0]?.clientWidth || 1;
    const onResize = () => {
      lookWidth = track.children[0]?.clientWidth || 1;
    };
    addEventListener('resize', onResize);

    const slides = Array.from(track.children) as HTMLElement[];
    const settleSkew = () => {
      gsap.to(track, { skewX: 0, duration: 0.6, ease: 'power3.out' });
      dispatchEvent(new CustomEvent('forma:drag-end'));
    };

    const [inst] = Draggable.create(track, {
      type: 'x',
      inertia: true,
      edgeResistance: 0.85,
      bounds: wrap,
      snap: gsap.utils.snap(lookWidth),
      onPress() {
        dispatchEvent(new CustomEvent('forma:drag-start'));
      },
      onDrag() {
        const skew = gsap.utils.clamp(-14, 14, this.deltaX * -0.6);
        gsap.to(track, { skewX: skew, duration: 0.4, ease: 'power3.out' });
        dispatchEvent(new CustomEvent('forma:drag-skew', { detail: skew }));
        track.dataset.x = String(Math.round(this.x));
        setCounter(Math.round(-this.x / lookWidth));
        if (Math.abs(this.deltaX) > 18) {
          const i = gsap.utils.clamp(0, slides.length - 1, Math.round(-this.x / lookWidth));
          slides.forEach((el, idx) =>
            gsap.to(el, { scale: idx === i ? 1.04 : 1, duration: 0.25, overwrite: 'auto' })
          );
        }
      },
      onRelease: settleSkew,
      onThrowComplete() {
        settleSkew();
        track.dataset.x = String(Math.round(inst.x));
        setCounter(Math.round(-inst.x / lookWidth));
        slides.forEach((el) => gsap.to(el, { scale: 1, duration: 0.3 }));
      },
    });

    return () => {
      inst.kill();
      removeEventListener('resize', onResize);
      wrap.classList.remove('dragmode');
    };
  }, []);

  return (
    <main>
      <section className="section" style={{ paddingTop: 48, paddingBottom: 0 }}>
        <div className="wrap">
          <p className="kicker reveal in">SS26 / Дроп 02</p>
          <h1 className="reveal in" style={{ fontSize: 'clamp(32px,4.4vw,58px)', marginTop: 6 }}>
            Лукбук <span className="cob">тиші</span>
          </h1>
          <p className="muted reveal in d1" style={{ margin: '18px 0 0', maxWidth: '52ch' }}>
            Шість образів дропу 02, зняті в Києві. Тягніть убік — на телефоні свайпом, на десктопі
            перетягуванням.
          </p>
        </div>
      </section>

      <div className="lookbook-wrap" ref={wrapRef}>
        <div className="lookbook-track" ref={trackRef}>
          {LOOKS.map((l) => (
            <TransitionLink key={l.id} className="look-slide" href={`/product/${l.id}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.img} alt={l.cap} draggable={false} />
              <div className="look-cap">{l.cap}</div>
            </TransitionLink>
          ))}
        </div>
      </div>

      <div className="look-counter">
        <span ref={counterRef}>{pad2(1)}</span>
        <span className="look-counter-sep"> / </span>
        {pad2(LOOKS.length)}
      </div>

      <section className="section">
        <div className="wrap" style={{ textAlign: 'center' }}>
          <TransitionLink className="btn btn-primary mag" href="/catalog">
            До каталогу
          </TransitionLink>
        </div>
      </section>
    </main>
  );
}
