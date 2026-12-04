import { useState, type FormEvent } from 'react';
import { Banknote, Building2, CreditCard, Minus, Plus, Smartphone, Trash2, X } from 'lucide-react';
import type {
  CartItem,
  OrderType,
  PaymentMethodId,
  UserProfile,
} from '../types/handaan';
import { PAYMENT_OPTIONS } from '../data/seedData';
import { formatPhp } from '../utils/currency';
import { calculateOrderTotals, FREE_DELIVERY_THRESHOLD_PHP } from '../utils/orderLogic';
import { DishVisual } from './DishVisual';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  userProfile: UserProfile;
  onClose: () => void;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onPlaceOrder: (payload: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    orderType: OrderType;
    scheduledFor?: string;
    paymentMethod: PaymentMethodId;
    paymentReference?: string;
  }) => void;
}

const PAYMENT_ICONS: Record<PaymentMethodId, typeof Smartphone> = {
  gcash: Smartphone,
  maya: Smartphone,
  card: CreditCard,
  bank_transfer: Building2,
  cod: Banknote,
};

export function CartCheckoutDrawer({
  isOpen,
  items,
  userProfile,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}: CartCheckoutDrawerProps) {
  const [orderType, setOrderType] = useState<OrderType>('delivery');
  const [scheduledFor, setScheduledFor] = useState('Today, 6:00 PM');
  const [customerName, setCustomerName] = useState(userProfile.fullName);
  const [customerPhone, setCustomerPhone] = useState(userProfile.phone);
  const [deliveryAddress, setDeliveryAddress] = useState(
    `${userProfile.address}, ${userProfile.barangay}`
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>(
    userProfile.preferredPayment
  );
  const [paymentReference, setPaymentReference] = useState('');
  const [formError, setFormError] = useState('');

  if (!isOpen) return null;

  const totals = calculateOrderTotals(items, orderType);
  const activePaymentMeta = PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)!;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (items.length === 0) {
      setFormError('Your order bag is empty.');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setFormError('Please provide recipient name, mobile number, and delivery address.');
      return;
    }
    if (orderType === 'catering' && !scheduledFor.trim()) {
      setFormError('Please specify a date and time for catering delivery.');
      return;
    }
    if (activePaymentMeta.requiresReference && !paymentReference.trim()) {
      setFormError(
        `Please enter your ${activePaymentMeta.referenceLabel ?? 'payment reference'} for ${activePaymentMeta.label}.`
      );
      return;
    }

    onPlaceOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      orderType,
      scheduledFor: orderType === 'catering' ? scheduledFor.trim() : undefined,
      paymentMethod,
      paymentReference: paymentReference.trim() || undefined,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg bg-white h-full flex flex-col border-l border-zinc-200 shadow-xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 id="cart-drawer-title" className="font-display text-xl font-bold text-zinc-900">
              Your Order & Checkout
            </h2>
            <p className="text-xs text-zinc-500">
              All amounts in Philippine Pesos (PHP · ₱)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order bag"
            className="w-11 h-11 rounded-xl hover:bg-zinc-100 flex items-center justify-center text-zinc-600"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-zinc-900">
              Your order bag is empty
            </p>
            <p className="text-sm text-zinc-500 max-w-xs">
              Browse local Filipino dishes or fiesta catering bilao trays to start an order.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-emerald-900 text-white text-sm font-semibold min-h-[44px]"
            >
              Browse Local Menu
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Free Delivery Meter */}
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                {totals.qualifiesForFreeDelivery ? (
                  <span className="font-semibold">
                    Free delivery unlocked! Your order meets the {formatPhp(FREE_DELIVERY_THRESHOLD_PHP)} PHP threshold.
                  </span>
                ) : (
                  <span>
                    Add <strong className="font-mono">{formatPhp(totals.amountToFreeDeliveryPhp)}</strong> more for free delivery (orders {formatPhp(FREE_DELIVERY_THRESHOLD_PHP)}+).
                  </span>
                )}
              </div>

              {/* Cart Items */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-zinc-900">Order Items</h3>
                {items.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="p-3 rounded-xl border border-zinc-200 flex items-start gap-3"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-zinc-100 shrink-0">
                      <DishVisual
                        imageUrl={item.imageUrl}
                        svgIllustrationKey={item.svgIllustrationKey}
                        alt={item.dishName}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-zinc-900 truncate">
                        {item.dishName}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {item.sizeLabel} · {item.restaurantName}
                      </p>
                      {item.notes && (
                        <p className="text-xs text-emerald-800 mt-0.5">Note: {item.notes}</p>
                      )}
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 border border-zinc-200 rounded-lg p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.cartItemId, -1)}
                            aria-label={`Decrease quantity for ${item.dishName}`}
                            className="w-8 h-8 rounded hover:bg-zinc-100 flex items-center justify-center"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center font-mono text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.cartItemId, 1)}
                            aria-label={`Increase quantity for ${item.dishName}`}
                            className="w-8 h-8 rounded hover:bg-zinc-100 flex items-center justify-center"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-semibold text-zinc-900 tabular-nums">
                          {formatPhp(item.unitPricePhp * item.quantity)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartItemId)}
                      aria-label={`Remove ${item.dishName}`}
                      className="p-2 text-zinc-400 hover:text-red-600 min-h-[44px] min-w-[44px] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Delivery vs Catering Mode */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-zinc-900">Service Mode</h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderType('delivery')}
                    className={`p-3 rounded-xl border text-left transition-colors min-h-[56px] ${
                      orderType === 'delivery'
                        ? 'border-emerald-900 bg-emerald-50/70'
                        : 'border-zinc-200 bg-white'
                    }`}
                  >
                    <p className="text-sm font-semibold text-zinc-900">Express Delivery</p>
                    <p className="text-xs text-zinc-500">25–40 mins · ₱79 base</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType('catering')}
                    className={`p-3 rounded-xl border text-left transition-colors min-h-[56px] ${
                      orderType === 'catering'
                        ? 'border-emerald-900 bg-emerald-50/70'
                        : 'border-zinc-200 bg-white'
                    }`}
                  >
                    <p className="text-sm font-semibold text-zinc-900">Scheduled Catering</p>
                    <p className="text-xs text-zinc-500">Thermal setup · ₱150 base</p>
                  </button>
                </div>

                {orderType === 'catering' && (
                  <div>
                    <label htmlFor="catering-time" className="block text-xs font-medium text-zinc-700 mb-1">
                      Preferred Catering Schedule
                    </label>
                    <input
                      id="catering-time"
                      type="text"
                      value={scheduledFor}
                      onChange={(e) => setScheduledFor(e.target.value)}
                      placeholder="e.g., Dec 5, 2026 · 6:00 PM"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm min-h-[44px]"
                    />
                  </div>
                )}
              </div>

              {/* Delivery Recipient Details */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-zinc-900">Delivery Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="checkout-name" className="block text-xs font-medium text-zinc-700 mb-1">
                      Recipient Name
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs font-medium text-zinc-700 mb-1">
                      Mobile Number (+63)
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm min-h-[44px]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="checkout-address" className="block text-xs font-medium text-zinc-700 mb-1">
                    Full Delivery Address
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm min-h-[44px]"
                  />
                </div>
              </div>

              {/* Payment Options */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-zinc-900">Payment Options (PHP)</h3>
                <div className="space-y-2">
                  {PAYMENT_OPTIONS.map((option) => {
                    const Icon = PAYMENT_ICONS[option.id];
                    const isSelected = paymentMethod === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(option.id);
                          setFormError('');
                        }}
                        className={`w-full p-3 rounded-xl border text-left flex items-center gap-3 transition-colors min-h-[52px] ${
                          isSelected
                            ? 'border-emerald-900 bg-emerald-50/70'
                            : 'border-zinc-200 hover:border-zinc-400 bg-white'
                        }`}
                      >
                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-emerald-900 text-white'
                              : 'bg-zinc-100 text-zinc-700'
                          }`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-zinc-900">{option.label}</p>
                          <p className="text-xs text-zinc-500">{option.subtitle}</p>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                            isSelected
                              ? 'border-emerald-900 bg-emerald-900'
                              : 'border-zinc-300 bg-white'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {activePaymentMeta.requiresReference && (
                  <div className="pt-1">
                    <label htmlFor="payment-ref" className="block text-xs font-medium text-zinc-700 mb-1">
                      {activePaymentMeta.referenceLabel}
                    </label>
                    <input
                      id="payment-ref"
                      type="text"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder={activePaymentMeta.referencePlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm min-h-[44px]"
                    />
                  </div>
                )}
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800"
                >
                  {formError}
                </div>
              )}
            </div>

            {/* Totals & Place Order Footer */}
            <div className="p-5 border-t border-zinc-200 bg-zinc-50 space-y-3 shrink-0">
              <div className="space-y-1 text-sm">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatPhp(totals.subtotalPhp)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>{orderType === 'catering' ? 'Catering Setup & Delivery' : 'Delivery Fee'}</span>
                  <span className="font-mono tabular-nums">
                    {totals.deliveryFeePhp === 0 ? 'FREE' : formatPhp(totals.deliveryFeePhp)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-zinc-900 text-base pt-1.5 border-t border-zinc-200">
                  <span>Total (PHP)</span>
                  <span className="font-mono tabular-nums">{formatPhp(totals.totalPhp)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors flex items-center justify-between gap-2 min-h-[48px]"
              >
                <span>Place Order & Get Tracking Code</span>
                <span className="font-mono tabular-nums">{formatPhp(totals.totalPhp)}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
