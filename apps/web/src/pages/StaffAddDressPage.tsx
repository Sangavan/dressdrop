import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { DressImage } from '../components/DressImage';
import { Icon } from '../components/Icon';
import { ProductCardBody } from '../components/ProductCard';
import { api } from '../lib/api';
import { useTitle } from '../lib/useTitle';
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

export function StaffAddDressPage() {
  useTitle('Add a dress');
  const navigate = useNavigate();
  const [openedAt] = useState(() => new Date().toISOString());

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

  // What customers will see, updated while you type
  const preview: Product = {
    id: 'preview',
    code: code || 'Code',
    name: name.trim() || 'Dress name',
    description: null,
    price: priceNumber > 0 ? priceNumber : 0,
    previousPrice: null,
    color: color.trim() || null,
    isActive: true,
    createdAt: openedAt,
    category: categories.find((c) => c.id === categoryId) ?? {
      id: '',
      name: '',
      slug: '',
    },
    images: imageUrls
      .slice(0, 1)
      .map((url) => ({ id: url, url, position: 0 })),
    stock: stockItems.map((item) => ({ id: item.size, ...item })),
  };

  return (
    <main className="shell py-6">
      <Link
        to="/"
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-muted hover:text-rose"
      >
        <Icon name="back" />
        New arrivals
      </Link>
      <h1 className="font-display mt-2 text-4xl">Add a dress</h1>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_20rem] xl:gap-16">
        <form
          className="space-y-10"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <FormSection title="Details">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Red Bridal Saree"
                  maxLength={100}
                  className="field"
                />
              </Field>
              <Field label="Shop code">
                <input
                  required
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.toUpperCase().replace(/\s/g, ''))
                  }
                  placeholder="A107"
                  maxLength={20}
                  className="field"
                />
              </Field>
              <Field label="Category">
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="field"
                >
                  <option value="">Choose…</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Price in rupees">
                <input
                  required
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="4500"
                  className="field"
                />
              </Field>
              <Field label="Colour" optional>
                <input
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="Red"
                  maxLength={30}
                  className="field"
                />
              </Field>
            </div>
            <Field label="Description" optional>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Pure silk with gold border…"
                maxLength={1000}
                className="field"
              />
            </Field>
          </FormSection>

          <FormSection
            title="Sizes and stock"
            hint={
              totalPieces > 0
                ? `${totalPieces} piece${totalPieces === 1 ? '' : 's'} in total`
                : 'Tap + for each piece you have'
            }
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {ALL_SIZES.map((size) => (
                <div
                  key={size}
                  className={`flex items-center justify-between rounded-md border py-1.5 pl-4 pr-1.5 ${
                    stock[size] > 0 ? 'border-plum bg-white' : 'border-line'
                  }`}
                >
                  <span className="font-semibold text-plum">
                    {size === 'FREE' ? 'Free size' : size}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={stock[size] === 0}
                      onClick={() => changeQuantity(size, -1)}
                      className="btn btn-quiet px-3"
                      aria-label={`Less ${size}`}
                    >
                      <Icon name="minus" />
                    </button>
                    <span className="w-10 text-center text-lg font-semibold tabular-nums">
                      {stock[size]}
                    </span>
                    <button
                      type="button"
                      onClick={() => changeQuantity(size, 1)}
                      className="btn btn-quiet px-3"
                      aria-label={`More ${size}`}
                    >
                      <Icon name="plus" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </FormSection>

          <FormSection title="Photos" hint="The first photo is the main one">
            <Field label="Photo links, one per line, up to 8" optional>
              <textarea
                rows={3}
                value={imageText}
                onChange={(e) => setImageText(e.target.value)}
                placeholder="https://…"
                className="field"
              />
            </Field>
            {imageUrls.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {imageUrls.slice(0, 8).map((url, index) => (
                  <div
                    key={`${index}-${url}`}
                    className="h-24 w-18 overflow-hidden rounded-md bg-line"
                  >
                    <DressImage
                      url={url}
                      alt={`Photo ${index + 1}`}
                      color={color}
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </FormSection>

          <div className="space-y-4">
            {error ? (
              <p
                role="alert"
                className="rounded-md border border-rose bg-rose-tint p-4 font-semibold text-rose-dark"
              >
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary min-h-12 w-full text-lg sm:w-auto sm:px-10"
            >
              {saving ? 'Saving…' : 'Save dress'}
            </button>
          </div>
        </form>

        <aside className="hidden lg:sticky lg:top-24 lg:block">
          <h2 className="mb-3 text-lg font-semibold">Customer view</h2>
          <ProductCardBody product={preview} />
        </aside>
      </div>
    </main>
  );
}

type FormSectionProps = {
  title: string;
  hint?: string;
  children: ReactNode;
};

function FormSection({ title, hint, children }: FormSectionProps) {
  return (
    <section className="space-y-5 border-t border-line pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-2xl font-bold">{title}</h2>
        {hint ? <p className="text-muted">{hint}</p> : null}
      </div>
      {children}
    </section>
  );
}

type FieldProps = {
  label: string;
  optional?: boolean;
  children: ReactNode;
};

function Field({ label, optional, children }: FieldProps) {
  return (
    <label className="block space-y-1.5">
      <span className="block font-semibold text-plum">
        {label}
        {optional ? (
          <span className="font-normal text-muted"> (optional)</span>
        ) : null}
      </span>
      {children}
    </label>
  );
}
