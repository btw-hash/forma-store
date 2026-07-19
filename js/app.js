// FORMA app: cart (localStorage), drawer, toasts, filters, product, checkout, lookbook
const CART_KEY = 'forma_cart';
const ORDER_KEY = 'forma_order';
const PROMO = { FORMA10: 0.1 };
const DELIVERY_FREE_FROM = 3000;
const DELIVERY_FEE = 120;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uah = (n) =>
  `₴${Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}`;
const productById = (id) => PRODUCTS.find((p) => p.id === id);
const pad2 = (n) => String(n).padStart(2, '0');

/* ---------- cart core ---------- */
function getCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    return raw.filter((l) => l && productById(l.id));
  } catch {
    return [];
  }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCartCount();
  renderDrawer();
  if ($('#cart-page')) renderCartPage();
}
function lineKey(l) {
  return [l.id, l.size].join('|');
}
function linePrice(l) {
  const p = productById(l.id);
  return p ? p.price : 0;
}
function addToCart(line) {
  const cart = getCart();
  const key = lineKey(line);
  const found = cart.find((l) => lineKey(l) === key);
  if (found) found.qty += line.qty;
  else cart.push(line);
  saveCart(cart);
  toast(`${productById(line.id).name} — у кошику`);
  bumpCartBtn();
}
function setQty(index, qty) {
  const cart = getCart();
  if (!cart[index]) return;
  cart[index].qty = Math.max(0, qty);
  if (cart[index].qty === 0) cart.splice(index, 1);
  saveCart(cart);
}
function cartTotals(promoCode) {
  const cart = getCart();
  const subtotal = cart.reduce((s, l) => s + linePrice(l) * l.qty, 0);
  const discount = promoCode && PROMO[promoCode] ? subtotal * PROMO[promoCode] : 0;
  const delivery =
    subtotal === 0 ? 0 : subtotal - discount >= DELIVERY_FREE_FROM ? 0 : DELIVERY_FEE;
  return { subtotal, discount, delivery, total: subtotal - discount + delivery };
}

/* ---------- UI: header count, drawer, toasts ---------- */
function renderCartCount() {
  const n = getCart().reduce((s, l) => s + l.qty, 0);
  $$('.cart-btn').forEach((el) => (el.textContent = `CART_${pad2(n)}`));
}
function bumpCartBtn() {
  $$('.cart-btn').forEach((b) => {
    b.style.transform = 'scale(1.08)';
    setTimeout(() => (b.style.transform = ''), 180);
  });
}
function toast(msg) {
  let wrap = $('.toast-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2400);
  setTimeout(() => t.remove(), 2800);
}
function drawerHTML() {
  return `
  <div class="drawer-overlay" id="drawer-overlay"></div>
  <aside class="drawer" id="drawer" aria-label="Кошик">
    <div class="drawer-head">
      <h3>ВАШЕ ЗАМОВЛЕННЯ</h3>
      <button class="drawer-close" id="drawer-close" aria-label="Закрити">×</button>
    </div>
    <div class="drawer-items" id="drawer-items"></div>
    <div class="drawer-foot" id="drawer-foot"></div>
  </aside>`;
}
function renderDrawer() {
  const items = $('#drawer-items');
  const foot = $('#drawer-foot');
  if (!items) return;
  const cart = getCart();
  if (!cart.length) {
    items.innerHTML = `<div class="drawer-empty"><div class="big">F/0</div>Кошик порожній.<br>Форма чекає на своє наповнення.</div>`;
    foot.innerHTML = `<a class="btn btn-primary btn-sm" style="width:100%" href="catalog.html">До каталогу</a>`;
    return;
  }
  items.innerHTML = cart
    .map((l, i) => {
      const p = productById(l.id);
      return `<div class="drawer-item">
        <img src="${p.img}" alt="${p.name}">
        <div>
          <h4>${p.name}</h4>
          <div class="meta">Розмір ${l.size}</div>
          <div class="mini-qty">
            <button data-dq="${i}" aria-label="менше">−</button><b>${l.qty}</b><button data-iq="${i}" aria-label="більше">+</button>
          </div>
        </div>
        <div style="text-align:right">
          <button class="rm" data-rm="${i}" aria-label="прибрати">×</button>
          <div class="price">${uah(linePrice(l) * l.qty)}</div>
        </div>
      </div>`;
    })
    .join('');
  const t = cartTotals();
  foot.innerHTML = `
    <div class="drawer-total"><span class="muted">Разом</span><b>${uah(t.subtotal)}</b></div>
    <a class="btn btn-primary" style="width:100%;display:block" href="cart.html">Оформити замовлення</a>`;
  $$('[data-dq]', items).forEach((b) =>
    b.addEventListener('click', () => setQty(+b.dataset.dq, getCart()[+b.dataset.dq].qty - 1))
  );
  $$('[data-iq]', items).forEach((b) =>
    b.addEventListener('click', () => setQty(+b.dataset.iq, getCart()[+b.dataset.iq].qty + 1))
  );
  $$('[data-rm]', items).forEach((b) =>
    b.addEventListener('click', () => setQty(+b.dataset.rm, 0))
  );
}
function openDrawer() {
  $('#drawer').classList.add('open');
  $('#drawer-overlay').classList.add('open');
}
function closeDrawer() {
  $('#drawer').classList.remove('open');
  $('#drawer-overlay').classList.remove('open');
}

/* ---------- card markup ---------- */
function productCard(p, index) {
  return `<a class="card reveal" href="product.html?id=${p.id}" data-i="${pad2(index)}">
    <div class="imgw"><img src="${p.img}" alt="${p.name}" loading="lazy"></div>
    <div class="ci"><h3>${p.name}</h3><span class="pr">${uah(p.price)}</span></div>
    <div class="tg">${p.composition.split(',')[0].replace(' ', '_').toUpperCase()} / ${p.sizes[0]}—${p.sizes[p.sizes.length - 1]}</div>
  </a>`;
}

/* ---------- home featured ---------- */
function initHome() {
  const grid = $('#featured-grid');
  if (!grid) return;
  const ids = ['top-nord', 'mohair-knit', 'coat-graf'];
  grid.innerHTML = ids.map((id, i) => productCard(productById(id), i + 1)).join('');
  observeReveals(grid);
}

/* ---------- catalog page ---------- */
function initCatalog() {
  const grid = $('#catalog-grid');
  if (!grid) return;
  const render = (tag) => {
    const list = tag === 'всі' ? PRODUCTS : PRODUCTS.filter((p) => p.category === tag);
    grid.innerHTML = list.length
      ? list.map((p, i) => productCard(p, i + 1)).join('')
      : `<p class="muted" style="padding:40px 0">Нічого не знайдено у цій категорії.</p>`;
    observeReveals(grid);
  };
  render('всі');
  $$('.filters .chip').forEach((c) =>
    c.addEventListener('click', () => {
      $$('.filters .chip').forEach((x) => x.classList.remove('active'));
      c.classList.add('active');
      render(c.dataset.tag);
    })
  );
}

/* ---------- product page ---------- */
function initProduct() {
  const root = $('#product-root');
  if (!root) return;
  const id = new URLSearchParams(location.search).get('id');
  const p = productById(id) || PRODUCTS[0];
  document.title = `${p.name} — FORMA`;
  const state = { id: p.id, size: p.sizes[Math.floor(p.sizes.length / 2)], qty: 1 };
  root.innerHTML = `
  <div class="product">
    <div class="imgw reveal in"><img src="${p.img}" alt="${p.name}"></div>
    <div>
      <p class="meta">АРТ. ${p.sku} / ${p.composition.toUpperCase()}</p>
      <h1 style="margin-top:10px">${p.name}</h1>
      <div class="product-price">${uah(p.price)}</div>
      <p class="muted" style="margin-top:16px;max-width:46ch">${p.desc}</p>
      <div class="opt-group"><span>Розмір</span><div class="size-row" id="opt-size">
        ${p.sizes.map((s) => `<button class="size-btn${s === state.size ? ' active' : ''}" data-size="${s}">${s}</button>`).join('')}
      </div></div>
      <div class="opt-group" style="display:flex;align-items:center;gap:22px;flex-wrap:wrap">
        <div class="qty">
          <button id="q-minus" aria-label="менше">−</button><b id="q-val">1</b><button id="q-plus" aria-label="більше">+</button>
        </div>
        <div class="product-total" id="p-total"></div>
      </div>
      <div style="margin-top:26px">
        <div class="cta">
          <button class="btn btn-primary mag" id="p-add">Додати — CART</button>
          <a class="btn btn-outline" href="catalog.html">← До каталогу</a>
        </div>
      </div>
      <div class="spec-list">
        <div class="spec-row"><span class="k">Склад</span><span>${p.composition}</span></div>
        <div class="spec-row"><span class="k">Догляд</span><span>${p.care}</span></div>
      </div>
    </div>
  </div>`;
  const recalc = () => {
    $('#p-total').textContent = uah(p.price * state.qty);
    $('#q-val').textContent = state.qty;
  };
  $$('#opt-size .size-btn').forEach((b) =>
    b.addEventListener('click', () => {
      $$('#opt-size .size-btn').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      state.size = b.dataset.size;
    })
  );
  $('#q-minus').addEventListener('click', () => {
    state.qty = Math.max(1, state.qty - 1);
    recalc();
  });
  $('#q-plus').addEventListener('click', () => {
    state.qty++;
    recalc();
  });
  $('#p-add').addEventListener('click', () => {
    addToCart({ ...state });
    openDrawer();
  });
  recalc();
}

/* ---------- cart page + checkout ---------- */
let promoApplied = '';
function renderCartPage() {
  const list = $('#cart-items');
  if (!list) return;
  const cart = getCart();
  if (!cart.length) {
    $('#cart-page').innerHTML = `
      <div style="text-align:center;padding:70px 0">
        <div style="font-family:var(--font-m);font-weight:500;font-size:44px;color:var(--cob)">F/0</div>
        <h2 style="margin:14px 0">Кошик порожній</h2>
        <p class="muted" style="margin-bottom:28px">Форма чекає на своє наповнення. Виправимо?</p>
        <a class="btn btn-primary" href="catalog.html">До каталогу</a>
      </div>`;
    return;
  }
  list.innerHTML = cart
    .map((l, i) => {
      const p = productById(l.id);
      return `<div class="cart-item">
      <img src="${p.img}" alt="${p.name}">
      <div>
        <h4>${p.name}</h4>
        <div class="meta">Розмір ${l.size}</div>
        <div class="mini-qty" style="margin-top:10px">
          <button data-cdq="${i}">−</button><b>${l.qty}</b><button data-ciq="${i}">+</button>
        </div>
      </div>
      <div class="col-r">
        <button class="rm" data-crm="${i}" aria-label="прибрати">×</button>
        <div class="price">${uah(linePrice(l) * l.qty)}</div>
      </div>
    </div>`;
    })
    .join('');
  $$('[data-cdq]').forEach((b) =>
    b.addEventListener('click', () => setQty(+b.dataset.cdq, getCart()[+b.dataset.cdq].qty - 1))
  );
  $$('[data-ciq]').forEach((b) =>
    b.addEventListener('click', () => setQty(+b.dataset.ciq, getCart()[+b.dataset.ciq].qty + 1))
  );
  $$('[data-crm]').forEach((b) => b.addEventListener('click', () => setQty(+b.dataset.crm, 0)));
  renderTotals();
}
function renderTotals() {
  const box = $('#totals');
  if (!box) return;
  const t = cartTotals(promoApplied);
  box.innerHTML = `
    <div class="total-line"><span>Сума</span><span>${uah(t.subtotal)}</span></div>
    ${t.discount ? `<div class="total-line"><span>Промокод −10%</span><span class="ok">−${uah(t.discount)}</span></div>` : ''}
    <div class="total-line"><span>Доставка</span><span>${t.delivery === 0 ? '<span class="ok">безкоштовно</span>' : uah(t.delivery)}</span></div>
    <div class="total-line grand"><span>Разом</span><b>${uah(t.total)}</b></div>`;
}
function initCheckout() {
  const form = $('#checkout-form');
  if (!form) return;
  renderCartPage();
  $$('.pay-opt').forEach((b) =>
    b.addEventListener('click', () => {
      $$('.pay-opt').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
    })
  );
  $('#promo-apply')?.addEventListener('click', () => {
    const val = $('#promo-input').value.trim().toUpperCase();
    if (PROMO[val]) {
      promoApplied = val;
      toast('Промокод застосовано: −10%');
    } else {
      promoApplied = '';
      toast('Такого промокоду немає');
    }
    renderTotals();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!getCart().length) {
      toast('Кошик порожній — додайте річ');
      return;
    }
    const fields = [
      { el: $('#f-name'), ok: (v) => v.trim().length >= 2 },
      {
        el: $('#f-phone'),
        ok: (v) =>
          /^\+?3?8?\(?0\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/.test(v.replace(/\s/g, '')),
      },
      { el: $('#f-city'), ok: (v) => v.trim().length >= 4 },
    ];
    let valid = true;
    fields.forEach(({ el, ok }) => {
      const row = el.closest('.form-row');
      const good = ok(el.value);
      row.classList.toggle('invalid', !good);
      el.classList.toggle('err', !good);
      if (!good) valid = false;
    });
    if (!valid) {
      toast('Перевірте виділені поля');
      return;
    }
    const orderNo = 'F-' + String(Math.floor(1000 + Math.random() * 9000));
    const t = cartTotals(promoApplied);
    localStorage.setItem(
      ORDER_KEY,
      JSON.stringify({
        no: orderNo,
        total: t.total,
        at: Date.now(),
        name: $('#f-name').value.trim(),
      })
    );
    localStorage.removeItem(CART_KEY);
    $('#order-no').textContent = orderNo;
    $('#success-overlay').classList.add('show');
  });
}

/* ---------- lookbook ---------- */
function initLookbook() {
  const scroller = $('#lookbook-scroll');
  const hint = $('#lookbook-hint');
  if (!scroller) return;
  scroller.addEventListener(
    'scroll',
    () => {
      if (scroller.scrollLeft > 20) hint?.classList.add('hide');
    },
    { passive: true }
  );
}

/* ---------- reveals ---------- */
let revealIO;
function observeReveals(root = document) {
  if (!revealIO) {
    revealIO = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            revealIO.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
  }
  $$('.reveal:not(.in)', root).forEach((el) => revealIO.observe(el));
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  document.body.insertAdjacentHTML('beforeend', drawerHTML());
  renderCartCount();
  renderDrawer();
  $$('.cart-btn').forEach((b) =>
    b.addEventListener('click', (e) => {
      if (location.pathname.endsWith('cart.html')) return;
      e.preventDefault();
      openDrawer();
    })
  );
  $('#drawer-close').addEventListener('click', closeDrawer);
  $('#drawer-overlay').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => e.key === 'Escape' && closeDrawer());
  $('.burger')?.addEventListener('click', function () {
    this.classList.toggle('open');
    $('.nav-links').classList.toggle('open');
  });
  initHome();
  initCatalog();
  initProduct();
  initCheckout();
  initLookbook();
  observeReveals();
  setTimeout(() => document.body.classList.add('lines-in'), 80);
});
