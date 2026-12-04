import type {
  CartItem,
  Dish,
  DishCategory,
  Order,
  OrderStatusStage,
  OrderType,
  PaymentMethodId,
  Review,
} from '../types/handaan';

export const FREE_DELIVERY_THRESHOLD_PHP = 1500;
export const STANDARD_DELIVERY_FEE_PHP = 79;
export const CATERING_SETUP_FEE_PHP = 150;

export const ORDER_STAGE_SEQUENCE: OrderStatusStage[] = [
  'confirmed',
  'preparing',
  'picked_up',
  'out_for_delivery',
  'delivered',
];

export const ORDER_STAGE_LABELS: Record<
  OrderStatusStage,
  { label: string; description: string; etaMinutes: number }
> = {
  confirmed: {
    label: 'Order Confirmed',
    description: 'Kitchen has received your order and payment preference.',
    etaMinutes: 35,
  },
  preparing: {
    label: 'Kitchen Preparing',
    description: 'Chefs are freshly cooking and packing your dishes.',
    etaMinutes: 25,
  },
  picked_up: {
    label: 'Rider Picked Up',
    description: 'Your rider collected the sealed thermal food bags.',
    etaMinutes: 16,
  },
  out_for_delivery: {
    label: 'Out for Delivery',
    description: 'Rider is en route to your barangay drop-off point.',
    etaMinutes: 7,
  },
  delivered: {
    label: 'Delivered',
    description: 'Order arrived safely. Enjoy your Handaan feast!',
    etaMinutes: 0,
  },
};

export function filterDishes(
  dishes: Dish[],
  query: string,
  category: DishCategory,
  restaurantId: string | 'all'
): Dish[] {
  const normalizedQuery = query.trim().toLowerCase();

  return dishes.filter((dish) => {
    if (category !== 'All' && dish.category !== category) {
      return false;
    }
    if (restaurantId !== 'all' && dish.restaurantId !== restaurantId) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = [
      dish.name,
      dish.description,
      dish.restaurantName,
      dish.category,
      ...dish.sizes.map((s) => s.label),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function calculateOrderTotals(
  items: CartItem[],
  orderType: OrderType
): {
  subtotalPhp: number;
  deliveryFeePhp: number;
  totalPhp: number;
  qualifiesForFreeDelivery: boolean;
  amountToFreeDeliveryPhp: number;
} {
  const subtotalPhp = items.reduce(
    (sum, item) => sum + item.unitPricePhp * item.quantity,
    0
  );

  if (items.length === 0) {
    return {
      subtotalPhp: 0,
      deliveryFeePhp: 0,
      totalPhp: 0,
      qualifiesForFreeDelivery: false,
      amountToFreeDeliveryPhp: FREE_DELIVERY_THRESHOLD_PHP,
    };
  }

  const qualifiesForFreeDelivery = subtotalPhp >= FREE_DELIVERY_THRESHOLD_PHP;
  const baseFee =
    orderType === 'catering' ? CATERING_SETUP_FEE_PHP : STANDARD_DELIVERY_FEE_PHP;
  const deliveryFeePhp = qualifiesForFreeDelivery ? 0 : baseFee;

  return {
    subtotalPhp,
    deliveryFeePhp,
    totalPhp: subtotalPhp + deliveryFeePhp,
    qualifiesForFreeDelivery,
    amountToFreeDeliveryPhp: Math.max(0, FREE_DELIVERY_THRESHOLD_PHP - subtotalPhp),
  };
}

export function generateTrackingCode(existingCodes: string[], seedRandom?: number): string {
  const existingSet = new Set(existingCodes.map((c) => c.toUpperCase()));
  let attempts = 0;
  while (attempts < 50) {
    const num =
      seedRandom !== undefined && attempts === 0
        ? Math.floor(1000 + (seedRandom % 9000))
        : Math.floor(1000 + Math.random() * 9000);
    const candidate = `HX-2026-${num}`;
    if (!existingSet.has(candidate)) {
      return candidate;
    }
    attempts++;
  }
  return `HX-2026-${Date.now().toString().slice(-4)}`;
}

export function findOrderByCode(orders: Order[], rawCode: string): Order | undefined {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return undefined;
  return orders.find((order) => order.code.toUpperCase() === normalized);
}

export function getNextOrderStage(current: OrderStatusStage): OrderStatusStage {
  const idx = ORDER_STAGE_SEQUENCE.indexOf(current);
  if (idx === -1 || idx >= ORDER_STAGE_SEQUENCE.length - 1) {
    return 'delivered';
  }
  return ORDER_STAGE_SEQUENCE[idx + 1];
}

export function getOrderProgressPercent(status: OrderStatusStage): number {
  const idx = ORDER_STAGE_SEQUENCE.indexOf(status);
  if (idx <= 0) return 15;
  return Math.round(((idx + 1) / ORDER_STAGE_SEQUENCE.length) * 100);
}

export function advanceOrderStatus(order: Order, timestampLabel: string): Order {
  const nextStage = getNextOrderStage(order.status);
  if (nextStage === order.status) {
    return order;
  }
  const meta = ORDER_STAGE_LABELS[nextStage];
  return {
    ...order,
    status: nextStage,
    etaMinutes: meta.etaMinutes,
    timeline: [
      ...order.timeline,
      {
        stage: nextStage,
        label: meta.label,
        description: meta.description,
        timestamp: timestampLabel,
      },
    ],
  };
}

export function computeAverageRating(reviews: Review[], fallbackRating: number): {
  rating: number;
  count: number;
} {
  if (reviews.length === 0) {
    return { rating: fallbackRating, count: 0 };
  }
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return {
    rating: Math.round((sum / reviews.length) * 10) / 10,
    count: reviews.length,
  };
}

export function formatPaymentLabel(method: PaymentMethodId): string {
  switch (method) {
    case 'gcash':
      return 'GCash e-Wallet';
    case 'maya':
      return 'Maya Wallet';
    case 'card':
      return 'Credit / Debit Card';
    case 'bank_transfer':
      return 'Bank Transfer (BPI / BDO)';
    case 'cod':
      return 'Cash on Delivery (COD)';
  }
}

export function buildSupportReply(userMessage: string, orders: Order[]): string {
  const text = userMessage.trim();
  const lower = text.toLowerCase();

  // Check if user mentioned an HX tracking code
  const codeMatch = text.match(/HX-\d{4}-\d{4}/i);
  if (codeMatch) {
    const matchedOrder = findOrderByCode(orders, codeMatch[0]);
    if (matchedOrder) {
      const stageMeta = ORDER_STAGE_LABELS[matchedOrder.status];
      const etaText =
        matchedOrder.status === 'delivered'
          ? 'Already delivered.'
          : `Estimated arrival in ${matchedOrder.etaMinutes} mins with rider ${matchedOrder.riderName}.`;
      return `Order ${matchedOrder.code} is currently "${stageMeta.label}". ${stageMeta.description} ${etaText}`;
    }
    return `I checked our dispatch board, and I couldn't find order code ${codeMatch[0].toUpperCase()}. Please verify the 8-digit code in your Track tab.`;
  }

  if (lower.includes('order') || lower.includes('track') || lower.includes('where')) {
    const active = orders.find((o) => o.status !== 'delivered') ?? orders[0];
    if (active) {
      const stageMeta = ORDER_STAGE_LABELS[active.status];
      return `Your latest order (${active.code}) is currently "${stageMeta.label}" — ${active.status === 'delivered' ? 'already delivered.' : `ETA ${active.etaMinutes} mins with rider ${active.riderName} (${active.riderVehicle}).`}`;
    }
    return 'You can track any order in real time by entering your HX-2026-XXXX code in the Track tab.';
  }

  if (lower.includes('catering') || lower.includes('bilao') || lower.includes('party')) {
    return 'For Catering & Bilao orders, orders of ₱1,500 PHP or more enjoy FREE delivery and thermal chafing packaging! You can schedule catering time slots right inside Checkout.';
  }

  if (
    lower.includes('pay') ||
    lower.includes('gcash') ||
    lower.includes('maya') ||
    lower.includes('refund') ||
    lower.includes('cod')
  ) {
    return 'We accept GCash, Maya, Credit/Debit Cards, BPI/BDO Bank Transfer, and Cash on Delivery (COD) in PHP (₱). Refunds for cancelled GCash/Maya orders settle within 15–30 minutes.';
  }

  if (lower.includes('address') || lower.includes('profile') || lower.includes('phone')) {
    return 'You can update your delivery address, barangay, phone number (+63), and preferred payment method anytime in the Profile tab.';
  }

  return 'Salamat for reaching out to Handaan Express Support! Share your order code (e.g., HX-2026-4921) or ask about catering trays, delivery ETAs, or PHP payment options.';
}
