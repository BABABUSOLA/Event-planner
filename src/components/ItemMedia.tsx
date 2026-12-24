import { useState } from 'react';
import { Package, Utensils, Wine, Sparkles, Gift, Box } from 'lucide-react';
import type { CategoryId } from '../types/party';

interface ItemMediaProps {
  src?: string;
  alt: string;
  category: CategoryId;
  className?: string;
}

const CATEGORY_GLYPH = {
  food: Utensils,
  drinks: Wine,
  tableware: Package,
  decor: Sparkles,
  favors: Gift,
  equipment: Box,
} as const;

export function ItemMedia({ src, alt, category, className = '' }: ItemMediaProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const Icon = CATEGORY_GLYPH[category] || Package;
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#F0F2F5] text-[#5A6577] select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.08]"
          viewBox="0 0 240 160"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 40H240M0 80H240M0 120H240M60 0V160M120 0V160M180 0V160" stroke="#14181F" strokeWidth="1" />
          <circle cx="120" cy="80" r="38" stroke="#0F5C4D" strokeWidth="1.5" />
        </svg>
        <Icon className="relative z-10 h-7 w-7 stroke-[1.5] text-[#0F5C4D]" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
