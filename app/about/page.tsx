'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import TransitionLink from '@/components/motion/TransitionLink';

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin, DrawSVGPlugin, useGSAP);

const LINES = [
  'Форма почалась із незгоди з циклом сезонних розпродажів.',
  'Дванадцять речей на дроп, двічі на рік — без нескінченних «нових надходжень».',
  'Кожна річ мусить пережити щонайменше три сезони в чиємусь гардеробі.',
];

export default function AboutPage() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        gsap.set('.manifesto-line', { opacity: 1 });
        return;
      }

      ScrollTrigger.batch('.fact, .c', {
        start: 'top 85%',
        once: true,
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.1 }
          ),
      });
      gsap.set('.fact, .c', { opacity: 0 });

      const lines = gsap.utils.toArray<HTMLElement>('.manifesto-line');
      const underlines = gsap.utils.toArray<SVGPathElement>('.manifesto-line .m-underline path');
      gsap.set(lines, { opacity: 0.18 });
      gsap.set(underlines, { drawSVG: '0% 0%' });

      const activate = (i: number) => {
        lines.forEach((l, idx) =>
          gsap.to(l, { opacity: idx === i ? 1 : 0.18, duration: 0.3, overwrite: 'auto' })
        );
        if (underlines[i])
          gsap.to(underlines[i], { drawSVG: '0% 100%', duration: 0.4, overwrite: 'auto' });
        const el = lines[i];
        if (el && !el.dataset.scrambled) {
          el.dataset.scrambled = '1';
          gsap.to(el, {
            duration: 0.5,
            scrambleText: { text: el.dataset.text || '', chars: 'FORMA01/', speed: 0.4 },
          });
        }
      };

      const mm = gsap.matchMedia();
      mm.add('(min-width: 900px)', () => {
        ScrollTrigger.create({
          trigger: '.manifesto-pin',
          pin: true,
          start: 'top top',
          end: '+=150%',
          scrub: true,
          onUpdate(self) {
            const p = self.progress;
            activate(p < 0.33 ? 0 : p < 0.66 ? 1 : 2);
          },
        });
      });
      mm.add('(max-width: 899px)', () => {
        gsap.set(lines, { opacity: 1 });
        ScrollTrigger.batch('.manifesto-line', {
          start: 'top 80%',
          once: true,
          onEnter: (els) => els.forEach((el) => activate(lines.indexOf(el as HTMLElement))),
        });
      });
    },
    { scope: root }
  );

  return (
    <div ref={root}>
      <main>
        <section className="section" style={{ paddingTop: 48, paddingBottom: 20 }}>
          <div className="wrap">
            <p className="kicker reveal in">Маніфест</p>
            <h1 className="reveal in" style={{ marginTop: 6 }}>
              Форма — це те,
              <br />
              що <span className="cob">лишається</span>
            </h1>
          </div>
        </section>

        <section className="section manifesto-pin">
          <div className="wrap">
            <div className="manifesto-lines">
              {LINES.map((l, i) => (
                <div className="manifesto-line" key={i} data-text={l}>
                  {l}
                  <svg className="m-underline" viewBox="0 0 100 4" preserveAspectRatio="none">
                    <path d="M0 2 H100" />
                  </svg>
                </div>
              ))}
            </div>
            <TransitionLink
              className="btn btn-primary mag"
              href="/catalog"
              style={{ marginTop: 34, display: 'inline-block' }}
            >
              До каталогу
            </TransitionLink>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="facts">
              <div className="fact">
                <b>12</b>
                <span>речей у дропі</span>
              </div>
              <div className="fact">
                <b>2×</b>
                <span>дропи на рік</span>
              </div>
              <div className="fact">
                <b>Київ</b>
                <span>локальне виробництво</span>
              </div>
              <div className="fact">
                <b>100%</b>
                <span>deadstock тканини</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2>Контакти</h2>
            </div>
            <div className="contact-list">
              <div className="c">
                <b>Шоурум</b>
                <span>Київ, вул. Тиха 4, за попереднім записом</span>
              </div>
              <div className="c">
                <b>Телефон</b>
                <a href="tel:+380441234567">+38 (044) 123 45 67</a>
              </div>
              <div className="c">
                <b>Пошта</b>
                <a href="mailto:hello@forma.ua">hello@forma.ua</a>
              </div>
              <div className="c">
                <b>Instagram</b>
                <a href="https://instagram.com" target="_blank" rel="noopener">
                  @forma.ua
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
