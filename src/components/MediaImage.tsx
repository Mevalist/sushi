import { useState } from 'react';
import { Utensils } from 'lucide-react';

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function MediaImage({ src, alt, className = '' }: MediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#ecece7] text-[#66665e] ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex flex-col items-center gap-1.5 px-4 text-center">
          <Utensils className="h-5 w-5 opacity-60" />
          <span className="text-xs font-medium">{alt}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
