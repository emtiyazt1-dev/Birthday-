import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { usePhotos } from './PhotosContext';

interface PhotoFrameProps {
  index: number;
  alt: string;
  className?: string;
  caption?: string;
  eager?: boolean;
  overrideSrc?: string;
}

export function PhotoFrame({
  index,
  alt,
  className = '',
  caption,
  eager = false,
  overrideSrc,
}: PhotoFrameProps) {
  const photos = usePhotos();
  const src = overrideSrc || photos[index] || `/photos/${index}.jpg`;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    setFailedSrc(null);
  }, [src]);

  if (failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`photo-placeholder relative flex flex-col items-center justify-center text-center p-4 text-[#f7f0ee] overflow-hidden ${className}`}
      >
        <div className="w-10 h-10 rounded-full border border-[#f0ac3c]/40 flex items-center justify-center mb-2 bg-[#22101f]/25">
          <Heart className="w-4 h-4 text-[#f0ac3c]" aria-hidden="true" />
        </div>
        <span className="font-script text-lg leading-tight text-[#f7f0ee]/95">
          {caption || `Memory ${index}`}
        </span>
        <span className="text-[10px] tracking-widest uppercase text-[#f7f0ee]/60 mt-1">
          Photo {index}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
