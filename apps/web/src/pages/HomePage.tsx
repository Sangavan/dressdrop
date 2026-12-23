import { useEffect, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { api } from '../lib/api';
import type { Category, Product, ProductList } from '../types';

const PAGE_SIZE = 12;

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load categories once
  useEffect(() => {
    api<Category[]>('/categories')
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  // Load dresses whenever the filter, search or page changes
  useEffect(() => {
    let ignore = false;

    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (activeCategory) params.set('category', activeCategory);
    if (search) params.set('search', search);

    setLoading(true);
    setError(null);

    api<ProductList>(`/products?${params.toString()}`)
      .then((data) => {
        if (ignore) return;
        setProducts((previous) =>
          page === 1 ? data.items : [...previous, ...data.items],
        );
        setTotalPages(data.totalPages);
      })
      .catch((err: unknown) => {
        if (ignore) return;
        setError(err instanceof Error ? err.message : 'Could not load dresses');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [activeCategory, search, page]);

  function selectCategory(slug: string) {
    setActiveCategory(slug);
    setPage(1);
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      {/* Title */}
      <section>
        <h2 className="text-3xl font-semibold text-gray-800">New Arrivals ✨</h2>
        <p className="mt-1 text-gray-600">
          Fresh from our shop: reserve online, try it in store.
        </p>
      </section>

      {/* Search */}
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(searchInput.trim());
          setPage(1);
        }}
      >
        <input
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="🔍 Search by name or code (e.g. A102)"
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
        />
        <button
          type="submit"
          className="rounded-xl bg-rose-600 px-5 py-2 font-medium text-white hover:bg-rose-700"
        >
          Search
        </button>
      </form>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2">
        <CategoryPill
          label="All"
          active={activeCategory === ''}
          onClick={() => selectCategory('')}
        />
        {categories.map((category) => (
          <CategoryPill
            key={category.id}
            label={category.name}
            active={activeCategory === category.slug}
            onClick={() => selectCategory(category.slug)}
          />
        ))}
      </div>

      {/* Error */}
      {error ? (
        <div className="rounded-xl bg-red-100 p-4 text-red-700">❌ {error}</div>
      ) : null}

      {/* Loading skeletons (first page only) */}
      {loading && page === 1 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="aspect-[3/4] animate-pulse rounded-2xl bg-gray-200"
            />
          ))}
        </div>
      ) : null}

      {/* Empty state */}
      {!loading && !error && products.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center text-gray-500">
          No dresses found 👗 Try another category or search.
        </div>
      ) : null}

      {/* Dress grid */}
      {!(loading && page === 1) && products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : null}

      {/* Load more */}
      {page < totalPages ? (
        <div className="text-center">
          <button
            type="button"
            disabled={loading}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-xl border border-rose-300 bg-white px-6 py-2 font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
          >
            {loading ? 'Loading…' : 'Load more'}
          </button>
        </div>
      ) : null}
    </main>
  );
}

type CategoryPillProps = {
  label: string;
  active: boolean;
  onClick: () => void;
};

function CategoryPill({ label, active, onClick }: CategoryPillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
        active
          ? 'bg-rose-600 text-white'
          : 'bg-white text-gray-700 hover:bg-rose-100'
      }`}
    >
      {label}
    </button>
  );
}
