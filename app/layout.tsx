import type { Metadata } from 'next';
import { Oswald, Onest, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/lib/cart';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Drawer from '@/components/Drawer';
import Toasts from '@/components/Toasts';
import MotionRoot from '@/components/motion/MotionRoot';

const oswald = Oswald({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600'],
  variable: '--font-d-src',
});
const onest = Onest({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-b-src',
});
const jbmono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500'],
  variable: '--font-m-src',
});

export const metadata: Metadata = {
  title: 'FORMA — незалежний український концепт-стор одягу',
  description:
    'FORMA — мінімальний гардероб з максимальним наміром. Незалежне виробництво в Києві, deadstock-тканини, 12 речей поза сезонами.',
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%232B3CFF'/%3E%3Ctext x='8' y='24' font-family='Arial,sans-serif' font-weight='700' font-size='20' fill='%23F1EFEA'%3EF%3C/text%3E%3C/svg%3E",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={`${oswald.variable} ${onest.variable} ${jbmono.variable}`}>
      <body>
        <CartProvider>
          <MotionRoot>
            <Header />
            {children}
            <Footer />
            <Drawer />
            <Toasts />
          </MotionRoot>
        </CartProvider>
      </body>
    </html>
  );
}
