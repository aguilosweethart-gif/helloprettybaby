import { useState } from 'react';
import { Utensils } from 'lucide-react';

interface DishVisualProps {
  imageUrl?: string;
  svgIllustrationKey?: 'lumpia' | 'sisig' | 'gulaman';
  alt: string;
  className?: string;
}

export function DishVisual({
  imageUrl,
  svgIllustrationKey,
  alt,
  className = 'w-full h-full object-cover',
}: DishVisualProps) {
  const [hasError, setHasError] = useState(false);

  if (imageUrl && !hasError) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    );
  }

  if (svgIllustrationKey === 'lumpia') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-amber-50 via-stone-100 to-emerald-50 flex items-center justify-center p-4">
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[200px]" aria-label={alt}>
          <circle cx="120" cy="90" r="72" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="3" />
          <circle cx="120" cy="90" r="62" fill="#166534" opacity="0.16" />
          <g transform="rotate(-18 120 90)">
            <rect x="64" y="64" width="84" height="22" rx="9" fill="#d97706" stroke="#92400e" strokeWidth="2" />
            <rect x="74" y="84" width="88" height="22" rx="9" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
            <rect x="68" y="104" width="84" height="22" rx="9" fill="#b45309" stroke="#78350f" strokeWidth="2" />
          </g>
          <circle cx="164" cy="60" r="18" fill="#fef2f2" stroke="#dc2626" strokeWidth="2" />
          <circle cx="164" cy="60" r="12" fill="#dc2626" opacity="0.85" />
        </svg>
      </div>
    );
  }

  if (svgIllustrationKey === 'sisig') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-stone-100 via-amber-50 to-orange-50 flex items-center justify-center p-4">
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[200px]" aria-label={alt}>
          <rect x="34" y="42" width="172" height="96" rx="16" fill="#ecfdf5" stroke="#15803d" strokeWidth="2" />
          <g stroke="#78350f" strokeWidth="4" strokeLinecap="round">
            <line x1="58" y1="68" x2="182" y2="68" />
            <line x1="58" y1="92" x2="182" y2="92" />
            <line x1="58" y1="116" x2="182" y2="116" />
          </g>
          <g fill="#b45309" stroke="#78350f" strokeWidth="1.5">
            <rect x="76" y="60" width="24" height="16" rx="5" />
            <rect x="106" y="60" width="26" height="16" rx="5" />
            <rect x="138" y="60" width="22" height="16" rx="5" />
            <rect x="76" y="84" width="24" height="16" rx="5" />
            <rect x="106" y="84" width="26" height="16" rx="5" />
            <rect x="138" y="84" width="22" height="16" rx="5" />
            <rect x="76" y="108" width="24" height="16" rx="5" />
            <rect x="106" y="108" width="26" height="16" rx="5" />
            <rect x="138" y="108" width="22" height="16" rx="5" />
          </g>
          <circle cx="182" cy="118" r="10" fill="#16a34a" />
        </svg>
      </div>
    );
  }

  if (svgIllustrationKey === 'gulaman') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-amber-50 via-yellow-50 to-stone-100 flex items-center justify-center p-4">
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[200px]" aria-label={alt}>
          <rect x="76" y="34" width="88" height="114" rx="18" fill="#ffffff" stroke="#a16207" strokeWidth="2.5" />
          <path d="M82 68 H158 V130 A14 14 0 0 1 144 144 H96 A14 14 0 0 1 82 130 Z" fill="#d97706" opacity="0.28" />
          <rect x="92" y="106" width="14" height="14" rx="3" fill="#78350f" />
          <rect x="116" y="114" width="14" height="14" rx="3" fill="#92400e" />
          <rect x="134" y="98" width="14" height="14" rx="3" fill="#78350f" />
          <circle cx="96" cy="130" r="6" fill="#451a03" />
          <circle cx="114" cy="134" r="6" fill="#451a03" />
          <circle cx="132" cy="130" r="6" fill="#451a03" />
          <circle cx="146" cy="134" r="5" fill="#451a03" />
          <line x1="136" y1="22" x2="118" y2="122" stroke="#15803d" strokeWidth="5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-zinc-100 to-emerald-50 flex flex-col items-center justify-center p-4 text-center">
      <Utensils className="w-8 h-8 text-emerald-800 mb-2" aria-hidden="true" />
      <span className="text-xs font-medium text-zinc-700 line-clamp-2">{alt}</span>
    </div>
  );
}
