import { Product, uah } from '@/lib/data';
import TransitionLink from './motion/TransitionLink';

const pad2 = (n: number) => String(n).padStart(2, '0');

export default function ProductCard({ p, index }: { p: Product; index: number }) {
  return (
    <TransitionLink
      className="card"
      href={`/product/${p.id}`}
      data-flip-id={p.id}
      data-i={pad2(index)}
    >
      <div className="imgw">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.img} alt={p.name} loading="lazy" />
      </div>
      <div className="ci">
        <h3>{p.name}</h3>
        <span className="pr">{uah(p.price)}</span>
      </div>
      <div className="tg">
        {p.composition.split(',')[0].replace(' ', '_').toUpperCase()} /{' '}
        {p.sizes.length > 1 ? `${p.sizes[0]}—${p.sizes[p.sizes.length - 1]}` : p.sizes[0]}
      </div>
    </TransitionLink>
  );
}
