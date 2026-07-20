'use client';

import { usePathname } from 'next/navigation';
import TransitionLink from './motion/TransitionLink';
import { useCart } from '@/lib/cart';

const links = [
  { href: '/catalog', label: '[КАТАЛОГ]' },
  { href: '/lookbook', label: '[ЛУКБУК]' },
  { href: '/about', label: '[ПРО НАС]' },
];

const pad2 = (n: number) => String(n).padStart(2, '0');

export default function Header() {
  const { count, setDrawerOpen } = useCart();
  const path = usePathname();

  return (
    <header className="site-head vt-header">
      <div className="wrap">
        <TransitionLink className="logo" href="/">
          FOR<i>M</i>A
        </TransitionLink>
        <nav className="nav-links" id="nav-links">
          {links.map((l) => (
            <TransitionLink
              key={l.href}
              href={l.href}
              className={path?.startsWith(l.href) ? 'active' : ''}
            >
              {l.label}
            </TransitionLink>
          ))}
        </nav>
        <button className="cart-btn" id="cart-btn" onClick={() => setDrawerOpen(true)}>
          CART_{pad2(count)}
        </button>
        <button
          className="burger"
          aria-label="Меню"
          onClick={(e) => {
            e.currentTarget.classList.toggle('open');
            document.getElementById('nav-links')?.classList.toggle('open');
          }}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </header>
  );
}
