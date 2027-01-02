import { Link, useSearchParams } from 'react-router';
import { DressImage } from '../components/DressImage';
import { Message } from '../components/Message';
import { ProductCard } from '../components/ProductCard';
import { formatPrice } from '../lib/format';
import { IMAGE_SIZES } from '../lib/image';
import { useCategories, useProducts } from '../lib/queries';
import { useTitle } from '../lib/useTitle';
import type { Category, Product } from '../types';

const gridClass =
  'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 lg:gap-y-10';

export function HomePage() {
  // Filters live in the address, so Back and shared links keep them
  const [params] = useSearchParams();
  const activeCategory = params.get('category') ?? '';
  const search = params.get('q') ?? '';
  const filtered = Boolean(activeCategory || search);

  const categoriesQuery = useCategories();
  const productsQuery = useProducts({ category: activeCategory, search });

  const categories = categoriesQuery.data ?? [];
  const products = productsQuery.data?.pages.flatMap((page) => page.items) ?? [];
  const total = productsQuery.data?.pages[0]?.total;

  const categoryName = categories.find((c) => c.slug === activeCategory)?.name;
  const heading = search
    ? `Results for “${search}”`
    : (categoryName ?? 'New arrivals');
  useTitle(heading);

  function categoryLink(slug: string) {
    const next = new URLSearchParams();
    if (slug) next.set('category', slug);
    if (search) next.set('q', search);
    return { search: next.toString() };
  }

  return (
    <main>
      {!filtered ? (
        <>
          <Hero products={products} loading={productsQuery.isPending} />
          <CategoryTiles categories={categories} products={products} />
        </>
      ) : null}

      <section
        id="dresses"
        className="shell scroll-mt-0 pt-12 md:scroll-mt-16"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-display min-w-0 text-3xl wrap-anywhere sm:text-4xl">
            {heading}
          </h2>
          <p className="text-muted" aria-live="polite">
            {total !== undefined
              ? `${total} ${total === 1 ? 'dress' : 'dresses'}`
              : null}
          </p>
        </div>

        <nav
          aria-label="Filter by category"
          className="thin-scroll mb-8 mt-4 flex gap-6 overflow-x-auto border-b border-line"
        >
          <CategoryTab
            label="All"
            to={categoryLink('')}
            active={activeCategory === ''}
          />
          {categories.map((category) => (
            <CategoryTab
              key={category.id}
              label={category.name}
              to={categoryLink(category.slug)}
              active={activeCategory === category.slug}
            />
          ))}
        </nav>

        {productsQuery.isPending ? (
          <div className={gridClass} role="status" aria-label="Loading dresses">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse space-y-3">
                <div className="aspect-3/4 rounded-md bg-line" />
                <div className="h-5 w-3/4 rounded bg-line" />
                <div className="h-5 w-1/3 rounded bg-line" />
              </div>
            ))}
          </div>
        ) : null}

        {productsQuery.isError && products.length === 0 ? (
          <Message
            title="We couldn't load the dresses"
            action={
              <button
                type="button"
                onClick={() => void productsQuery.refetch()}
                className="btn btn-primary"
              >
                Try again
              </button>
            }
          >
            Check your internet connection, then try again.
          </Message>
        ) : null}

        {productsQuery.isSuccess && products.length === 0 ? (
          <Message
            title={filtered ? 'No dresses found' : 'New dresses are on the way'}
            action={
              filtered ? (
                <Link to="/" className="btn btn-primary">
                  See all dresses
                </Link>
              ) : null
            }
          >
            {filtered
              ? 'Try another category, or search for a shorter name or code.'
              : 'Nothing is listed right now. Please check back soon.'}
          </Message>
        ) : null}

        {products.length > 0 ? (
          <div className={gridClass}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : null}

        {productsQuery.hasNextPage ? (
          <div className="mt-12 text-center">
            <button
              type="button"
              disabled={productsQuery.isFetchingNextPage}
              onClick={() => void productsQuery.fetchNextPage()}
              className="btn btn-quiet px-8"
            >
              {productsQuery.isFetchingNextPage ? 'Loading…' : 'Show more dresses'}
            </button>
            {productsQuery.isFetchNextPageError ? (
              <p role="alert" className="mt-3 text-rose-dark">
                Could not load more. Please try again.
              </p>
            ) : null}
          </div>
        ) : null}
      </section>
    </main>
  );
}

// ---------- Hero: one big and two small dresses, those with a photo first ----------
function Hero({ products, loading }: { products: Product[]; loading: boolean }) {
  const featured = [
    ...products.filter((p) => p.images.length > 0),
    ...products.filter((p) => p.images.length === 0),
  ].slice(0, 3);

  return (
    <section className="woven overflow-hidden text-white">
      <div className="shell grid items-center gap-x-12 gap-y-9 py-10 lg:grid-cols-[1fr_1.15fr] lg:py-12">
        <div>
          <h1 className="font-display text-4xl text-white sm:text-6xl lg:text-5xl xl:text-6xl 2xl:text-7xl">
            <span className="block">See it here.</span>{' '}
            <span className="block">Try it on in the shop.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-white/85 xl:text-xl">
            Browse what just came in, check your size is in stock, then visit us
            to try it on.
          </p>
          <a
            href="#dresses"
            className="btn mt-8 min-h-13 bg-zari px-7 text-lg text-plum hover:bg-white"
          >
            See new arrivals
          </a>
        </div>

        {loading || featured.length > 0 ? (
          <div className="grid h-96 grid-cols-[1.45fr_1fr] grid-rows-2 gap-3 sm:h-120 sm:gap-4 xl:h-136">
            {loading
              ? [0, 1, 2].map((index) => (
                  <div
                    key={index}
                    className="animate-pulse rounded-md bg-plum-soft first:row-span-2"
                  />
                ))
              : featured.map((product, index) => (
                  <PhotoLink
                    key={product.id}
                    to={`/dresses/${product.id}`}
                    title={product.name}
                    note={formatPrice(product.price)}
                    product={product}
                    eager
                    className={heroTile(index, featured.length)}
                  />
                ))}
          </div>
        ) : null}
      </div>
      <div className="temple-border" />
    </section>
  );
}

// First photo is tall. With only 1 or 2 dresses, they stretch to fill the space.
function heroTile(index: number, count: number): string {
  if (count === 1) return 'col-span-2 row-span-2';
  return index === 0 || count === 2 ? 'row-span-2' : '';
}

// ---------- Category tiles, each with the newest photo from that category ----------
function CategoryTiles({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  if (categories.length < 2) return null;

  return (
    <section className="shell pt-12">
      <h2 className="font-display mb-6 text-3xl sm:text-4xl">Shop by category</h2>
      {/* Up to 4 fit on a phone as a 2×2 block. More than that → swipe sideways. */}
      <div
        className={`thin-scroll grid gap-3 overflow-x-auto sm:auto-cols-[minmax(13rem,1fr)] sm:grid-flow-col sm:grid-cols-none sm:gap-5 ${
          categories.length > 4 ? 'auto-cols-[42%] grid-flow-col pb-3' : 'grid-cols-2'
        }`}
      >
        {categories.map((category) => {
          const own = products.filter((p) => p.category.id === category.id);
          return (
            <PhotoLink
              key={category.id}
              to={`/?category=${category.slug}`}
              title={category.name}
              product={own.find((p) => p.images.length > 0) ?? own[0]}
              className="h-36 sm:h-60"
              onClick={() => window.scrollTo(0, 0)}
            />
          );
        })}
      </div>
    </section>
  );
}

type PhotoLinkProps = {
  to: string;
  title: string;
  note?: string;
  product?: Product;
  eager?: boolean;
  className?: string;
  onClick?: () => void;
};

// A photo that is a link, with its name written over the bottom
function PhotoLink({
  to,
  title,
  note,
  product,
  eager,
  className = '',
  onClick,
}: PhotoLinkProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`group relative block min-h-0 overflow-hidden rounded-md bg-plum-soft -outline-offset-3 ${className}`}
    >
      <div className="absolute inset-0" aria-hidden="true">
        <DressImage
          url={product?.images[0]?.url}
          alt=""
          color={product?.color}
          eager={eager}
          width={eager ? IMAGE_SIZES.large : IMAGE_SIZES.card}
          className="transition duration-500 group-hover:scale-[1.04]"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/50 to-transparent px-4 pb-3 pt-14 text-white">
        <p className="text-lg font-bold leading-tight group-hover:text-zari sm:text-xl">
          {title}
        </p>
        {note ? <p className="tabular-nums text-white/90">{note}</p> : null}
      </div>
    </Link>
  );
}

type CategoryTabProps = {
  label: string;
  to: { search: string };
  active: boolean;
};

function CategoryTab({ label, to, active }: CategoryTabProps) {
  return (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      className={`shrink-0 whitespace-nowrap border-b-3 py-3 font-semibold -outline-offset-2 transition-colors ${
        active
          ? 'border-rose text-plum'
          : 'border-transparent text-muted hover:text-plum'
      }`}
    >
      {label}
    </Link>
  );
}
