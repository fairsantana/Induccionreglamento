import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({ src, alt, className = '', fallbackTitle }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAF3EC] to-[#DCE8E1] dark:from-[#152821] dark:to-[#0F1D19] text-[#00324D] dark:text-[#7CC4E8] p-6 text-center ${className}`}
      >
        <BookOpen className="w-8 h-8 mb-2 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
        <p className="text-sm font-semibold">{fallbackTitle || alt}</p>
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
