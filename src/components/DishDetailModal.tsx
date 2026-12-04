import { useState } from 'react';
import { Minus, Plus, Star, X } from 'lucide-react';
import type { CartItem, Dish, DishSizeOption, Review } from '../types/handaan';
import { formatPhp } from '../utils/currency';
import { DishVisual } from './DishVisual';

interface DishDetailModalProps {
  dish: Dish;
  reviews: Review[];
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
  onGoToWriteReview: (dishId: string) => void;
}

export function DishDetailModal({
  dish,
  reviews,
  onClose,
  onAddToCart,
  onGoToWriteReview,
}: DishDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<DishSizeOption>(dish.sizes[0]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const dishReviews = reviews.filter((r) => r.dishId === dish.id);
  const lineTotalPhp = selectedSize.pricePhp * quantity;

  const handleAdd = () => {
    onAddToCart({
      cartItemId: `${dish.id}-${selectedSize.id}-${Date.now()}`,
      dishId: dish.id,
      dishName: dish.name,
      restaurantId: dish.restaurantId,
      restaurantName: dish.restaurantName,
      sizeId: selectedSize.id,
      sizeLabel: selectedSize.label,
      unitPricePhp: selectedSize.pricePhp,
      quantity,
      notes: notes.trim() || undefined,
      imageUrl: dish.imageUrl,
      svgIllustrationKey: dish.svgIllustrationKey,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl overflow-hidden max-h-[92vh] flex flex-col border border-zinc-200">
        {/* Top image + close button */}
        <div className="relative h-52 sm:h-64 w-full bg-zinc-100 shrink-0">
          <DishVisual
            imageUrl={dish.imageUrl}
            svgIllustrationKey={dish.svgIllustrationKey}
            alt={dish.name}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish details"
            className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white/95 text-zinc-900 flex items-center justify-center shadow-sm hover:bg-white transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1">
              <span className="font-semibold text-emerald-900">{dish.restaurantName}</span>
              <span aria-hidden="true">·</span>
              <span>{dish.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums text-zinc-700 font-medium">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                {dish.rating.toFixed(1)}
              </span>
            </div>
            <h2 id="dish-modal-title" className="font-display text-2xl font-bold text-zinc-900">
              {dish.name}
            </h2>
            <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">{dish.description}</p>
          </div>

          {/* Serving / Bilao Size Selector */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-zinc-900">
              Choose Serving Size (PHP)
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {dish.sizes.map((size) => {
                const isSelected = selectedSize.id === size.id;
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`w-full px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-4 transition-colors min-h-[52px] ${
                      isSelected
                        ? 'border-emerald-900 bg-emerald-50/70'
                        : 'border-zinc-200 hover:border-zinc-400 bg-white'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">{size.label}</p>
                      <p className="text-xs text-zinc-500">{size.servesText}</p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-zinc-900 tabular-nums">
                      {formatPhp(size.pricePhp)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kitchen Notes */}
          <div>
            <label htmlFor="dish-notes" className="block text-sm font-semibold text-zinc-900 mb-1.5">
              Special Kitchen Request (optional)
            </label>
            <input
              id="dish-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Extra calamansi, separate sauce, less spicy"
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[44px]"
            />
          </div>

          {/* Dish Reviews Preview */}
          <div className="pt-4 border-t border-zinc-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-zinc-900">
                Customer Reviews ({dishReviews.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToWriteReview(dish.id);
                }}
                className="text-xs font-semibold text-emerald-900 hover:underline min-h-[44px] px-2"
              >
                Write a Review
              </button>
            </div>
            {dishReviews.length === 0 ? (
              <p className="text-xs text-zinc-500">
                No reviews for this dish yet. Be the first to rate it after ordering!
              </p>
            ) : (
              <div className="space-y-2.5">
                {dishReviews.slice(0, 2).map((rev) => (
                  <div key={rev.id} className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                    <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
                      <span className="font-semibold text-zinc-900">{rev.authorName}</span>
                      <span className="inline-flex items-center gap-1 tabular-nums text-zinc-800">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="text-xs text-zinc-700 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Bottom Add-to-Order Footer */}
        <div className="p-4 sm:p-5 border-t border-zinc-200 bg-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 border border-zinc-300 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-10 h-10 rounded-lg hover:bg-zinc-100 flex items-center justify-center text-zinc-700"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="w-7 text-center font-mono text-sm font-semibold tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="w-10 h-10 rounded-lg hover:bg-zinc-100 flex items-center justify-center text-zinc-700"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="flex-1 py-3 px-5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors flex items-center justify-between gap-3 min-h-[48px]"
          >
            <span>Add to Order</span>
            <span className="font-mono tabular-nums">{formatPhp(lineTotalPhp)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
