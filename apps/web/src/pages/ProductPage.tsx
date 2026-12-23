import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ApiError, api } from '../lib/api';
import { discountPercent, formatPrice } from '../lib/format';
import type { Product, Size } from '../types';

const PLACEHOLDER = 'https://placehold.co/600x800?text=No+photo';

export function ProductPage() {
  const { id } = useParams();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<Size | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let ignore = false;

    setLoading(true);
    setNotFound(false);
    setError(null);
    setActiveImage(0);
    setSelectedSize(null);
    setNotice(null);

    api<Product>(`/products/${encodeURIComponent(id)}`)
      .then((data) => {
        if (!ignore) setProduct(data);
      })
      .catch((err: unknown) => {
        if (ignore) return;
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
        } else {
          setError(err instanceof Error ? err.message : 'Could not load this dress');
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  // ---------- Loading ----------
  if (loading) {
    return (
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2">
        <div className="aspect-[3/4] animate-pulse rounded-2xl bg-gray-200" />
        <div className="space-y-4">
          <div className="h-6 w-1/3 animate-pulse rounded bg-gray-200" />
          <div className="h-10 w-2/3 animate-pulse rounded bg-gray-200" />
          <div className="h-8 w-1/4 animate-pulse rounded bg-gray-200" />
        </div>
      </main>
    );
  }

  // ---------- Not found (deleted or wrong link) ----------
  if (notFound) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-5xl">🙈</p>
        <h2 className="mt-4 text-2xl font-semibold text-gray-800">
          This dress is no longer available
        </h2>
        <p className="mt-2 text-gray-600">
          It may have been sold or removed from the shop.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-rose-600 px-5 py-2 font-medium text-white hover:bg-rose-700"
        >
          See new arrivals
        </Link>
      </main>
    );
  }

  // ---------- Other errors ----------
  if (error || !product) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-xl bg-red-100 p-4 text-red-700">
          ❌ {error ?? 'Something went wrong'}
        </div>
      </main>
    );
  }

  // ---------- The dress ----------
  const images = product.images.length > 0 ? product.images : null;
  const mainImage = images?.[activeImage]?.url ?? PLACEHOLDER;
  const discount = discountPercent(product.price, product.previousPrice);
  const soldOut = product.stock.every((s) => s.quantity === 0);
  const selectedStock = product.stock.find((s) => s.size === selectedSize);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/" className="text-sm text-rose-600 hover:underline">
        ← Back to New Arrivals
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        {/* ---------- Gallery ---------- */}
        <section className="space-y-3">
          <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-gray-100">
            <img
              src={mainImage}
              alt={product.name}
              className={`h-full w-full object-cover ${soldOut ? 'opacity-50 grayscale' : ''}`}
            />
          </div>

          {images && images.length > 1 ? (
            <div className="flex gap-2">
              {images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`h-20 w-16 overflow-hidden rounded-lg border-2 ${
                    index === activeImage ? 'border-rose-500' : 'border-transparent'
                  }`}
                >
                  <img
                    src={image.url}
                    alt={`${product.name} photo ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </section>

        {/* ---------- Details ---------- */}
        <section className="space-y-5">
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-400">
              {product.category.name} · {product.code}
            </p>
            <h2 className="mt-1 text-3xl font-semibold text-gray-800">
              {product.name}
            </h2>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-rose-600">
              {formatPrice(product.price)}
            </span>
            {discount && product.previousPrice ? (
              <>
                <span className="text-lg text-gray-400 line-through">
                  {formatPrice(product.previousPrice)}
                </span>
                <span className="rounded-full bg-amber-500 px-2 py-0.5 text-sm font-semibold text-white">
                  -{discount}%
                </span>
              </>
            ) : null}
          </div>

          {product.color ? (
            <p className="text-gray-700">
              <span className="font-medium">Colour:</span> {product.color}
            </p>
          ) : null}

          {/* Sizes */}
          <div>
            <p className="mb-2 font-medium text-gray-700">
              {soldOut ? 'Sold out in all sizes 😢' : 'Choose your size:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {product.stock.map((s) => {
                const unavailable = s.quantity === 0;
                const selected = selectedSize === s.size;
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={unavailable}
                    onClick={() => {
                      setSelectedSize(s.size);
                      setNotice(null);
                    }}
                    className={`min-w-12 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                      unavailable
                        ? 'cursor-not-allowed border-gray-200 text-gray-300 line-through'
                        : selected
                          ? 'border-rose-600 bg-rose-600 text-white'
                          : 'border-gray-300 bg-white text-gray-700 hover:border-rose-400'
                    }`}
                  >
                    {s.size}
                  </button>
                );
              })}
            </div>

            {selectedStock && selectedStock.quantity <= 2 ? (
              <p className="mt-2 text-sm font-medium text-amber-600">
                ⚠️ Only {selectedStock.quantity} left in this size!
              </p>
            ) : null}
          </div>

          {/* Reserve button (Reserve & Try API comes later) */}
          <div className="space-y-2">
            <button
              type="button"
              disabled={!selectedSize}
              onClick={() =>
                setNotice('Reserve & Try is coming soon. We are building it next! 🛍️')
              }
              className="w-full rounded-xl bg-rose-600 py-3 font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {selectedSize ? `Reserve size ${selectedSize} & try in shop` : 'Choose a size to reserve'}
            </button>
            {notice ? (
              <p className="text-center text-sm text-gray-600">{notice}</p>
            ) : null}
          </div>

          {product.description ? (
            <div className="rounded-xl bg-white p-4">
              <h3 className="mb-1 font-medium text-gray-800">About this dress</h3>
              <p className="whitespace-pre-line text-gray-600">
                {product.description}
              </p>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
