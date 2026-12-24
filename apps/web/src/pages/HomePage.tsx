import { useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { useCategories, useProducts } from '../lib/queries';

export function HomePage() {
  const [activeCategory, setActiveCategory] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const categoriesQuery = useCategories();
  const productsQuery = useProducts({ category: activeCategory, search });

  const categories = categoriesQuery.data ?? [];
  const products = productsQuery.data?.pages.flatMap((page) => page.items) ?? [];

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
          onClick={() => setActiveCategory('')}
        />
        {categories.map((category) => (
          <CategoryPill
            key={category.id}
            label={category.name}
            active={activeCategory === category.slug}
            onClick={() => setActiveCategory(category.slug)}
          />
        ))}
      </div>

      {/* Loading skeletons */}
      {productsQuery.isPending ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="aspect-3/4 animate-pulse rounded-2xl bg-gray-200"
            />
          ))}
        </div>
      ) : null}

      {/* Error */}
      {productsQuery.isError ? (
        <div className="rounded-xl bg-red-100 p-4 text-red-700">
          ❌ {productsQuery.error.message}
        </div>
      ) : null}

      {/* Empty state */}
      {productsQuery.isSuccess && products.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center text-gray-500">
          No dresses found 👗 Try another category or search.
        </div>
      ) : null}

      {/* Dress grid */}
      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : null}

      {/* Load more */}
      {productsQuery.hasNextPage ? (
        <div className="text-center">
          <button
            type="button"
            disabled={productsQuery.isFetchingNextPage}
            onClick={() => void productsQuery.fetchNextPage()}
            className="rounded-xl border border-rose-300 bg-white px-6 py-2 font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
          >
            {productsQuery.isFetchingNextPage ? 'Loading…' : 'Load more'}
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
