import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { DressImage } from '../components/DressImage';
import { Icon } from '../components/Icon';
import { Message } from '../components/Message';
import { Price } from '../components/Price';
import { ProductCard } from '../components/ProductCard';
import { ApiError } from '../lib/api';
import { discountPercent, formatPrice } from '../lib/format';
import { IMAGE_SIZES } from '../lib/image';
import { useProduct, useProducts } from '../lib/queries';
import { useTitle } from '../lib/useTitle';
import type { Product, Size } from '../types';

export function ProductPage() {
  const { id } = useParams();
  if (!id) return <DressGone />;

  // key={id} → a NEW dress gives a fresh component (photo + size reset automatically)
  return <ProductDetails key={id} id={id} />;
}

function ProductDetails({ id }: { id: string }) {
  const { data: product, isPending, error, refetch } = useProduct(id);

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<Size | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useTitle(product?.name ?? 'Dress');

  // ---------- Loading ----------
  if (isPending) {
    return (
      <main
        aria-busy="true"
        className="shell grid animate-pulse gap-8 py-8 md:grid-cols-2 md:gap-12 xl:gap-16"
      >
        <div className="aspect-3/4 rounded-md bg-line" />
        <div className="space-y-4">
          <div className="h-10 w-3/4 rounded bg-line" />
          <div className="h-8 w-1/3 rounded bg-line" />
          <div className="h-12 w-full rounded bg-line" />
        </div>
      </main>
    );
  }

  // ---------- Not found (deleted or wrong link) ----------
  if (error instanceof ApiError && error.status === 404) {
    return <DressGone />;
  }

  // ---------- Other errors ----------
  if (!product) {
    return (
      <main>
        <Message
          title="We couldn't load this dress"
          action={
            <button
              type="button"
              onClick={() => void refetch()}
              className="btn btn-primary"
            >
              Try again
            </button>
          }
        >
          Check your internet connection, then try again.
        </Message>
      </main>
    );
  }

  // ---------- The dress ----------
  const images = product.images;
  const discount = discountPercent(product.price, product.previousPrice);
  const soldOut = isSoldOut(product);
  const selectedStock = product.stock.find((s) => s.size === selectedSize);

  return (
    <main className="shell py-6">
      <Link
        to={`/?category=${product.category.slug}`}
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-muted hover:text-rose"
      >
        <Icon name="back" />
        {product.category.name}
      </Link>

      <div className="mt-2 grid gap-8 md:grid-cols-2 md:gap-12 xl:gap-16">
        {/* ---------- Gallery ---------- */}
        <section aria-label="Photos" className="min-w-0 space-y-3">
          <div className="relative aspect-3/4 overflow-hidden rounded-md bg-line lg:aspect-4/5">
            <DressImage
              url={images[activeImage]?.url}
              alt={product.name}
              color={product.color}
              eager
              width={IMAGE_SIZES.large}
              className={soldOut ? 'opacity-50 grayscale' : ''}
            />
            {discount && !soldOut ? (
              <span className="absolute left-0 top-4 rounded-r bg-zari px-3 py-1 font-bold text-plum">
                {discount}% off
              </span>
            ) : null}
          </div>

          {images.length > 1 ? (
            <div className="flex flex-wrap gap-2">
              {images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  aria-label={`Show photo ${index + 1}`}
                  aria-pressed={index === activeImage}
                  onClick={() => setActiveImage(index)}
                  className={`h-24 w-18 overflow-hidden rounded-md border-2 ${
                    index === activeImage
                      ? 'border-rose'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <DressImage
                    url={image.url}
                    alt=""
                    color={product.color}
                    width={IMAGE_SIZES.preview}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </section>

        {/* ---------- Details ---------- */}
        <section className="min-w-0 space-y-7 self-start md:sticky md:top-24">
          <div className="space-y-4">
            <h1 className="font-display text-4xl wrap-anywhere lg:text-5xl xl:text-6xl">
              {product.name}
            </h1>
            <Price
              price={product.price}
              previousPrice={product.previousPrice}
              large
            />
          </div>

          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-y border-line py-4">
            <dt className="text-muted">Shop code</dt>
            <dd className="font-semibold text-plum">{product.code}</dd>
            {product.color ? (
              <>
                <dt className="text-muted">Colour</dt>
                <dd className="font-semibold text-plum">{product.color}</dd>
              </>
            ) : null}
          </dl>

          {/* Sizes */}
          <div>
            <h2 className="mb-3 text-lg font-semibold">
              {soldOut ? 'Sold out in all sizes' : 'Choose your size'}
            </h2>
            <div className="flex flex-wrap gap-2">
              {product.stock.map((s) => {
                const unavailable = s.quantity === 0;
                const selected = selectedSize === s.size;
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={unavailable}
                    aria-pressed={selected}
                    aria-label={`${sizeName(s.size)}${unavailable ? ', sold out' : ''}`}
                    onClick={() => {
                      setSelectedSize(s.size);
                      setNotice(null);
                    }}
                    className={`min-h-12 min-w-14 rounded-md border px-4 font-semibold transition-colors ${
                      unavailable
                        ? 'cursor-not-allowed border-line text-muted line-through opacity-60'
                        : selected
                          ? 'border-plum bg-plum text-white'
                          : 'border-line bg-white text-plum hover:border-plum'
                    }`}
                  >
                    {sizeName(s.size)}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 min-h-6 font-semibold text-rose-dark" aria-live="polite">
              {selectedStock && selectedStock.quantity <= 2
                ? `Only ${selectedStock.quantity} left in this size`
                : null}
            </p>
          </div>

          {/* Reserve button (Reserve & Try API comes later). Stays in reach on phones. */}
          <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-white p-4 sm:-mx-6 sm:px-6 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!selectedSize}
                onClick={() =>
                  setNotice(
                    `Online reserving is coming soon. For now, visit the shop and ask for code ${product.code}.`,
                  )
                }
                className="btn btn-primary min-h-12 flex-1 text-lg"
              >
                {soldOut
                  ? 'Sold out'
                  : selectedSize
                    ? `Reserve ${selectedSize === 'FREE' ? 'free size' : `size ${selectedSize}`}`
                    : 'Choose a size to reserve'}
              </button>
              <button
                type="button"
                aria-label="Share this dress"
                title="Share this dress"
                onClick={async () => {
                  const message = await shareDress(product);
                  if (message) setNotice(message);
                }}
                className="btn btn-quiet min-h-12 px-4"
              >
                <Icon name="share" />
              </button>
            </div>
            <p role="status" className="text-ink">
              {notice ? <span className="block pt-3">{notice}</span> : null}
            </p>
          </div>

          {product.description ? (
            <div>
              <h2 className="mb-2 text-lg font-semibold">About this dress</h2>
              <p className="max-w-prose whitespace-pre-line text-lg leading-relaxed wrap-anywhere">
                {product.description}
              </p>
            </div>
          ) : null}

          {soldOut ? null : <TryItOn code={product.code} />}
        </section>
      </div>

      <MoreDresses product={product} />
    </main>
  );
}

// How a customer gets from this page to the fitting room
function TryItOn({ code }: { code: string }) {
  return (
    <div className="woven overflow-hidden rounded-md text-white">
      <div className="p-6 sm:p-7">
        <h2 className="text-xl font-bold text-zari">Try it on in the shop</h2>
        <p className="mt-2 max-w-md text-lg text-white/90">
          Visit us and ask our staff for this code, so they can find the dress
          for you.
        </p>
        <p className="font-display mt-4 text-4xl">{code}</p>
      </div>
      <div className="temple-border" />
    </div>
  );
}

// Same category first, then the newest from the rest of the shop to fill the row.
// Sold-out dresses go last.
function MoreDresses({ product }: { product: Product }) {
  const sameCategory = useProducts({ category: product.category.slug, search: '' });
  const newest = useProducts({ category: '', search: '' });

  const firstPage = (query: typeof newest) => query.data?.pages[0]?.items ?? [];
  const related = firstPage(sameCategory);
  const relatedIds = new Set(related.map((item) => item.id));
  const others = [
    ...related,
    ...firstPage(newest).filter((item) => !relatedIds.has(item.id)),
  ]
    .filter((item) => item.id !== product.id)
    .sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)))
    .slice(0, 4);

  if (sameCategory.isPending || newest.isPending || others.length === 0) return null;

  return (
    <section className="mt-16">
      <h2 className="font-display mb-6 text-3xl sm:text-4xl">You may also like</h2>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-4">
        {others.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}

function isSoldOut(product: Product): boolean {
  return product.stock.every((s) => s.quantity === 0);
}

function sizeName(size: Size): string {
  return size === 'FREE' ? 'Free size' : size;
}

// Phone: opens the share menu. Computer: copies the link.
// Returns a message to show, or null if there is nothing to say.
async function shareDress(product: Product): Promise<string | null> {
  const url = window.location.href;
  try {
    if (navigator.share) {
      await navigator.share({
        title: product.name,
        text: `${product.name} (${product.code}), ${formatPrice(product.price)} at DressDrop`,
        url,
      });
      return null;
    }
    await navigator.clipboard.writeText(url);
    return 'Link copied. Paste it anywhere to share this dress.';
  } catch (err) {
    // The person closed the share menu
    if (err instanceof DOMException && err.name === 'AbortError') return null;
    return 'Could not share. Copy the link from the address bar instead.';
  }
}

function DressGone() {
  return (
    <main>
      <Message
        title="This dress is no longer available"
        action={
          <Link to="/" className="btn btn-primary">
            See new arrivals
          </Link>
        }
      >
        It may have been sold or removed from the shop.
      </Message>
    </main>
  );
}
