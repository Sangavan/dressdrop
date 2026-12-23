import { Link } from 'react-router';
import { UserMenu } from './UserMenu';

export function Header() {
  return (
    <header className="sticky top-0 z-10 bg-white/90 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="block">
          <h1 className="text-2xl font-bold text-rose-600">👗 DressDrop</h1>
          <p className="hidden text-xs text-gray-500 sm:block">
            The latest dresses, live from our shop
          </p>
        </Link>
        <UserMenu />
      </div>
    </header>
  );
}
