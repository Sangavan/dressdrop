import { Link, useNavigate, useSearchParams } from 'react-router';
import { Icon } from './Icon';
import { UserMenu } from './UserMenu';

export function Header() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const search = params.get('q') ?? '';

  return (
    <header className="top-0 z-20 border-b border-line bg-white md:sticky">
      <div className="shell flex flex-wrap items-center justify-between gap-x-2 gap-y-3 py-3 sm:gap-x-6 lg:gap-x-10">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="size-9 lg:size-11" />
          <span>
            <span className="font-display block text-2xl text-plum">DressDrop</span>
            <span className="hidden text-sm leading-tight text-muted lg:block">
              Live from our shop
            </span>
          </span>
        </Link>

        {/* key → the box follows the address bar (back button, "clear search") */}
        <form
          key={search}
          role="search"
          className="relative order-last w-full md:order-none md:w-auto md:flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget).get('q');
            const q = String(value ?? '').trim();
            navigate(q ? `/?${new URLSearchParams({ q })}` : '/');
          }}
        >
          <input
            type="search"
            name="q"
            defaultValue={search}
            maxLength={50}
            aria-label="Search dresses by name or code"
            placeholder="Search by name or code, like A102"
            className="field h-12 rounded-full bg-mist pl-5 pr-14 sm:pr-32"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute inset-y-1 right-1 flex w-10 items-center justify-center gap-2 rounded-full bg-zari font-bold text-plum transition-colors hover:bg-plum hover:text-white sm:w-28"
          >
            <Icon name="search" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </form>

        <UserMenu />
      </div>
    </header>
  );
}
