import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Navigation,
  Phone,
  Search,
  Star,
  Truck,
} from 'lucide-react';
import type { Order, OrderStatusStage } from '../types/handaan';
import { formatPhp } from '../utils/currency';
import {
  findOrderByCode,
  formatPaymentLabel,
  getOrderProgressPercent,
  ORDER_STAGE_LABELS,
  ORDER_STAGE_SEQUENCE,
} from '../utils/orderLogic';

interface OrderTrackingViewProps {
  orders: Order[];
  activeOrderCode: string;
  onSelectOrderCode: (code: string) => void;
  onAdvanceOrderStage: (code: string) => void;
  onReviewOrderDish: (dishId: string, orderCode: string) => void;
}

const RIDER_POSITIONS: Record<OrderStatusStage, { x: number; y: number }> = {
  confirmed: { x: 56, y: 120 },
  preparing: { x: 96, y: 102 },
  picked_up: { x: 185, y: 84 },
  out_for_delivery: { x: 280, y: 68 },
  delivered: { x: 344, y: 52 },
};

export function OrderTrackingView({
  orders,
  activeOrderCode,
  onSelectOrderCode,
  onAdvanceOrderStage,
  onReviewOrderDish,
}: OrderTrackingViewProps) {
  const [lookupInput, setLookupInput] = useState(activeOrderCode);
  const [lookupError, setLookupError] = useState('');

  const activeOrder = findOrderByCode(orders, activeOrderCode) ?? orders[0];
  const progressPct = activeOrder ? getOrderProgressPercent(activeOrder.status) : 0;
  const riderCoords = activeOrder
    ? RIDER_POSITIONS[activeOrder.status]
    : RIDER_POSITIONS.confirmed;
  const currentStageIndex = activeOrder
    ? ORDER_STAGE_SEQUENCE.indexOf(activeOrder.status)
    : 0;

  const handleLookupSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLookupError('');
    const matched = findOrderByCode(orders, lookupInput);
    if (!matched) {
      setLookupError(
        `No order found with tracking code "${lookupInput.trim()}". Try HX-2026-4921 or check your Profile order history.`
      );
      return;
    }
    onSelectOrderCode(matched.code);
  };

  return (
    <div className="space-y-6">
      {/* Tracking Code Search Header */}
      <section className="bg-white border border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
              Real-Time Order Tracking
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Enter your Handaan Express tracking code (HX-2026-XXXX) to view live kitchen & rider progress.
            </p>
          </div>

          <form onSubmit={handleLookupSubmit} className="flex items-center gap-2 w-full md:w-auto">
            <label htmlFor="tracking-code-input" className="sr-only">
              Order tracking code
            </label>
            <div className="relative flex-1 md:w-64">
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="tracking-code-input"
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value.toUpperCase())}
                placeholder="e.g. HX-2026-4921"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-zinc-300 font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[44px]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white text-sm font-semibold whitespace-nowrap shrink-0 min-h-[44px]"
            >
              Track Code
            </button>
          </form>
        </div>

        {lookupError && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
          >
            {lookupError}
          </div>
        )}

        {/* Quick Order Switcher */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1">
          <span className="text-xs font-medium text-zinc-500 whitespace-nowrap shrink-0">
            Your orders:
          </span>
          {orders.map((ord) => {
            const isSelected = activeOrder?.code === ord.code;
            return (
              <button
                key={ord.code}
                type="button"
                onClick={() => {
                  setLookupError('');
                  setLookupInput(ord.code);
                  onSelectOrderCode(ord.code);
                }}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                  isSelected
                    ? 'bg-emerald-900 text-white'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                {ord.code} · {ORDER_STAGE_LABELS[ord.status].label}
              </button>
            );
          })}
        </div>
      </section>

      {activeOrder && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Live Map + Progress Stepper */}
          <section className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-zinc-500">
                  Order Code · {activeOrder.createdAt}
                </p>
                <h2 className="font-mono text-2xl font-bold text-zinc-900 mt-0.5">
                  {activeOrder.code}
                </h2>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs font-medium text-zinc-500">
                  {activeOrder.status === 'delivered' ? 'Status' : 'Estimated Arrival'}
                </p>
                <p className="font-display text-lg font-bold text-emerald-900 inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  {activeOrder.status === 'delivered'
                    ? 'Delivered'
                    : `${activeOrder.etaMinutes} mins`}
                </p>
              </div>
            </div>

            {/* Interactive SVG Barangay Delivery Route Map */}
            <div className="rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-50 p-3">
              <div className="flex items-center justify-between text-xs text-zinc-600 mb-2 px-1">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Navigation className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
                  Live Metro Route Telemetry
                </span>
                <span className="font-mono tabular-nums">{progressPct}% complete</span>
              </div>

              <svg
                viewBox="0 0 400 165"
                className="w-full h-44 rounded-xl bg-emerald-50/50 border border-zinc-200"
                role="img"
                aria-label={`Delivery route map showing rider at ${ORDER_STAGE_LABELS[activeOrder.status].label}`}
              >
                {/* Neighborhood grid blocks */}
                <g stroke="#e4e4e7" strokeWidth="1.5">
                  <line x1="0" y1="40" x2="400" y2="40" />
                  <line x1="0" y1="85" x2="400" y2="85" />
                  <line x1="0" y1="130" x2="400" y2="130" />
                  <line x1="80" y1="0" x2="80" y2="165" />
                  <line x1="180" y1="0" x2="180" y2="165" />
                  <line x1="280" y1="0" x2="280" y2="165" />
                </g>

                {/* Planned route path */}
                <path
                  d="M 56 120 Q 140 85 215 80 T 344 52"
                  fill="none"
                  stroke="#d4d4d8"
                  strokeWidth="5"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />
                {/* Active traveled path */}
                <path
                  d={`M 56 120 Q 140 85 ${riderCoords.x} ${riderCoords.y}`}
                  fill="none"
                  stroke="#14532d"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                {/* Kitchen origin pin */}
                <g transform="translate(56, 120)">
                  <circle r="10" fill="#ffffff" stroke="#14532d" strokeWidth="3" />
                  <text
                    x="0"
                    y="24"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#3f3f46"
                  >
                    Kitchen
                  </text>
                </g>

                {/* Dropoff destination pin */}
                <g transform="translate(344, 52)">
                  <circle r="10" fill="#ffffff" stroke="#d97706" strokeWidth="3" />
                  <text
                    x="0"
                    y="-16"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#3f3f46"
                  >
                    Drop-off
                  </text>
                </g>

                {/* Moving Rider Pin */}
                <g
                  transform={`translate(${riderCoords.x}, ${riderCoords.y})`}
                  style={{ transition: 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                >
                  <circle r="14" fill="#14532d" />
                  <circle r="5" fill="#fbbf24" />
                </g>
              </svg>
            </div>

            {/* 5-Stage Progress Stepper */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-zinc-900">Delivery Milestones</h3>
                {activeOrder.status !== 'delivered' && (
                  <button
                    type="button"
                    onClick={() => onAdvanceOrderStage(activeOrder.code)}
                    className="px-3 py-1.5 rounded-lg border border-emerald-900 text-emerald-900 hover:bg-emerald-50 text-xs font-semibold min-h-[44px]"
                  >
                    Simulate Next Stage
                  </button>
                )}
              </div>

              <ol className="space-y-3">
                {ORDER_STAGE_SEQUENCE.map((stage, idx) => {
                  const stageMeta = ORDER_STAGE_LABELS[stage];
                  const isCompleted = idx <= currentStageIndex;
                  const timelineMatch = activeOrder.timeline.find((t) => t.stage === stage);

                  return (
                    <li
                      key={stage}
                      className={`p-3 rounded-xl border flex items-start gap-3 ${
                        isCompleted
                          ? 'border-emerald-200 bg-emerald-50/50'
                          : 'border-zinc-200 bg-white opacity-60'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-5 h-5 shrink-0 mt-0.5 ${
                          isCompleted ? 'text-emerald-800' : 'text-zinc-300'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-zinc-900">
                            {stageMeta.label}
                          </p>
                          <span className="font-mono text-xs text-zinc-500">
                            {timelineMatch?.timestamp ?? 'Pending'}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 mt-0.5">
                          {timelineMatch?.description ?? stageMeta.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          {/* Right: Rider, Address & Receipt Summary */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl bg-emerald-900 text-white flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs text-zinc-500">Assigned Rider</p>
                  <p className="font-display text-base font-bold text-zinc-900">
                    {activeOrder.riderName}
                  </p>
                  <p className="text-xs text-zinc-600">{activeOrder.riderVehicle}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 space-y-2 text-sm">
                <div className="flex items-start gap-2 text-zinc-700">
                  <MapPin className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{activeOrder.deliveryAddress}</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-700">
                  <Phone className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                  <span className="font-mono text-xs">{activeOrder.riderPhone}</span>
                </div>
              </div>
            </div>

            {/* Order Receipt */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-zinc-900">
                  Order Receipt (PHP)
                </h3>
                <span className="text-xs font-medium text-zinc-500">
                  {formatPaymentLabel(activeOrder.paymentMethod)}
                </span>
              </div>

              <ul className="divide-y divide-zinc-100 text-sm">
                {activeOrder.items.map((item) => (
                  <li key={item.cartItemId} className="py-2.5 flex justify-between gap-3">
                    <div>
                      <p className="font-medium text-zinc-900">
                        {item.quantity}× {item.dishName}
                      </p>
                      <p className="text-xs text-zinc-500">{item.sizeLabel}</p>
                    </div>
                    <span className="font-mono font-semibold text-zinc-900 tabular-nums shrink-0">
                      {formatPhp(item.unitPricePhp * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-zinc-200 space-y-1 text-sm">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatPhp(activeOrder.subtotalPhp)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Delivery Fee</span>
                  <span className="font-mono tabular-nums">
                    {activeOrder.deliveryFeePhp === 0
                      ? 'FREE'
                      : formatPhp(activeOrder.deliveryFeePhp)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-zinc-900 pt-1">
                  <span>Total Paid / Due</span>
                  <span className="font-mono tabular-nums">{formatPhp(activeOrder.totalPhp)}</span>
                </div>
              </div>

              {activeOrder.status === 'delivered' && activeOrder.items[0] && (
                <button
                  type="button"
                  onClick={() =>
                    onReviewOrderDish(activeOrder.items[0].dishId, activeOrder.code)
                  }
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm inline-flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <Star className="w-4 h-4 fill-zinc-950" aria-hidden="true" />
                  Rate & Review This Order
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
