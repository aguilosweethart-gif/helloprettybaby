export type AppScreen = 'welcome' | 'home' | 'track' | 'reviews' | 'profile';

export type AuthMode = 'login' | 'register';

export type DishCategory =
  | 'All'
  | 'Bilao & Catering'
  | 'Grilled & Sizzling'
  | 'Noodles & Stews'
  | 'Desserts & Drinks';

export type PaymentMethodId =
  | 'gcash'
  | 'maya'
  | 'card'
  | 'bank_transfer'
  | 'cod';

export type OrderStatusStage =
  | 'confirmed'
  | 'preparing'
  | 'picked_up'
  | 'out_for_delivery'
  | 'delivered';

export type OrderType = 'delivery' | 'catering';

export interface DishSizeOption {
  id: string;
  label: string;
  servesText: string;
  pricePhp: number;
}

export interface Restaurant {
  id: string;
  name: string;
  barangay: string;
  specialty: string;
  prepTimeRange: string;
  rating: number;
  reviewCount: number;
  cateringCapable: boolean;
}

export interface Dish {
  id: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  category: Exclude<DishCategory, 'All'>;
  description: string;
  imageUrl?: string;
  svgIllustrationKey?: 'lumpia' | 'sisig' | 'gulaman';
  sizes: DishSizeOption[];
  prepMinutes: number;
  rating: number;
  reviewCount: number;
  featuredTag?: string;
}

export interface CartItem {
  cartItemId: string;
  dishId: string;
  dishName: string;
  restaurantId: string;
  restaurantName: string;
  sizeId: string;
  sizeLabel: string;
  unitPricePhp: number;
  quantity: number;
  notes?: string;
  imageUrl?: string;
  svgIllustrationKey?: 'lumpia' | 'sisig' | 'gulaman';
}

export interface PaymentOptionMeta {
  id: PaymentMethodId;
  label: string;
  subtitle: string;
  requiresReference: boolean;
  referenceLabel?: string;
  referencePlaceholder?: string;
}

export interface OrderTimelineEvent {
  stage: OrderStatusStage;
  label: string;
  description: string;
  timestamp: string;
}

export interface Order {
  code: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  orderType: OrderType;
  scheduledFor?: string;
  paymentMethod: PaymentMethodId;
  paymentReference?: string;
  items: CartItem[];
  subtotalPhp: number;
  deliveryFeePhp: number;
  totalPhp: number;
  status: OrderStatusStage;
  etaMinutes: number;
  riderName: string;
  riderVehicle: string;
  riderPhone: string;
  timeline: OrderTimelineEvent[];
}

export interface Review {
  id: string;
  dishId: string;
  dishName: string;
  restaurantId: string;
  restaurantName: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedOrderCode?: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  barangay: string;
  preferredPayment: PaymentMethodId;
  isGuest?: boolean;
}

export interface RegisteredAccount extends UserProfile {
  password: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'support';
  text: string;
  timestamp: string;
}
