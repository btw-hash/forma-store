import { Product, CATEGORIES, uah } from '@/lib/data';
import TransitionLink from './motion/TransitionLink';

const pad2 = (n: number) => String(n).padStart(2, '0');

export default function ListRow({
  p,
  index,
  onEnter,
  onMove,
  onLeave,
}: {
  p: Product;
  index: number;
  onEnter?: (p: Product) => void;
  onMove?: (e: React.MouseEvent) => void;
  onLeave?: () => void;
}) {
  const catLabel = CATEGORIES.find((c) => c.tag === p.category)?.label ?? '';
  return (
    <TransitionLink
      className="row"
      href={`/product/${p.id}`}
      data-flip-id={p.id}
      onMouseEnter={() => onEnter?.(p)}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <span className="row-i">{pad2(index)}</span>
      <span className="row-name">{p.name}</span>
      <span className="row-cat">{catLabel}</span>
      <span className="row-price">{uah(p.price)}</span>
    </TransitionLink>
  );
}
