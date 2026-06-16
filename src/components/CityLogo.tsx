import { useState } from 'react';
import { getCityIcon, getCityImageUrl } from '@/lib/amenityCityCategoryIcons';

type CityLogoProps = {
  cityName: string;
  iconClassName?: string;
  imageClassName?: string;
};

/** City mark: Stanza Living CDN artwork when available, else Lucide fallback. */
export function CityLogo({
  cityName,
  iconClassName = 'w-7 h-7 text-foreground',
  imageClassName = 'w-7 h-7 object-contain',
}: CityLogoProps) {
  const src = getCityImageUrl(cityName);
  const Icon = getCityIcon(cityName);
  const [imgFailed, setImgFailed] = useState(false);

  if (!src || imgFailed) {
    return <Icon className={iconClassName} aria-hidden />;
  }

  return (
    <img
      src={src}
      alt=""
      className={imageClassName}
      loading="lazy"
      decoding="async"
      onError={() => setImgFailed(true)}
      aria-hidden
    />
  );
}
