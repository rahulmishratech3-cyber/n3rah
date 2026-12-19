import { useState } from 'react';
import { Layers } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className = 'w-full h-full object-cover',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100 dark:from-[#0F182B] dark:via-[#162238] dark:to-[#0A1120] flex flex-col items-center justify-center p-6 text-center"
      >
        <Layers className="w-7 h-7 text-blue-700/80 dark:text-sky-400/70 mb-2" aria-hidden="true" />
        <span className="font-display text-sm font-semibold text-slate-800 dark:text-slate-200">
          {fallbackTitle}
        </span>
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
