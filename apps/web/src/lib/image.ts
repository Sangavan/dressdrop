// Photo widths in pixels that we ask Cloudinary for
export const IMAGE_SIZES = {
  preview: 300, // staff upload previews and gallery thumbnails
  card: 400, // dress cards and small tiles
  large: 1200, // dress details page and the big photos on the home page
} as const;

/**
 * Returns a resized, optimized Cloudinary link.
 * Non-Cloudinary links (like placehold.co) are returned unchanged.
 */
export function cldImage(url: string, width: number): string {
  const marker = '/image/upload/';
  if (!url.startsWith('https://res.cloudinary.com/') || !url.includes(marker)) {
    return url;
  }
  return url.replace(marker, `${marker}f_auto,q_auto,c_limit,w_${width}/`);
}
