'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { PRODUCTS } from '@/lib/data';
import { asset } from '@/lib/asset';
import ProductCard from '@/components/ProductCard';
import TransitionLink from '@/components/motion/TransitionLink';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, useGSAP);

const FEATURED = ['top-nord', 'mohair-knit', 'coat-graf'];
const RISE = 'cubic-bezier(0.16,1,0.3,1)';
const PRODUCTION_PHRASE = 'Без надлишку.';
const SCRAMBLE_CHARS = '01FORMA/';

export default function Home() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        gsap.set('.ink-cover', { display: 'none' });
        gsap.set('.hero-lines .hl, .hero-copy > *, .hero-img img, .ticker, .cards-grid .card', {
          opacity: 1,
          clearProps: 'all',
        });
        gsap.set('.cob-line', { color: 'var(--cob)' });
        gsap.set('.spotlight-img img', { filter: 'none' });
        return;
      }

      // ---- hero entrance (spec §1) ----
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.set('.ink-cover', { clipPath: 'inset(0 0 100% 0)' }, 0.04)
        .fromTo(
          '.hero-lines .hl',
          { scaleY: 0 },
          { scaleY: 1, transformOrigin: 'top', stagger: 0.05, duration: 0.5, ease: RISE },
          0.08
        )
        .to(
          '.kicker-scramble',
          {
            duration: 0.35,
            scrambleText: {
              text: 'SS26 — ДРОП 02 / 12 РЕЧЕЙ / КИЇВ',
              chars: SCRAMBLE_CHARS,
              revealDelay: 0.15,
              speed: 0.35,
            },
          },
          0.15
        );

      const split = new SplitText('.h1-target', { type: 'lines' });
      tl.fromTo(
        split.lines,
        { clipPath: 'inset(100% 0 0 0)', skewY: 4 },
        { clipPath: 'inset(0% 0 0 0)', skewY: 0, stagger: 0.09, duration: 0.62, ease: RISE },
        0.22
      )
        .set('.cob-line', { color: 'var(--cob)' }, 1.06)
        .fromTo(
          '.hero-img img',
          { clipPath: 'inset(100% 0 0 0)', scale: 1.08 },
          { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 0.9, ease: 'power4.out' },
          0.34
        )
        .fromTo(
          '.hero-copy .sub, .hero-cta > *',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.06, duration: 0.4, clearProps: 'all' },
          0.56
        )
        .to('.ticker', { opacity: 1, duration: 0.3 }, 2.14);

      // ---- featured grid reveal ----
      gsap.set('.cards-grid .card', { clipPath: 'inset(0 0 100% 0)' });
      ScrollTrigger.batch('.cards-grid .card', {
        start: 'top 85%',
        once: true,
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { clipPath: 'inset(0 0 100% 0)', y: 24 },
            { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 0.48, ease: RISE, stagger: 0.04 }
          ),
      });

      // ---- cobalt takeover band ----
      let inverted = false;
      ScrollTrigger.create({
        trigger: '.cobalt-band',
        start: 'top 75%',
        end: 'top 30%',
        scrub: true,
        onUpdate: (self) => {
          gsap.set('.cb-fill', { scaleX: self.progress });
          const shouldInvert = self.progress > 0.6;
          if (shouldInvert !== inverted) {
            inverted = shouldInvert;
            document.querySelector('.cobalt-band')?.classList.toggle('inverted', shouldInvert);
          }
        },
      });

      // ---- production split: pinned image + grayscale spotlight + scrubbed scramble decode ----
      const mm = gsap.matchMedia();
      mm.add('(min-width: 900px)', () => {
        ScrollTrigger.create({
          trigger: '.production-split',
          pin: '.spotlight-img',
          pinSpacing: false,
          start: 'top top',
          end: 'bottom bottom',
        });
        gsap.set('.spotlight-img img', { filter: 'grayscale(1)' });
        ScrollTrigger.create({
          trigger: '.spotlight-img',
          start: 'top 60%',
          end: 'top 20%',
          scrub: 0.5,
          onUpdate: (self) =>
            gsap.set('.spotlight-img img', { filter: `grayscale(${1 - self.progress})` }),
        });
      });
      mm.add('(max-width: 899px)', () => {
        gsap.set('.spotlight-img img', { filter: 'none' });
      });

      const phraseEl = document.querySelector<HTMLElement>('.scramble-phrase');
      if (phraseEl) {
        ScrollTrigger.create({
          trigger: '.production-split',
          start: 'top 70%',
          end: 'top 30%',
          scrub: 1,
          onUpdate: (self) => {
            const n = Math.floor(PRODUCTION_PHRASE.length * self.progress);
            let out = '';
            for (let i = 0; i < PRODUCTION_PHRASE.length; i++) {
              if (PRODUCTION_PHRASE[i] === ' ' || i < n) out += PRODUCTION_PHRASE[i];
              else out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
            }
            phraseEl.textContent = out;
          },
        });
      }
    },
    { scope: root }
  );

  return (
    <div ref={root}>
      <div className="ink-cover" aria-hidden="true" />
      <main>
        <section className="hero">
          <div className="hero-lines" aria-hidden="true">
            <span className="hl" />
            <span className="hl" />
            <span className="hl" />
            <span className="hl" />
            <span className="hl" />
          </div>
          <div className="wrap">
            <div className="hero-meta meta kicker-scramble">SS26 — ДРОП 02</div>
            <h1 className="hero-h1">
              <span className="h1-target">
                НОВА
                <br />
                ФОРМА
                <br />
                <span className="cob-line">ТИШІ</span>
              </span>
            </h1>
            <div className="hero-grid">
              <div className="hero-copy">
                <p className="sub hero-sub">
                  Мінімальний гардероб із максимальним наміром. Незалежне українське виробництво: 12
                  речей, які працюють разом — і поза сезонами.
                </p>
                <div className="cta hero-cta">
                  <TransitionLink className="btn btn-primary mag" href="/catalog">
                    До каталогу
                  </TransitionLink>
                  <TransitionLink className="btn btn-outline" href="/lookbook">
                    Лукбук
                  </TransitionLink>
                </div>
              </div>
              <div className="hero-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset('/assets/img/hero.jpg')}
                  alt="Редакційний образ FORMA"
                  fetchPriority="high"
                />
                <div className="lb">LOOK_01 / ТРЕНЧ «ДЮНА»</div>
              </div>
            </div>
          </div>
          <div className="ticker">
            <div className="ticker-in">
              FORMA&nbsp;/&nbsp;SS26&nbsp;/&nbsp;ДРОП_02&nbsp;/&nbsp;НЕЗАЛЕЖНЕ
              ВИРОБНИЦТВО&nbsp;/&nbsp;КИЇВ&nbsp;/&nbsp;12 РЕЧЕЙ ПОЗА
              СЕЗОНАМИ&nbsp;/&nbsp;&nbsp;FORMA&nbsp;/&nbsp;SS26&nbsp;/&nbsp;ДРОП_02&nbsp;/&nbsp;НЕЗАЛЕЖНЕ
              ВИРОБНИЦТВО&nbsp;/&nbsp;КИЇВ&nbsp;/&nbsp;12 РЕЧЕЙ ПОЗА СЕЗОНАМИ&nbsp;/&nbsp;&nbsp;
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <div>
                <p className="kicker">Дроп 02</p>
                <h2>Ключові речі</h2>
              </div>
              <div className="spacer"></div>
              <TransitionLink className="link-more" href="/catalog">
                Весь каталог →
              </TransitionLink>
            </div>
            <div className="cards-grid">
              {FEATURED.map((id, i) => (
                <ProductCard key={id} p={PRODUCTS.find((p) => p.id === id)!} index={i + 1} />
              ))}
            </div>
          </div>
        </section>

        <section className="cobalt-band">
          <div className="cb-fill" aria-hidden="true"></div>
          <div className="wrap cb-content">
            <span className="cb-label">SS26 · ДРОП 02</span>
            <span className="cb-label">12 РЕЧЕЙ, ЖОДНОЇ ЗАЙВОЇ</span>
          </div>
        </section>

        <section className="section production-split">
          <div className="wrap split">
            <div className="imgw spotlight-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset('/assets/img/coat-graf.jpg')}
                alt="Виробництво FORMA у Києві"
                loading="lazy"
              />
            </div>
            <div>
              <p className="kicker">Про виробництво</p>
              <h2>
                Пошито в Києві.
                <br />
                <span className="cob scramble-phrase">Без надлишку.</span>
              </h2>
              <p className="muted" style={{ margin: '18px 0 0', maxWidth: '48ch' }}>
                Кожен дроп FORMA — це 12 речей, зшитих у Києві з deadstock-тканин: залишків
                преміальних фабрик, які інакше опинилися б на звалищі. Ми не female/male-
                масштабуємось — випускаємо два дропи на рік, шиємо на локальному виробництві й
                тримаємо статичний розмірний ряд, щоб речі носились сезон за сезоном, а не
                викидались після одного.
              </p>
              <div className="split-facts">
                <div className="f">
                  <b>12</b>
                  <span>речей у дропі</span>
                </div>
                <div className="f">
                  <b>2×</b>
                  <span>дропи на рік</span>
                </div>
                <div className="f">
                  <b>100%</b>
                  <span>deadstock тканини</span>
                </div>
              </div>
              <TransitionLink
                className="link-more"
                href="/about"
                style={{ display: 'inline-block', marginTop: 28 }}
              >
                Про нас →
              </TransitionLink>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
