import CatalogView from '@/components/CatalogView';

export const metadata = {
  title: 'Каталог — FORMA',
  description:
    'Каталог FORMA: верх, верхній одяг, трикотаж, база й аксесуари — 12 речей дропу SS26, зшитих у Києві.',
};

export default function CatalogPage() {
  return (
    <main>
      <section className="section" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <p className="kicker reveal in">Каталог</p>
          <h1 className="reveal in" style={{ fontSize: 'clamp(32px,4.4vw,58px)', marginTop: 6 }}>
            Дванадцять речей.
            <br />
            Жодної <span className="cob">зайвої</span>.
          </h1>
          <p className="muted reveal in d1" style={{ margin: '18px 0 32px', maxWidth: '52ch' }}>
            Короткий каталог — це чесність: кожна річ відпрацьована на власному виробництві в Києві.
            Обирайте розмір на карточці товару.
          </p>
          <CatalogView />
        </div>
      </section>
    </main>
  );
}
