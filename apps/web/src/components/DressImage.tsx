import { useState } from 'react';
import { cldImage, IMAGE_SIZES } from '../lib/image';

type DressImageProps = {
  url: string | undefined;
  alt: string;
  color?: string | null;
  className?: string;
  eager?: boolean;
  width?: number; // how wide a photo to download, see IMAGE_SIZES
};

// The dress photo. No photo, or a broken link → folded cloth in the dress colour.
export function DressImage({
  url,
  alt,
  color,
  className = '',
  eager,
  width = IMAGE_SIZES.card,
}: DressImageProps) {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);

  if (!url || url === brokenUrl) {
    return (
      <div
        role="img"
        aria-label={`${alt} (no photo yet)`}
        className={`flex h-full w-full flex-col justify-end ${className}`}
        style={{
          backgroundColor: `color-mix(in oklab, ${clothColor(color)} 55%, #34102b)`,
          backgroundImage:
            'repeating-linear-gradient(90deg, rgb(255 255 255 / 0.13) 0, transparent 9%, rgb(0 0 0 / 0.16) 17%, transparent 20%)',
        }}
      >
        <div className="temple-border mb-[12%]" />
      </div>
    );
  }

  return (
    <img
      src={cldImage(url, width)}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setBrokenUrl(url)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}

// Staff type colours by hand ("Navy Blue"). Use it if the browser knows the name.
function clothColor(color: string | null | undefined): string {
  const name = color?.toLowerCase().replace(/\s/g, '') ?? '';
  return name && CSS.supports('color', name) ? name : '#c8184f';
}
