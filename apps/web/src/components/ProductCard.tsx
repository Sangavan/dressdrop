import { Link } from 'react-router';
import { discountPercent, isNew } from '../lib/format';
import type { Product } from '../types';
import { DressImage } from './DressImage';
import { Price } from './Price';

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/dresses/${product.id}`} className="group block rounded-md">
      <ProductCardBody product={product} />
    </Link>
  );
}

// The look of the card without the link (also used for the staff preview)
export function ProductCardBody({ product }: { product: Product }) {
  const sizesInStock = product.stock.filter((s) => s.quantity > 0);
  const soldOut = sizesInStock.length === 0;
  const discount = discountPercent(product.price, product.previousPrice);

  return (
    <>
      <div className="relative aspect-3/4 overflow-hidden rounded-md bg-line">
        <DressImage
          url={product.images[0]?.url}
          alt={product.name}
          color={product.color}
          className={`transition duration-500 group-hover:scale-[1.03] ${
            soldOut ? 'opacity-50 grayscale' : ''
          }`}
        />

        <div className="absolute left-0 top-3 flex flex-col items-start gap-1 text-sm font-bold">
          {soldOut ? (
            <span className="rounded-r bg-white px-2.5 py-0.5 text-plum">
              Sold out
            </span>
          ) : (
            <>
              {discount ? (
                <span className="rounded-r bg-zari px-2.5 py-0.5 text-plum">
                  {discount}% off
                </span>
              ) : null}
              {isNew(product.createdAt) ? (
                <span className="rounded-r bg-rose px-2.5 py-0.5 text-white">
                  New
                </span>
              ) : null}
            </>
          )}
        </div>
      </div>

      <div className="pt-3">
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug group-hover:text-rose">
          {product.name}
        </h3>
        <Price price={product.price} previousPrice={product.previousPrice} />
        <p className="mt-1 text-sm text-muted">
          {product.code}
          {soldOut ? null : (
            <>
              <span aria-hidden="true"> · </span>
              {sizesInStock.map((s) => sizeLabel(s.size)).join(', ')}
            </>
          )}
        </p>
      </div>
    </>
  );
}

function sizeLabel(size: string) {
  return size === 'FREE' ? 'Free size' : size;
}
