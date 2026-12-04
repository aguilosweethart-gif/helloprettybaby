import test from 'node:test';
import assert from 'node:assert/strict';
import { formatPhp, formatPhpExplicit } from './currency';
import {
  advanceOrderStatus,
  buildSupportReply,
  calculateOrderTotals,
  computeAverageRating,
  filterDishes,
  findOrderByCode,
  generateTrackingCode,
  getOrderProgressPercent,
} from './orderLogic';
import type { CartItem, Dish, Order, Review } from '../types/handaan';

const sampleDishes: Dish[] = [
  {
    id: 'd1',
    restaurantId: 'r1',
    restaurantName: 'Mesa Verde Kitchen',
    name: 'Crispy Lechon Kawali & Sisig Platter',
    category: 'Grilled & Sizzling',
    description: 'Crispy pork belly with calamansi and atsara',
    sizes: [
      { id: 'solo', label: 'Solo Plate', servesText: '1 pax', pricePhp: 285 },
      { id: 'bilao', label: 'Fiesta Bilao', servesText: '8-10 pax', pricePhp: 1650 },
    ],
    prepMinutes: 25,
    rating: 4.9,
    reviewCount: 42,
  },
  {
    id: 'd2',
    restaurantId: 'r2',
    restaurantName: 'Kusina ni Aling Nena',
    name: 'Pancit Malabon Fiesta Bilao',
    category: 'Bilao & Catering',
    description: 'Thick rice noodles with shrimp and chicharon',
    sizes: [{ id: 'med', label: 'Medium Bilao', servesText: '6-8 pax', pricePhp: 980 }],
    prepMinutes: 30,
    rating: 4.8,
    reviewCount: 19,
  },
];

const sampleOrder: Order = {
  code: 'HX-2026-4921',
  createdAt: '2026-12-03T12:00:00Z',
  customerName: 'Marco Santos',
  customerPhone: '+63 917 555 0142',
  deliveryAddress: '42 Katipunan Ave, Quezon City',
  orderType: 'delivery',
  paymentMethod: 'gcash',
  items: [],
  subtotalPhp: 1200,
  deliveryFeePhp: 79,
  totalPhp: 1279,
  status: 'preparing',
  etaMinutes: 25,
  riderName: 'Jun Reyes',
  riderVehicle: 'Honda Click · ABC 4821',
  riderPhone: '+63 918 332 9910',
  timeline: [
    {
      stage: 'confirmed',
      label: 'Order Confirmed',
      description: 'Confirmed',
      timestamp: '12:00 PM',
    },
    {
      stage: 'preparing',
      label: 'Kitchen Preparing',
      description: 'Cooking',
      timestamp: '12:05 PM',
    },
  ],
};

test('formatPhp formats PHP peso amounts without dollar signs', () => {
  assert.equal(formatPhp(1450), '₱1,450');
  assert.equal(formatPhp(285.5, true), '₱285.50');
  assert.equal(formatPhpExplicit(500), 'PHP ₱500.00');
  assert.equal(formatPhp(100).includes('$'), false);
});

test('filterDishes filters by search query, category, and restaurant', () => {
  assert.equal(filterDishes(sampleDishes, 'lechon', 'All', 'all').length, 1);
  assert.equal(filterDishes(sampleDishes, '', 'Bilao & Catering', 'all').length, 1);
  assert.equal(filterDishes(sampleDishes, '', 'All', 'r2')[0].id, 'd2');
  assert.equal(filterDishes(sampleDishes, 'sinigang', 'All', 'all').length, 0);
});

test('calculateOrderTotals applies PHP delivery fees and free delivery threshold at ₱1,500', () => {
  const smallCart: CartItem[] = [
    {
      cartItemId: 'c1',
      dishId: 'd1',
      dishName: 'Lechon Kawali',
      restaurantId: 'r1',
      restaurantName: 'Mesa Verde Kitchen',
      sizeId: 'solo',
      sizeLabel: 'Solo Plate',
      unitPricePhp: 285,
      quantity: 2,
    },
  ];
  const smallTotals = calculateOrderTotals(smallCart, 'delivery');
  assert.equal(smallTotals.subtotalPhp, 570);
  assert.equal(smallTotals.deliveryFeePhp, 79);
  assert.equal(smallTotals.totalPhp, 649);
  assert.equal(smallTotals.qualifiesForFreeDelivery, false);

  const cateringCart: CartItem[] = [
    {
      ...smallCart[0],
      unitPricePhp: 1650,
      quantity: 1,
    },
  ];
  const freeTotals = calculateOrderTotals(cateringCart, 'catering');
  assert.equal(freeTotals.subtotalPhp, 1650);
  assert.equal(freeTotals.deliveryFeePhp, 0);
  assert.equal(freeTotals.totalPhp, 1650);
  assert.equal(freeTotals.qualifiesForFreeDelivery, true);
});

test('tracking code lookup, stage advancement, and progress percentage work deterministically', () => {
  const newCode = generateTrackingCode(['HX-2026-4921'], 4921);
  assert.notEqual(newCode, 'HX-2026-4921');
  assert.match(newCode, /^HX-2026-\d{4}$/);

  const found = findOrderByCode([sampleOrder], '  hx-2026-4921 ');
  assert.equal(found?.code, 'HX-2026-4921');

  const advanced = advanceOrderStatus(sampleOrder, '12:15 PM');
  assert.equal(advanced.status, 'picked_up');
  assert.equal(advanced.timeline.length, 3);
  assert.equal(getOrderProgressPercent('delivered'), 100);
});

test('computeAverageRating calculates rounded average and buildSupportReply resolves order codes', () => {
  const reviews: Review[] = [
    {
      id: 'rev1',
      dishId: 'd1',
      dishName: 'Lechon',
      restaurantId: 'r1',
      restaurantName: 'Mesa Verde',
      authorName: 'Ana',
      rating: 5,
      comment: 'Great!',
      createdAt: '2026-12-03',
    },
    {
      id: 'rev2',
      dishId: 'd1',
      dishName: 'Lechon',
      restaurantId: 'r1',
      restaurantName: 'Mesa Verde',
      authorName: 'Ben',
      rating: 4,
      comment: 'Crispy!',
      createdAt: '2026-12-03',
    },
  ];
  const avg = computeAverageRating(reviews, 4.5);
  assert.equal(avg.rating, 4.5);
  assert.equal(avg.count, 2);

  const reply = buildSupportReply('Check status for HX-2026-4921 please', [sampleOrder]);
  assert.equal(reply.includes('HX-2026-4921'), true);
  assert.equal(reply.includes('Kitchen Preparing'), true);
});
