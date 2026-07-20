import TransitionLink from './motion/TransitionLink';

export default function Footer() {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div>
          <TransitionLink className="logo" href="/">
            FOR<i>M</i>A
          </TransitionLink>
          <p className="about-f" style={{ marginTop: 14 }}>
            Незалежний український концепт-стор. Київ. Дропи двічі на рік.
          </p>
        </div>
        <div>
          <h4>Магазин</h4>
          <TransitionLink href="/catalog">Каталог</TransitionLink>
          <TransitionLink href="/lookbook">Лукбук</TransitionLink>
          <TransitionLink href="/about">Про нас</TransitionLink>
        </div>
        <div>
          <h4>Контакти</h4>
          <a href="tel:+380441234567">+38 (044) 123 45 67</a>
          <a href="mailto:hello@forma.ua">hello@forma.ua</a>
          <TransitionLink href="/about">Шоурум у Києві</TransitionLink>
        </div>
      </div>
      <div className="foot-bottom">
        <div className="wrap">
          <span>© 2026 FORMA. Демо-проєкт.</span>
          <span>Зроблено в тиші</span>
        </div>
      </div>
    </footer>
  );
}
