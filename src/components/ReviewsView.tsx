import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import type { Dish, Review, UserProfile } from '../types/handaan';
import { computeAverageRating } from '../utils/orderLogic';

interface ReviewsViewProps {
  dishes: Dish[];
  reviews: Review[];
  userProfile: UserProfile;
  preselectedDishId?: string;
  preselectedOrderCode?: string;
  onSubmitReview: (review: Omit<Review, 'id' | 'createdAt'>) => void;
}

export function ReviewsView({
  dishes,
  reviews,
  userProfile,
  preselectedDishId,
  preselectedOrderCode,
  onSubmitReview,
}: ReviewsViewProps) {
  const [selectedDishId, setSelectedDishId] = useState(
    preselectedDishId || dishes[0]?.id || ''
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [orderCode, setOrderCode] = useState(preselectedOrderCode || '');
  const [filterDishId, setFilterDishId] = useState<string>('all');
  const [formError, setFormError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    if (preselectedDishId) {
      setSelectedDishId(preselectedDishId);
    }
    if (preselectedOrderCode) {
      setOrderCode(preselectedOrderCode);
    }
  }, [preselectedDishId, preselectedOrderCode]);

  const summary = computeAverageRating(reviews, 4.9);
  const filteredReviews =
    filterDishId === 'all'
      ? reviews
      : reviews.filter((r) => r.dishId === filterDishId);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmittedNotice(false);

    const dish = dishes.find((d) => d.id === selectedDishId);
    if (!dish) {
      setFormError('Please select a dish to review.');
      return;
    }
    if (!comment.trim() || comment.trim().length < 8) {
      setFormError('Please write a brief review (at least 8 characters).');
      return;
    }

    onSubmitReview({
      dishId: dish.id,
      dishName: dish.name,
      restaurantId: dish.restaurantId,
      restaurantName: dish.restaurantName,
      authorName: userProfile.fullName,
      rating,
      comment: comment.trim(),
      verifiedOrderCode: orderCode.trim().toUpperCase() || undefined,
    });

    setComment('');
    setOrderCode('');
    setSubmittedNotice(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Submit Review Form */}
      <section className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900">
            Customer Reviews
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Share your experience with local kitchens, portion sizes, and delivery speed.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between gap-4">
          <div>
            <p className="font-display text-3xl font-bold text-zinc-900 tabular-nums">
              {summary.rating.toFixed(1)}
            </p>
            <p className="text-xs text-zinc-500">Average rating across {summary.count} reviews</p>
          </div>
          <div className="flex items-center gap-1" aria-label={`Rated ${summary.rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`w-5 h-5 ${
                  n <= Math.round(summary.rating)
                    ? 'fill-amber-500 text-amber-500'
                    : 'text-zinc-300'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="review-dish" className="block text-sm font-medium text-zinc-700 mb-1">
              Dish & Restaurant
            </label>
            <select
              id="review-dish"
              value={selectedDishId}
              onChange={(e) => setSelectedDishId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white min-h-[44px]"
            >
              {dishes.map((dish) => (
                <option key={dish.id} value={dish.id}>
                  {dish.name} — {dish.restaurantName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-sm font-medium text-zinc-700 mb-1.5">
              Your Rating
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((starValue) => (
                <button
                  key={starValue}
                  type="button"
                  onClick={() => setRating(starValue)}
                  aria-label={`Rate ${starValue} star${starValue > 1 ? 's' : ''}`}
                  className="w-11 h-11 rounded-xl border border-zinc-200 hover:border-amber-400 flex items-center justify-center transition-colors"
                >
                  <Star
                    className={`w-5 h-5 ${
                      starValue <= rating
                        ? 'fill-amber-500 text-amber-500'
                        : 'text-zinc-300'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-semibold text-zinc-800 tabular-nums">
                {rating} / 5
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="review-order-code" className="block text-sm font-medium text-zinc-700 mb-1">
              Order Code (optional)
            </label>
            <input
              id="review-order-code"
              type="text"
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value)}
              placeholder="e.g. HX-2026-3108"
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 font-mono text-sm uppercase min-h-[44px]"
            />
          </div>

          <div>
            <label htmlFor="review-comment" className="block text-sm font-medium text-zinc-700 mb-1">
              Your Review
            </label>
            <textarea
              id="review-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the flavor, bilao portion size, and rider delivery?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
            />
          </div>

          {formError && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {formError}
            </div>
          )}

          {submittedNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Thank you! Your review has been published.</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors min-h-[48px]"
          >
            Post Review
          </button>
        </form>
      </section>

      {/* Right: Filterable Verified Reviews Feed */}
      <section className="lg:col-span-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-zinc-900">
            Recent Verified Feedback ({filteredReviews.length})
          </h2>
          <div>
            <label htmlFor="filter-reviews-dish" className="sr-only">
              Filter reviews by dish
            </label>
            <select
              id="filter-reviews-dish"
              value={filterDishId}
              onChange={(e) => setFilterDishId(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-sm min-h-[44px]"
            >
              <option value="all">All Dishes</option>
              {dishes.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {filteredReviews.map((rev) => (
            <article
              key={rev.id}
              className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-zinc-900">{rev.authorName}</p>
                  <p className="text-xs text-zinc-500">
                    {rev.restaurantName} · {rev.dishName}
                  </p>
                </div>
                <div className="text-right">
                  <div className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-zinc-900 tabular-nums">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" aria-hidden="true" />
                    <span>{rev.rating}.0</span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    {rev.createdAt}
                    {rev.verifiedOrderCode ? ` · Order ${rev.verifiedOrderCode}` : ''}
                  </p>
                </div>
              </div>
              <p className="text-sm text-zinc-700 leading-relaxed">{rev.comment}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
