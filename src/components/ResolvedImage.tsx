import { ImageOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { extractMediaAssetId, resolveMediaUrl } from '../lib/firebase';

interface ResolvedImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export function ResolvedImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
}: ResolvedImageProps) {
  const [resolved, setResolved] = useState<string>(() =>
    extractMediaAssetId(src) ? '' : src
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);

    if (!src) {
      setResolved('');
      return;
    }

    if (!extractMediaAssetId(src)) {
      setResolved(src);
      return;
    }

    resolveMediaUrl(src)
      .then((url) => {
        if (!active) return;
        if (url) {
          setResolved(url);
        } else {
          setFailed(true);
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#141416] text-neutral-500 ${className}`}
        role="img"
        aria-label={alt || 'Imagem indisponível'}
      >
        <ImageOff className="h-6 w-6 opacity-50" />
      </div>
    );
  }

  if (!resolved) {
    return (
      <div
        aria-hidden="true"
        className={`animate-pulse bg-gradient-to-br from-[#1b1b1f] to-[#101012] ${className}`}
      />
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
