import { Link } from 'react-router';
import { Message } from '../components/Message';
import { useTitle } from '../lib/useTitle';

export function NotFoundPage() {
  useTitle('Page not found');

  return (
    <main>
      <Message
        title="Page not found"
        action={
          <Link to="/" className="btn btn-primary">
            See new arrivals
          </Link>
        }
      >
        The page you're looking for doesn't exist.
      </Message>
    </main>
  );
}
