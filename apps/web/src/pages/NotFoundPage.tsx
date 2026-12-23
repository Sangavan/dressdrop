import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center">
      <p className="text-5xl">🧭</p>
      <h2 className="mt-4 text-2xl font-semibold text-gray-800">
        Page not found
      </h2>
      <p className="mt-2 text-gray-600">
        The page you're looking for doesn't exist.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-xl bg-rose-600 px-5 py-2 font-medium text-white hover:bg-rose-700"
      >
        Go to New Arrivals
      </Link>
    </main>
  );
}
