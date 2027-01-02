import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useCategories } from '../lib/queries';
import { phoneLink, shop, steps, whatsappLink } from '../lib/shop';

// A long list would make the footer huge. The home page shows all of them.
const MAX_CATEGORIES = 9;

const year = new Date().getFullYear();

const linkClass =
  'inline-block py-1 text-white/85 underline-offset-4 hover:text-zari hover:underline';

export function Footer() {
  const categories = useCategories().data ?? [];

  const contacts = [
    shop.phone && { label: `Call ${shop.phone}`, href: phoneLink(shop.phone) },
    shop.whatsapp && { label: 'WhatsApp', href: whatsappLink(shop.whatsapp) },
    shop.mapUrl && { label: 'Get directions', href: shop.mapUrl },
    shop.facebookUrl && { label: 'Facebook', href: shop.facebookUrl },
    shop.instagramUrl && { label: 'Instagram', href: shop.instagramUrl },
  ].filter((contact) => contact !== '');
  const hasVisit = Boolean(shop.address || shop.hours || contacts.length > 0);

  return (
    <footer className="woven mt-20 overflow-hidden text-white">
      <div className="temple-border rotate-180" />

      <div className={`shell grid gap-x-10 gap-y-10 py-14 sm:grid-cols-2 ${
          hasVisit ? 'lg:grid-cols-[1.6fr_1fr_1.2fr_1fr]' : 'lg:grid-cols-[1.6fr_1fr_1.2fr]'
        }`}>
        <div className="max-w-md">
          <p className="font-display text-4xl text-balance xl:text-5xl">
            Found one you like? Come and try it on.
          </p>
          <p className="mt-4 text-lg text-white/75">
            The latest dresses, live from our shop.
          </p>
        </div>

        <FooterColumn title="How it works">
          <ol className="max-w-60 list-decimal space-y-2 pl-5 text-white/85 marker:font-bold marker:text-zari">
            {steps.map((step) => (
              <li key={step} className="pl-1">
                {step}
              </li>
            ))}
          </ol>
        </FooterColumn>

        <FooterColumn title="Shop">
          <ul className="grid grid-cols-2 gap-x-6">
            <li>
              <Link
                to="/"
                onClick={() => window.scrollTo(0, 0)}
                className={linkClass}
              >
                New arrivals
              </Link>
            </li>
            {categories.slice(0, MAX_CATEGORIES).map((category) => (
              <li key={category.id}>
                <Link
                  to={`/?category=${category.slug}`}
                  onClick={() => window.scrollTo(0, 0)}
                  className={linkClass}
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </FooterColumn>

        {hasVisit ? (
          <FooterColumn title="Visit us">
            <div className="max-w-60 space-y-2 text-white/85">
              {shop.address ? <p>{shop.address}</p> : null}
              {shop.hours ? <p>{shop.hours}</p> : null}
              <ul>
                {contacts.map((contact) => (
                  <li key={contact.label}>
                    <a href={contact.href} className={linkClass}>
                      {contact.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </FooterColumn>
        ) : null}
      </div>

      <div className="shell flex flex-wrap items-center justify-between gap-4 border-t border-white/20 py-6">
        <Link
          to="/"
          onClick={() => window.scrollTo(0, 0)}
          className="flex items-center gap-2.5"
        >
          <img src="/favicon.svg" alt="" className="size-9" />
          <span className="font-display text-2xl">DressDrop</span>
        </Link>
        <p className="text-white/80">© {year} DressDrop</p>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-zari">{title}</h2>
      {children}
    </section>
  );
}
