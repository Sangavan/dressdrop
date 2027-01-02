import { discountPercent, formatPrice } from '../lib/format';

type PriceProps = {
  price: number;
  previousPrice: number | null;
  large?: boolean;
};

export function Price({ price, previousPrice, large }: PriceProps) {
  const dropped = discountPercent(price, previousPrice) !== null;

  return (
    <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
      <span className={`font-bold text-plum ${large ? 'text-3xl' : 'text-lg'}`}>
        {formatPrice(price)}
      </span>
      {dropped && previousPrice ? (
        <s className={`text-muted ${large ? 'text-lg' : 'text-sm'}`}>
          <span className="sr-only">Was </span>
          {formatPrice(previousPrice)}
        </s>
      ) : null}
    </p>
  );
}
