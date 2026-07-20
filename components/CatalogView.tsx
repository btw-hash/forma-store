'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { CATEGORIES, PRODUCTS, Category, Product } from '@/lib/data';
import ProductCard from './ProductCard';
import ListRow from './ListRow';

gsap.registerPlugin(Flip);

type Sort = 'нові' | 'ціна ↑' | 'ціна ↓';
type Mode = 'grid' | 'list';

export default function CatalogView() {
  const [tag, setTag] = useState<Category | 'всі'>('всі');
  const [sort, setSort] = useState<Sort>('нові');
  const [mode, setMode] = useState<Mode>('grid');
  const gridRef = useRef<HTMLDivElement>(null);

  const list = useMemo(() => {
    const filtered = tag === 'всі' ? [...PRODUCTS] : PRODUCTS.filter((p) => p.category === tag);
    filtered.sort((a, b) => {
      if (sort === 'ціна ↑') return a.price - b.price;
      if (sort === 'ціна ↓') return b.price - a.price;
      return b.createdAt - a.createdAt;
    });
    return filtered;
  }, [tag, sort]);

  const applyWithFlip = (fn: () => void, isModeToggle = false) => {
    const container = gridRef.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!container || reduced) {
      fn();
      return;
    }
    const state = Flip.getState(container.querySelectorAll('[data-flip-id]'));
    container.style.minHeight = `${container.offsetHeight}px`;
    fn();
    requestAnimationFrame(() => {
      Flip.from(state, {
        duration: isModeToggle ? 0.7 : 0.6,
        ease: isModeToggle ? 'power4.inOut' : 'power3.inOut',
        stagger: 0.03,
        absolute: true,
        nested: true,
        onEnter: (els) =>
          gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.25 }),
        onComplete: () => {
          container.style.minHeight = '';
        },
      });
    });
  };

  // ---- list-mode floating preview: one shared <img>, cursor-following, velocity skew/scale (spec §4) ----
  const previewRef = useRef<HTMLDivElement>(null);
  const imgElRef = useRef<HTMLImageElement>(null);
  const fine = useRef(false);
  const rafId = useRef(0);
  const posRef = useRef({ x: 0, y: 0, tx: 0, ty: 0, skew: 0, scale: 1, active: false });
  const lastImgRef = useRef('');

  useEffect(() => {
    fine.current = matchMedia('(hover:hover) and (pointer:fine)').matches;
    if (!fine.current) return;
    let last = { x: 0, y: 0, t: performance.now() };
    const loop = () => {
      rafId.current = requestAnimationFrame(loop);
      const s = posRef.current;
      const prevX = s.x;
      const prevY = s.y;
      s.x += (s.tx - s.x) * 0.14;
      s.y += (s.ty - s.y) * 0.14;
      const now = performance.now();
      const dt = Math.max(1, now - last.t);
      const vx = ((s.x - prevX) / dt) * 16;
      const vy = ((s.y - prevY) / dt) * 16;
      const v = Math.hypot(vx, vy);
      const targetScale = gsap.utils.clamp(1, 1.12, 1 + v * 0.003);
      const targetSkew = gsap.utils.clamp(-12, 12, vx * 0.4);
      s.scale += (targetScale - s.scale) * 0.2;
      s.skew += (targetSkew - s.skew) * 0.2;
      last = { x: s.x, y: s.y, t: now };
      const el = previewRef.current;
      if (el && s.active) {
        el.style.transform = `translate(${s.x}px,${s.y}px) skewX(${s.skew}deg) scale(${s.scale})`;
      }
    };
    rafId.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId.current);
  }, []);

  const onRowEnter = (p: Product) => {
    if (!fine.current) return;
    const el = previewRef.current;
    const img = imgElRef.current;
    if (!el || !img) return;
    const wasActive = posRef.current.active;
    posRef.current.active = true;
    if (lastImgRef.current !== p.img) {
      if (!wasActive) {
        img.src = p.img;
        lastImgRef.current = p.img;
        gsap.fromTo(
          el,
          { clipPath: 'inset(0 0 100% 0)' },
          { clipPath: 'inset(0 0 0% 0)', duration: 0.26, ease: 'power3.out' }
        );
      } else {
        gsap.to(img, {
          opacity: 0,
          duration: 0.09,
          onComplete: () => {
            img.src = p.img;
            lastImgRef.current = p.img;
            gsap.to(img, { opacity: 1, duration: 0.09 });
          },
        });
      }
    }
    gsap.to(el, { opacity: 1, y: 0, duration: 0.2, overwrite: 'auto' });
  };
  const onRowMove = (e: React.MouseEvent) => {
    if (!fine.current) return;
    posRef.current.tx = e.clientX;
    posRef.current.ty = e.clientY;
  };
  const onRowLeave = () => {
    if (!fine.current) return;
    posRef.current.active = false;
    const el = previewRef.current;
    if (el) gsap.to(el, { opacity: 0, y: 12, duration: 0.18 });
  };

  return (
    <>
      <div className="catalog-toolbar reveal in d1">
        <div className="filters">
          {CATEGORIES.map((c) => (
            <button
              key={c.tag}
              className={`chip${tag === c.tag ? ' active' : ''}`}
              onClick={() => applyWithFlip(() => setTag(c.tag))}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="toolbar-right">
          <select
            className="sort-select"
            aria-label="Сортування"
            value={sort}
            onChange={(e) => applyWithFlip(() => setSort(e.target.value as Sort))}
          >
            <option value="нові">НОВІ</option>
            <option value="ціна ↑">ЦІНА ↑</option>
            <option value="ціна ↓">ЦІНА ↓</option>
          </select>
          <div className="mode-toggle" role="tablist" aria-label="Вигляд">
            <button
              className={`mode-btn${mode === 'grid' ? ' active' : ''}`}
              onClick={() => applyWithFlip(() => setMode('grid'), true)}
              aria-label="Сітка"
            >
              GRID
            </button>
            <button
              className={`mode-btn${mode === 'list' ? ' active' : ''}`}
              onClick={() => applyWithFlip(() => setMode('list'), true)}
              aria-label="Список"
            >
              LIST
            </button>
          </div>
        </div>
      </div>

      {mode === 'grid' ? (
        <div className="cards-grid" ref={gridRef}>
          {list.length ? (
            list.map((p, i) => <ProductCard key={p.id} p={p} index={i + 1} />)
          ) : (
            <p className="muted" style={{ padding: '40px 0' }}>
              Нічого не знайдено у цій категорії.
            </p>
          )}
        </div>
      ) : (
        <div className="rows-list" ref={gridRef}>
          <div className="list-head" aria-hidden="true">
            <span className="row-i">№</span>
            <span className="row-name">НАЗВА</span>
            <span className="row-cat">КАТЕГОРІЯ</span>
            <span className="row-price">ЦІНА</span>
          </div>
          {list.length ? (
            list.map((p, i) => (
              <ListRow
                key={p.id}
                p={p}
                index={i + 1}
                onEnter={onRowEnter}
                onMove={onRowMove}
                onLeave={onRowLeave}
              />
            ))
          ) : (
            <p className="muted" style={{ padding: '40px 0' }}>
              Нічого не знайдено у цій категорії.
            </p>
          )}
        </div>
      )}

      <div className="list-preview" ref={previewRef} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={imgElRef} alt="" />
      </div>
    </>
  );
}
