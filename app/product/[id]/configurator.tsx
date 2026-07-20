'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { useCart } from '@/lib/cart';
import { productById, uah } from '@/lib/data';
import TransitionLink from '@/components/motion/TransitionLink';
import PriceOdometer from '@/components/motion/PriceOdometer';

gsap.registerPlugin(ScrambleTextPlugin, MotionPathPlugin);

export default function Configurator({ id }: { id: string }) {
  const p = productById(id)!;
  const { add, setDrawerOpen } = useCart();
  const [size, setSize] = useState(p.sizes[Math.floor(p.sizes.length / 2)]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [lightbox, setLightbox] = useState(false);

  const price = p.price * qty;

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    img.style.viewTransitionName = 'fp-image';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    gsap.fromTo(
      img,
      { clipPath: 'inset(100% 0 0 0)' },
      { clipPath: 'inset(0% 0 0 0)', duration: 0.7, ease: 'power4.out' }
    );
    return () => {
      img.style.viewTransitionName = '';
    };
  }, [id]);

  const pickSize = (s: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--clickX', `${((e.clientX - r.left) / r.width) * 100}%`);
    btn.style.setProperty('--clickY', `${((e.clientY - r.top) / r.height) * 100}%`);
    setSize(s);
  };

  const toggleLightbox = () => {
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => unknown;
    };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (doc.startViewTransition && !reduced) {
      doc.startViewTransition(() => setLightbox((v) => !v));
    } else {
      setLightbox((v) => !v);
    }
  };

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && toggleLightbox();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox]);

  const addToCart = useCallback(() => {
    add({ id: p.id, size, qty });
    setDrawerOpen(true);

    const btn = addBtnRef.current;
    const label = labelRef.current;
    const cartBtn = document.getElementById('cart-btn');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (label && !reduced) {
      setAdded(true);
      gsap.to(label, {
        duration: 0.4,
        scrambleText: { text: 'ДОДАНО ✓', chars: '01FORMA/', revealDelay: 0.15, speed: 0.4 },
      });
      setTimeout(() => {
        if (!labelRef.current) return;
        gsap.to(labelRef.current, {
          duration: 0.4,
          scrambleText: { text: 'У КОШИК', chars: '01FORMA/', revealDelay: 0.15, speed: 0.4 },
          onComplete: () => setAdded(false),
        });
      }, 1600);
    } else {
      setAdded(true);
      setTimeout(() => setAdded(false), 1600);
    }

    if (btn && cartBtn && !reduced) {
      const from = btn.getBoundingClientRect();
      const to = cartBtn.getBoundingClientRect();
      const chip = document.createElement('span');
      chip.className = 'flight-chip';
      chip.style.cssText = `left:${from.left + from.width / 2 - 8}px;top:${from.top + from.height / 2 - 8}px`;
      document.body.appendChild(chip);
      gsap.to(chip, {
        duration: 0.6,
        ease: 'power2.inOut',
        scale: 0.2,
        motionPath: {
          path: [
            { x: 0, y: 0 },
            { x: (to.left - from.left) * 0.5, y: to.top - from.top - 100 },
            { x: to.left - from.left + to.width / 2 - from.width / 2, y: to.top - from.top },
          ],
          curviness: 1.2,
        },
        onComplete: () => {
          chip.remove();
          gsap.fromTo(
            cartBtn,
            { scale: 1.3 },
            { scale: 1, duration: 0.3, ease: 'elastic.out(1,0.4)' }
          );
        },
      });
    }
  }, [add, p.id, size, qty, setDrawerOpen]);

  return (
    <div className="product">
      {lightbox ? <div className="lightbox-backdrop" onClick={toggleLightbox} /> : null}
      <div className={`imgw zoom-hint${lightbox ? ' lb-open' : ''}`} onClick={toggleLightbox}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={imgRef} src={p.img} alt={p.name} />
        {lightbox ? (
          <button
            className="lightbox-close"
            aria-label="Закрити"
            onClick={(e) => {
              e.stopPropagation();
              toggleLightbox();
            }}
          >
            ×
          </button>
        ) : null}
      </div>
      <div>
        <p className="meta">
          АРТ. {p.sku} / {p.composition.toUpperCase()}
        </p>
        <h1 style={{ marginTop: 10 }}>{p.name}</h1>
        <PriceOdometer value={price} format={uah} />
        <p className="muted" style={{ marginTop: 16, maxWidth: '46ch' }}>
          {p.desc}
        </p>
        <div className="opt-group">
          <span>Розмір</span>
          <div className="size-row">
            {p.sizes.map((s) => (
              <button
                key={s}
                className={`size-btn${s === size ? ' active' : ''}`}
                onClick={(e) => pickSize(s, e)}
              >
                <span>{s}</span>
              </button>
            ))}
          </div>
        </div>
        <div
          className="opt-group"
          style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}
        >
          <div className="qty">
            <button aria-label="менше" onClick={() => setQty(Math.max(1, qty - 1))}>
              −
            </button>
            <b>{qty}</b>
            <button aria-label="більше" onClick={() => setQty(qty + 1)}>
              +
            </button>
          </div>
        </div>
        <div style={{ marginTop: 26, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <button
            className={`btn btn-primary add-cart-btn${added ? ' added' : ''}`}
            ref={addBtnRef}
            onClick={addToCart}
          >
            <span ref={labelRef}>У КОШИК</span>
          </button>
          <TransitionLink className="btn btn-outline" href="/catalog">
            ← До каталогу
          </TransitionLink>
        </div>
        <div className="spec-list">
          <div className="spec-row">
            <span className="k">Склад</span>
            <span>{p.composition}</span>
          </div>
          <div className="spec-row">
            <span className="k">Догляд</span>
            <span>{p.care}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
