'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useCart, linePrice, Order } from '@/lib/cart';
import { productById, uah } from '@/lib/data';
import TransitionLink from '@/components/motion/TransitionLink';

gsap.registerPlugin(DrawSVGPlugin);

export default function CartPage() {
  const { cart, totals, setQty, setPromo, placeOrder, toast } = useCart();
  const [promoInput, setPromoInput] = useState('');
  const [pay, setPay] = useState<'card' | 'cod'>('card');
  const [success, setSuccess] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const applyPromo = () => {
    if (setPromo(promoInput)) toast('Промокод застосовано: −10%');
    else toast('Такого промокоду немає');
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart.length) {
      toast('Кошик порожній — додайте річ');
      return;
    }
    const form = formRef.current!;
    const name = (form.elements.namedItem('name') as HTMLInputElement).value;
    const phone = (form.elements.namedItem('phone') as HTMLInputElement).value;
    const city = (form.elements.namedItem('city') as HTMLInputElement).value;
    const bad: Record<string, boolean> = {
      name: name.trim().length < 2,
      phone: !/^\+?3?8?\(?0\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/.test(
        phone.replace(/\s/g, '')
      ),
      city: city.trim().length < 4,
    };
    setInvalid(bad);
    if (Object.values(bad).some(Boolean)) {
      toast('Перевірте виділені поля');
      return;
    }
    const order = placeOrder(name.trim());
    setSuccess(order.no);
    setSuccessOrder(order);
  };

  useEffect(() => {
    if (!success) return;
    const overlay = overlayRef.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!overlay || reduced) return;
    const tl = gsap.timeline();
    tl.fromTo(
      '.stamp-box',
      { scale: 1.4, rotate: -8, opacity: 0 },
      { scale: 1, rotate: -4, opacity: 1, duration: 0.18, ease: 'power4.out' }
    )
      .to(overlay, { x: '+=4', yoyo: true, repeat: 3, duration: 0.04 }, 0)
      .fromTo(
        '.receipt-line',
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', duration: 0.09, stagger: 0.06, ease: 'none' },
        0.2
      );
    const path = overlay.querySelector<SVGPathElement>('.tear-edge path');
    if (path) {
      gsap.set(path, { drawSVG: '0%' });
      tl.to(path, { drawSVG: '100%', duration: 0.4, ease: 'power2.inOut' }, 0.2 + 8 * 0.06 + 0.1);
    }
    return () => {
      tl.kill();
    };
  }, [success]);

  const receiptLines =
    success && successOrder
      ? [
          `ЗАМОВЛЕННЯ ${success}`,
          `——————————————————`,
          ...successOrder.lines.map((l) => {
            const p = productById(l.id)!;
            return `${p.name.toUpperCase()} / ${l.size} ×${l.qty}  ${uah(linePrice(l) * l.qty)}`;
          }),
          `——————————————————`,
          `СУМА              ${uah(successOrder.subtotal)}`,
          successOrder.discount ? `ЗНИЖКА          −${uah(successOrder.discount)}` : null,
          `ДОСТАВКА  ${successOrder.delivery === 0 ? 'БЕЗКОШТОВНО' : uah(successOrder.delivery)}`,
          `РАЗОМ             ${uah(successOrder.total)}`,
        ].filter((l): l is string => Boolean(l))
      : [];

  return (
    <main>
      <section className="section" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <p className="kicker">Оформлення</p>
          <h1 style={{ fontSize: 'clamp(30px,4vw,50px)', margin: '6px 0 34px' }}>
            Кошик і <span className="cob">доставка</span>
          </h1>
          {cart.length === 0 && !success ? (
            <div style={{ textAlign: 'center', padding: '70px 0' }}>
              <div
                style={{
                  fontFamily: 'var(--font-m)',
                  fontWeight: 500,
                  fontSize: 44,
                  color: 'var(--cob)',
                }}
              >
                F/0
              </div>
              <h2 style={{ margin: '14px 0' }}>Кошик порожній</h2>
              <p className="muted" style={{ marginBottom: 28 }}>
                Форма чекає на своє наповнення. Виправимо?
              </p>
              <TransitionLink className="btn btn-primary" href="/catalog">
                До каталогу
              </TransitionLink>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-list">
                {cart.map((l, i) => {
                  const p = productById(l.id)!;
                  return (
                    <div className="cart-item" key={i}>
                      <Image src={p.img} alt={p.name} width={88} height={88} />
                      <div>
                        <h4>{p.name}</h4>
                        <div className="meta">Розмір {l.size}</div>
                        <div className="mini-qty" style={{ marginTop: 10 }}>
                          <button onClick={() => setQty(i, l.qty - 1)}>−</button>
                          <b>{l.qty}</b>
                          <button onClick={() => setQty(i, l.qty + 1)}>+</button>
                        </div>
                      </div>
                      <div className="col-r">
                        <button className="rm" aria-label="прибрати" onClick={() => setQty(i, 0)}>
                          ×
                        </button>
                        <div className="price">{uah(linePrice(l) * l.qty)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form className="checkout-box" ref={formRef} onSubmit={submit} noValidate>
                <h3 style={{ marginBottom: 18 }}>Дані доставки</h3>
                <div className={`form-row${invalid.name ? ' invalid' : ''}`}>
                  <label htmlFor="f-name">Ім&rsquo;я</label>
                  <input
                    id="f-name"
                    name="name"
                    type="text"
                    placeholder="Як до вас звертатись?"
                    autoComplete="name"
                    className={invalid.name ? 'err' : ''}
                  />
                  <div className="form-err">Вкажіть ім&rsquo;я — мінімум 2 символи.</div>
                </div>
                <div className={`form-row${invalid.phone ? ' invalid' : ''}`}>
                  <label htmlFor="f-phone">Телефон</label>
                  <input
                    id="f-phone"
                    name="phone"
                    type="tel"
                    placeholder="+38 (0__) ___ __ __"
                    autoComplete="tel"
                    className={invalid.phone ? 'err' : ''}
                  />
                  <div className="form-err">Формат: +38 (0XX) XXX XX XX.</div>
                </div>
                <div className={`form-row${invalid.city ? ' invalid' : ''}`}>
                  <label htmlFor="f-city">Місто і відділення НП</label>
                  <input
                    id="f-city"
                    name="city"
                    type="text"
                    placeholder="напр. Київ, відділення №21"
                    autoComplete="address-level2"
                    className={invalid.city ? 'err' : ''}
                  />
                  <div className="form-err">Занадто короткий запис.</div>
                </div>
                <div className="form-row">
                  <label>Оплата</label>
                  <div className="pay-row">
                    <button
                      type="button"
                      className={`pay-opt${pay === 'card' ? ' active' : ''}`}
                      onClick={() => setPay('card')}
                    >
                      Карткою
                    </button>
                    <button
                      type="button"
                      className={`pay-opt${pay === 'cod' ? ' active' : ''}`}
                      onClick={() => setPay('cod')}
                    >
                      Післяплата
                    </button>
                  </div>
                </div>
                <div className="form-row">
                  <label htmlFor="promo-input">Промокод</label>
                  <div className="promo-row">
                    <input
                      id="promo-input"
                      type="text"
                      placeholder="FORMA10"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                    />
                    <button type="button" className="btn btn-outline btn-sm" onClick={applyPromo}>
                      OK
                    </button>
                  </div>
                </div>
                <div className="total-lines" id="totals">
                  <div className="total-line">
                    <span>Сума</span>
                    <span>{uah(totals.subtotal)}</span>
                  </div>
                  {totals.discount > 0 ? (
                    <div className="total-line">
                      <span>Промокод −10%</span>
                      <span className="ok">−{uah(totals.discount)}</span>
                    </div>
                  ) : null}
                  <div className="total-line">
                    <span>Доставка</span>
                    <span>
                      {totals.delivery === 0 ? (
                        <span className="ok">безкоштовно</span>
                      ) : (
                        uah(totals.delivery)
                      )}
                    </span>
                  </div>
                  <div className="total-line grand">
                    <span>Разом</span>
                    <b>{uah(totals.total)}</b>
                  </div>
                </div>
                <button className="btn btn-primary mag" type="submit" style={{ width: '100%' }}>
                  Підтвердити замовлення
                </button>
                <p className="meta" style={{ marginTop: 12, textAlign: 'center' }}>
                  Безкоштовна доставка від ₴3 000, інакше ₴120
                </p>
              </form>
            </div>
          )}
        </div>
      </section>

      <div className={`success-overlay${success ? ' show' : ''}`} ref={overlayRef}>
        <div className="success-card">
          <div className="stamp-box">
            <div className="stamp-ring">ЗАМОВЛЕННЯ ПРИЙНЯТО</div>
            <div className="stamp-no">№ {success}</div>
          </div>
          <div className="receipt">
            {receiptLines.map((line, i) => (
              <div className="receipt-line" key={i}>
                {line}
              </div>
            ))}
          </div>
          <svg className="tear-edge" viewBox="0 0 300 12" preserveAspectRatio="none">
            <path d="M0 6 L10 2 L20 10 L30 2 L40 10 L50 2 L60 10 L70 2 L80 10 L90 2 L100 10 L110 2 L120 10 L130 2 L140 10 L150 2 L160 10 L170 2 L180 10 L190 2 L200 10 L210 2 L220 10 L230 2 L240 10 L250 2 L260 10 L270 2 L280 10 L290 2 L300 6" />
          </svg>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <TransitionLink className="btn btn-primary" href="/catalog">
              До каталогу
            </TransitionLink>
            <TransitionLink className="btn btn-outline" href="/">
              На головну
            </TransitionLink>
          </div>
        </div>
      </div>
    </main>
  );
}
