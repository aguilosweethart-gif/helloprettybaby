import { ShoppingBag, UtensilsCrossed } from 'lucide-react';
import type { AppScreen } from '../types/handaan';
import { formatPhp } from '../utils/currency';

interface TopNavHeaderProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  cartItemCount: number;
  cartSubtotalPhp: number;
  onOpenCart: () => void;
}

const NAV_LINKS: Array<{ id: Exclude<AppScreen, 'welcome'>; label: string }> = [
  { id: 'home', label: 'Menu' },
  { id: 'track', label: 'Track Order' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'profile', label: 'Profile' },
];

export function TopNavHeader({
  activeScreen,
  onNavigate,
  cartItemCount,
  cartSubtotalPhp,
  onOpenCart,
}: TopNavHeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 rounded-lg py-1"
        >
          <span className="w-7 h-7 rounded-lg bg-emerald-900 text-white flex items-center justify-center">
            <UtensilsCrossed className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-zinc-900">
            Handaan Express
          </span>
        </button>

        {/* Zone 2: Clean single-line text nav links (Desktop) */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = activeScreen === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors min-h-[44px] ${
                  isActive
                    ? 'border-emerald-900 text-emerald-950 font-semibold'
                    : 'border-transparent text-zinc-600 hover:text-zinc-900 hover:border-zinc-300'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open order bag, ${cartItemCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Bag ({cartItemCount})</span>
            {cartItemCount > 0 && (
              <span className="font-mono text-xs text-amber-200 tabular-nums">
                {formatPhp(cartSubtotalPhp)}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
