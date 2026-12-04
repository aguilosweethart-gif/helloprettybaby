import { MapPin, Star, User, Utensils } from 'lucide-react';
import type { AppScreen } from '../types/handaan';

interface MobileBottomNavProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

export function MobileBottomNav({ activeScreen, onNavigate }: MobileBottomNavProps) {
  const tabs: Array<{
    id: Exclude<AppScreen, 'welcome'>;
    label: string;
    Icon: typeof Utensils;
  }> = [
    { id: 'home', label: 'Menu', Icon: Utensils },
    { id: 'track', label: 'Track', Icon: MapPin },
    { id: 'reviews', label: 'Reviews', Icon: Star },
    { id: 'profile', label: 'Profile', Icon: User },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-zinc-200"
    >
      <div className="grid grid-cols-4 h-16">
        {tabs.map(({ id, label, Icon }) => {
          const isActive = activeScreen === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors ${
                isActive ? 'text-emerald-900 font-semibold' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.8} aria-hidden="true" />
              <span className="text-[11px] leading-none whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
