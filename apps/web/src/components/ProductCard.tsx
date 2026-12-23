import { Link } from 'react-router';
import { discountPercent, formatPrice, isNew } from '../lib/format';
import type { Product } from '../types';

const PLACEHOLDER = 'https://placehold.co/600x800?text=No+photo';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const image = product.images[0]?.url ?? PLACEHOLDER;
  const sizesInStock = product.stock.filter((s) => s.quantity > 0);
  const soldOut = sizesInStock.length === 0;
  const discount = discountPercent(product.price, product.previousPrice);

  return (
    <Link
      to={`/dresses/${product.id}`}
      className="group block overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-md"
    >
      {/* Photo + badges */}
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
            soldOut ? 'opacity-50 grayscale' : ''
          }`}
        />

        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {isNew(product.createdAt) ? (
            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white">
              NEW
            </span>
          ) : null}
          {discount ? (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-semibold text-white">
              -{discount}%
            </span>
          ) : null}
        </div>

        {soldOut ? (
          <span className="absolute inset-x-0 bottom-0 bg-black/60 py-1 text-center text-sm font-semibold text-white">
            Sold out
          </span>
        ) : null}
      </div>

      {/* Details */}
      <div className="space-y-2 p-3">
        <p className="text-xs uppercase tracking-wide text-gray-400">
          {product.category.name} · {product.code}
        </p>
        <h3 className="line-clamp-1 font-medium text-gray-800">
          {product.name}
        </h3>

        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-rose-600">
            {formatPrice(product.price)}
          </span>
          {discount && product.previousPrice ? (
            <span className="text-sm text-gray-400 line-through">
              {formatPrice(product.previousPrice)}
            </span>
          ) : null}
        </div>

        {!soldOut ? (
          <div className="flex flex-wrap gap-1">
            {sizesInStock.map((s) => (
              <span
                key={s.id}
                className="rounded border border-gray-200 px-1.5 text-xs text-gray-600"
              >
                {s.size}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </Link>
  );
}
