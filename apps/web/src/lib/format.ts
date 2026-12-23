const lkr = new Intl.NumberFormat('en-LK');

// 4500 → "Rs. 4,500"
export function formatPrice(amount: number): string {
  return `Rs. ${lkr.format(amount)}`;
}

// Was this dress added in the last 7 days?
export function isNew(createdAt: string, days = 7): boolean {
  const ageInMs = Date.now() - new Date(createdAt).getTime();
  return ageInMs < days * 24 * 60 * 60 * 1000;
}

// 6000 → 4500 gives 25 (percent off). No drop → null
export function discountPercent(
  price: number,
  previousPrice: number | null,
): number | null {
  if (!previousPrice || previousPrice <= price) return null;
  const percent = Math.round((1 - price / previousPrice) * 100);
  return percent > 0 ? percent : null;
}
