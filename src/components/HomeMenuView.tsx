import { Search, Star, X } from 'lucide-react';
import type { Dish, DishCategory, Restaurant } from '../types/handaan';
import { HERO_FEAST_IMAGE } from '../data/seedData';
import { formatPhp } from '../utils/currency';
import { DishVisual } from './DishVisual';

interface HomeMenuViewProps {
  dishes: Dish[];
  restaurants: Restaurant[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: DishCategory;
  onSelectCategory: (cat: DishCategory) => void;
  selectedRestaurantId: string | 'all';
  onSelectRestaurant: (id: string | 'all') => void;
  onSelectDish: (dish: Dish) => void;
  onGoToTrack: () => void;
}

const CATEGORIES: DishCategory[] = [
  'All',
  'Bilao & Catering',
  'Grilled & Sizzling',
  'Noodles & Stews',
  'Desserts & Drinks',
];

export function HomeMenuView({
  dishes,
  restaurants,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  selectedRestaurantId,
  onSelectRestaurant,
  onSelectDish,
  onGoToTrack,
}: HomeMenuViewProps) {
  return (
    <div className="space-y-8">
      {/* Storefront Hero & Search Header */}
      <section className="rounded-3xl overflow-hidden bg-zinc-900 text-white relative border border-zinc-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-4">
            <p className="text-xs sm:text-sm font-medium text-amber-300">
              Online Catering & Local Delivery · All Prices in PHP (₱)
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              Local Dishes & Party Bilao, Fresh from Neighborhood Kitchens
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 max-w-xl">
              Browse solo plates, family pots, and fiesta catering trays, delivered to your table served with love. Free delivery on orders ₱1,500 pesos and above.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectCategory('Bilao & Catering')}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                Explore Catering Bilao
              </button>
              <button
                type="button"
                onClick={onGoToTrack}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                Track Order Code
              </button>
            </div>
          </div>
          <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-[280px]">
            <img
              src={HERO_FEAST_IMAGE}
              alt="Handaan Express Filipino catering dishes"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-zinc-900/70 via-transparent to-transparent" />
          </div>
        </div>
      </section>

      {/* Search Bar & Category Filters */}
      <section aria-label="Search and filter local dishes" className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <label htmlFor="dish-search" className="sr-only">
              Search local dishes, restaurants, or catering trays
            </label>
            <Search
              className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="dish-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search local dishes, bilao, lechon, kare-kare, or restaurant..."
              className="w-full pl-10 pr-10 py-3 rounded-xl bg-white border border-zinc-300 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[48px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-zinc-500 hover:text-zinc-900 min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="shrink-0">
            <label htmlFor="restaurant-select" className="sr-only">
              Filter by local restaurant
            </label>
            <select
              id="restaurant-select"
              value={selectedRestaurantId}
              onChange={(e) => onSelectRestaurant(e.target.value)}
              className="w-full md:w-64 px-3.5 py-3 rounded-xl bg-white border border-zinc-300 text-sm font-medium text-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[48px]"
            >
              <option value="all">All Local Restaurants ({restaurants.length})</option>
              {restaurants.map((rest) => (
                <option key={rest.id} value={rest.id}>
                  {rest.name} ({rest.barangay})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Segmented Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                  isActive
                    ? 'bg-emerald-900 text-white'
                    : 'bg-white border border-zinc-200 text-zinc-700 hover:border-zinc-400'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Menu Grid */}
      <section aria-label="Local dishes menu">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-zinc-900">
            Local Menu & Catering Trays
          </h2>
          <span className="text-sm text-zinc-500 tabular-nums">
            {dishes.length} {dishes.length === 1 ? 'dish' : 'dishes'} available
          </span>
        </div>

        {dishes.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-zinc-900">
              No dishes matched your search
            </p>
            <p className="text-sm text-zinc-500 max-w-md mx-auto">
              Try searching for &ldquo;Lechon&rdquo;, &ldquo;Pancit&rdquo;, &ldquo;Inasal&rdquo;, or clear your filters to browse all local restaurants.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectCategory('All');
                onSelectRestaurant('all');
              }}
              className="px-4 py-2.5 rounded-xl bg-emerald-900 text-white text-sm font-semibold min-h-[44px]"
            >
              Reset Menu Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dishes.map((dish) => {
              const lowestPrice = Math.min(...dish.sizes.map((s) => s.pricePhp));
              const highestPrice = Math.max(...dish.sizes.map((s) => s.pricePhp));

              return (
                <article
                  key={dish.id}
                  className="bg-white border border-zinc-200 rounded-2xl overflow-hidden flex flex-col hover:border-zinc-300 transition-colors"
                >
                  <div className="aspect-[4/3] w-full bg-zinc-100 overflow-hidden">
                    <DishVisual
                      imageUrl={dish.imageUrl}
                      svgIllustrationKey={dish.svgIllustrationKey}
                      alt={dish.name}
                      className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-200"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                        <span className="font-medium text-emerald-900 truncate">
                          {dish.restaurantName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="whitespace-nowrap">{dish.prepMinutes} min</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 whitespace-nowrap tabular-nums text-zinc-700 font-medium">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                          {dish.rating.toFixed(1)} ({dish.reviewCount})
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-bold text-zinc-900 leading-snug">
                        {dish.name}
                      </h3>

                      <p className="text-sm text-zinc-600 line-clamp-2 leading-relaxed">
                        {dish.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-zinc-500">
                          {dish.sizes.length} sizes · PHP
                        </p>
                        <p className="font-mono text-base font-semibold text-zinc-900 tabular-nums">
                          {lowestPrice === highestPrice
                            ? formatPhp(lowestPrice)
                            : `${formatPhp(lowestPrice)} – ${formatPhp(highestPrice)}`}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectDish(dish)}
                        className="px-4 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                      >
                        Order Dish
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
