import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../lib/api';
import { formatPrice } from '../lib/format';
import type { Category, Product, Size } from '../types';

const ALL_SIZES: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'FREE'];

const emptyStock = (): Record<Size, number> => ({
  XS: 0,
  S: 0,
  M: 0,
  L: 0,
  XL: 0,
  XXL: 0,
  FREE: 0,
});

const inputClass =
  'w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100';

export function StaffAddDressPage() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [color, setColor] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [stock, setStock] = useState<Record<Size, number>>(emptyStock);
  const [imageText, setImageText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Category[]>('/categories')
      .then(setCategories)
      .catch(() => setError('Could not load categories'));
  }, []);

  // Values worked out from the form (recalculated on every change)
  const imageUrls = imageText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const stockItems = ALL_SIZES.filter((size) => stock[size] > 0).map(
    (size) => ({ size, quantity: stock[size] }),
  );
  const priceNumber = Number(price);
  const totalPieces = stockItems.reduce((sum, item) => sum + item.quantity, 0);

  function changeQuantity(size: Size, change: number) {
    setStock((current) => ({
      ...current,
      [size]: Math.max(0, Math.min(1000, current[size] + change)),
    }));
  }

  async function submit() {
    setError(null);

    // Quick friendly checks (the API checks everything again)
    if (!categoryId) {
      setError('Please choose a category');
      return;
    }
    if (!Number.isInteger(priceNumber) || priceNumber < 1) {
      setError('Price must be a whole number in rupees (e.g. 4500)');
      return;
    }
    if (stockItems.length === 0) {
      setError('Add at least one size with quantity (tap +)');
      return;
    }

    setSaving(true);
    try {
      const created = await api<Product>('/products', {
        method: 'POST',
        body: JSON.stringify({
          code,
          name: name.trim(),
          price: priceNumber,
          color: color.trim() || undefined,
          description: description.trim() || undefined,
          categoryId,
          stock: stockItems,
          imageUrls,
        }),
      });
      navigate(`/dresses/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the dress');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/" className="text-sm text-rose-600 hover:underline">
        ← Back to New Arrivals
      </Link>
      <h2 className="mt-2 text-3xl font-semibold text-gray-800">
        Add a new dress ➕
      </h2>

      <form
        className="mt-6 space-y-6 rounded-2xl bg-white p-6 shadow-sm"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        {/* Code + Category */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-gray-700">Code *</span>
            <input
              required
              value={code}
              onChange={(e) =>
                setCode(e.target.value.toUpperCase().replace(/\s/g, ''))
              }
              placeholder="A107"
              maxLength={20}
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-gray-700">Category *</span>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={inputClass}
            >
              <option value="">Choose…</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Name */}
        <label className="block space-y-1">
          <span className="text-sm font-medium text-gray-700">Name *</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Red Bridal Saree"
            maxLength={100}
            className={inputClass}
          />
        </label>

        {/* Price + Colour */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-gray-700">
              Price (Rs) *
            </span>
            <input
              required
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="4500"
              className={inputClass}
            />
            {priceNumber > 0 ? (
              <span className="text-sm text-rose-600">
                → {formatPrice(priceNumber)}
              </span>
            ) : null}
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-gray-700">Colour</span>
            <input
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="Red"
              maxLength={30}
              className={inputClass}
            />
          </label>
        </div>

        {/* Sizes */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">
            Sizes & quantity * <span className="text-gray-400">(tap + / −)</span>
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {ALL_SIZES.map((size) => (
              <div
                key={size}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
                  stock[size] > 0
                    ? 'border-rose-300 bg-rose-50'
                    : 'border-gray-200'
                }`}
              >
                <span className="w-10 font-semibold text-gray-700">{size}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => changeQuantity(size, -1)}
                    className="h-8 w-8 rounded-full bg-gray-100 text-lg leading-none hover:bg-gray-200"
                    aria-label={`Less ${size}`}
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-medium">
                    {stock[size]}
                  </span>
                  <button
                    type="button"
                    onClick={() => changeQuantity(size, 1)}
                    className="h-8 w-8 rounded-full bg-rose-600 text-lg leading-none text-white hover:bg-rose-700"
                    aria-label={`More ${size}`}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-500">
            Total: {totalPieces} piece{totalPieces === 1 ? '' : 's'}
          </p>
        </div>

        {/* Photos */}
        <div className="space-y-2">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-gray-700">
              Photo links <span className="text-gray-400">(one per line, max 8)</span>
            </span>
            <textarea
              rows={3}
              value={imageText}
              onChange={(e) => setImageText(e.target.value)}
              placeholder="https://picsum.photos/seed/a107/600/800"
              className={inputClass}
            />
          </label>
          {imageUrls.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {imageUrls.slice(0, 8).map((url) => (
                <img
                  key={url}
                  src={url}
                  alt="Preview"
                  className="h-24 w-18 rounded-lg bg-gray-100 object-cover"
                />
              ))}
            </div>
          ) : null}
          <p className="text-xs text-gray-400">
            📷 Uploading photos from the phone comes later (with AWS S3).
          </p>
        </div>

        {/* Description */}
        <label className="block space-y-1">
          <span className="text-sm font-medium text-gray-700">Description</span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Pure silk with gold border…"
            maxLength={1000}
            className={inputClass}
          />
        </label>

        {/* Error + Save */}
        {error ? (
          <div className="rounded-xl bg-red-100 p-3 text-sm text-red-700">
            ❌ {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-rose-600 py-3 font-semibold text-white hover:bg-rose-700 disabled:bg-gray-300"
        >
          {saving ? 'Saving…' : '✅ Save dress'}
        </button>
      </form>
    </main>
  );
}
