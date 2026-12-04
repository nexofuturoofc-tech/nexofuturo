import { useEffect, useState } from 'react';
import { OFFICIAL_LOGO_URL } from '../constants/branding';
import { extractMediaAssetId, resolveMediaUrl } from '../lib/firebase';

interface OfficialLogoProps {
  src?: string;
  className?: string;
  imgClassName?: string;
  alt?: string;
  alwaysDarkSurface?: boolean;
}

export function OfficialLogo({
  src,
  className = '',
  imgClassName = 'h-11 w-auto',
  alt = 'Nexo Futuro',
  alwaysDarkSurface = false,
}: OfficialLogoProps) {
  const targetSrc = src?.trim() || OFFICIAL_LOGO_URL;
  const [resolvedSrc, setResolvedSrc] = useState<string>(() =>
    extractMediaAssetId(targetSrc) ? OFFICIAL_LOGO_URL : targetSrc
  );

  useEffect(() => {
    let active = true;
    if (!extractMediaAssetId(targetSrc)) {
      setResolvedSrc(targetSrc);
      return;
    }
    resolveMediaUrl(targetSrc)
      .then((url) => {
        if (active && url) setResolvedSrc(url);
      })
      .catch(() => {
        if (active) setResolvedSrc(OFFICIAL_LOGO_URL);
      });
    return () => {
      active = false;
    };
  }, [targetSrc]);

  const contourClass = alwaysDarkSurface
    ? '[filter:drop-shadow(0_4px_14px_rgba(0,0,0,0.45))]'
    : '[filter:drop-shadow(0_0_1px_rgba(8,8,8,0.92))_drop-shadow(0_1px_2px_rgba(8,8,8,0.42))] dark:[filter:drop-shadow(0_4px_14px_rgba(0,0,0,0.45))]';

  return (
    <span className={`inline-flex items-center justify-center bg-transparent ${className}`}>
      <img
        src={resolvedSrc}
        alt={alt || 'Nexo Futuro'}
        referrerPolicy="no-referrer"
        draggable={false}
        onError={() => {
          if (resolvedSrc !== OFFICIAL_LOGO_URL) {
            setResolvedSrc(OFFICIAL_LOGO_URL);
          }
        }}
        className={`w-auto object-contain select-none ${contourClass} ${imgClassName}`}
      />
    </span>
  );
}
