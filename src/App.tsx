import { useEffect, useMemo, useState } from 'react';
import type {
  AppScreen,
  CartItem,
  ChatMessage,
  Dish,
  DishCategory,
  Order,
  OrderType,
  PaymentMethodId,
  RegisteredAccount,
  Review,
  UserProfile,
} from './types/handaan';
import {
  DEFAULT_USER_PROFILE,
  DISHES,
  INITIAL_CHAT_MESSAGES,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  RESTAURANTS,
} from './data/seedData';
import {
  advanceOrderStatus,
  buildSupportReply,
  calculateOrderTotals,
  filterDishes,
  generateTrackingCode,
  ORDER_STAGE_LABELS,
} from './utils/orderLogic';
import { WelcomeAuthView } from './components/WelcomeAuthView';
import { TopNavHeader } from './components/TopNavHeader';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HomeMenuView } from './components/HomeMenuView';
import { DishDetailModal } from './components/DishDetailModal';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { OrderTrackingView } from './components/OrderTrackingView';
import { ReviewsView } from './components/ReviewsView';
import {ProfileView }from './components/ProfileView';
import { SupportChatWidget } from './components/SupportChatWidget';

const STORAGE_KEYS = {
  user: 'handaan_user_v1',
  accounts: 'handaan_accounts_v1',
  orders: 'handaan_orders_v1',
  reviews: 'handaan_reviews_v1',
  cart: 'handaan_cart_v1',
} as const;

function useLocalStorageState<T>(key: string, initialValue: T | (() => T)) {
  const [state, setState] = useState<T>(() => {
    const resolved =
      typeof initialValue === 'function'
        ? (initialValue as () => T)()
        : initialValue;

    if (typeof window === 'undefined') return resolved;

    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : resolved;
    } catch {
      return resolved;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (state === null || state === undefined) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify(state));
      }
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [key, state]);

  return [state, setState] as const;
}

export default function App() {
  const autostartHome =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [accounts, setAccounts] = useLocalStorageState<RegisteredAccount[]>(
    STORAGE_KEYS.accounts,
    () => [{ ...DEFAULT_USER_PROFILE, password: 'handaan2026' }]
  );

  const [currentUser, setCurrentUser] = useLocalStorageState<UserProfile | null>(
    STORAGE_KEYS.user,
    () => (autostartHome ? DEFAULT_USER_PROFILE : null)
  );

  const [activeScreen, setActiveScreen] = useState<AppScreen>(() =>
    currentUser || autostartHome ? 'home' : 'welcome'
  );

  const [orders, setOrders] = useLocalStorageState<Order[]>(
    STORAGE_KEYS.orders,
    INITIAL_ORDERS
  );
  const [reviews, setReviews] = useLocalStorageState<Review[]>(
    STORAGE_KEYS.reviews,
    INITIAL_REVIEWS
  );
  const [cartItems, setCartItems] = useLocalStorageState<CartItem[]>(
    STORAGE_KEYS.cart,
    () => []
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DishCategory>('All');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | 'all'>('all');

  const [activeDishModal, setActiveDishModal] = useState<Dish | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeOrderCode, setActiveOrderCode] = useState<string>(
    () => INITIAL_ORDERS[0]?.code ?? ''
  );
  const [reviewPrefill, setReviewPrefill] = useState<{
    dishId?: string;
    orderCode?: string;
  }>({});

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0 });
    }
  }, [activeScreen]);

  const safeActiveOrderCode = useMemo(() => {
    if (orders.some((o) => o.code === activeOrderCode)) {
      return activeOrderCode;
    }
    return orders[0]?.code ?? '';
  }, [orders, activeOrderCode]);

  const filteredDishes = useMemo(
    () => filterDishes(DISHES, searchQuery, selectedCategory, selectedRestaurantId),
    [searchQuery, selectedCategory, selectedRestaurantId]
  );

  const cartItemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotalPhp = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.unitPricePhp * item.quantity, 0),
    [cartItems]
  );

  const handleNavigate = (screen: AppScreen) => {
    if (activeScreen === 'reviews' && screen !== 'reviews') {
      setReviewPrefill({});
    }
    setActiveScreen(screen);
  };

  const handleLoginSuccess = (profile: UserProfile) => {
    setCurrentUser(profile);
    setActiveScreen('home');
  };

  const handleRegisterSuccess = (newAccount: RegisteredAccount) => {
    setAccounts((prev) => [...prev, newAccount]);
    const { password: _pwd, ...profile } = newAccount;
    setCurrentUser(profile);
    setActiveScreen('home');
  };

  const handleDemoLogin = () => {
    setCurrentUser(DEFAULT_USER_PROFILE);
    setActiveScreen('home');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setReviewPrefill({});
    setIsCartOpen(false);
    setActiveDishModal(null);
    setActiveScreen('welcome');
  };

  const handleAddToCart = (newItem: CartItem) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (i) =>
          i.dishId === newItem.dishId &&
          i.sizeId === newItem.sizeId &&
          (i.notes || '') === (newItem.notes || '')
      );
      if (existingIdx >= 0) {
        return prev.map((item, idx) =>
          idx === existingIdx
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      }
      return [...prev, newItem];
    });
  };

  const handleUpdateCartQuantity = (cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handlePlaceOrder = (payload: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    orderType: OrderType;
    scheduledFor?: string;
    paymentMethod: PaymentMethodId;
    paymentReference?: string;
  }) => {
    const totals = calculateOrderTotals(cartItems, payload.orderType);
    const newCode = generateTrackingCode(orders.map((o) => o.code));
    const nowTime = new Date().toLocaleTimeString('en-PH', {
      hour: 'numeric',
      minute: '2-digit',
    });

    const newOrder: Order = {
      code: newCode,
      createdAt: `Today, ${nowTime}`,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      deliveryAddress: payload.deliveryAddress,
      orderType: payload.orderType,
      scheduledFor: payload.scheduledFor,
      paymentMethod: payload.paymentMethod,
      paymentReference: payload.paymentReference,
      items: [...cartItems],
      subtotalPhp: totals.subtotalPhp,
      deliveryFeePhp: totals.deliveryFeePhp,
      totalPhp: totals.totalPhp,
      status: 'confirmed',
      etaMinutes: ORDER_STAGE_LABELS.confirmed.etaMinutes,
      riderName: 'Kuya Mateo Villanueva',
      riderVehicle: 'Yamaha NMAX · San Jose Antique 5700',
      riderPhone: '+63 919 842 1190',
      timeline: [
        {
          stage: 'confirmed',
          label: ORDER_STAGE_LABELS.confirmed.label,
          description: `Order received (${payload.orderType}). Preparing kitchen dispatch.`,
          timestamp: nowTime,
        },
      ],
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCartItems([]);
    setIsCartOpen(false);
    setActiveOrderCode(newCode);
    setActiveScreen('track');
  };

  const handleAdvanceOrderStage = (code: string) => {
    const nowTime = new Date().toLocaleTimeString('en-PH', {
      hour: 'numeric',
      minute: '2-digit',
    });
    setOrders((prev) =>
      prev.map((order) =>
        order.code === code ? advanceOrderStatus(order, nowTime) : order
      )
    );
  };

  const handleSubmitReview = (draft: Omit<Review, 'id' | 'createdAt'>) => {
    const created: Review = {
      ...draft,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    setReviews((prev) => [created, ...prev]);
  };

  const handleSaveProfile = (updated: UserProfile) => {
    setCurrentUser(updated);
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === updated.id ? { ...acc, ...updated } : acc))
    );
  };

  const handleSendChatMessage = (text: string) => {
    const nowTime = new Date().toLocaleTimeString('en-PH', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: nowTime,
    };
    const replyText = buildSupportReply(text, orders);
    const supportMsg: ChatMessage = {
      id: `s-${Date.now() + 1}`,
      sender: 'support',
      text: replyText,
      timestamp: nowTime,
    };
    setChatMessages((prev) => [...prev, userMsg, supportMsg]);
  };

  if (!currentUser || activeScreen === 'welcome') {
    return (
      <>
        <WelcomeAuthView
          accounts={accounts}
          onLoginSuccess={handleLoginSuccess}
          onRegisterSuccess={handleRegisterSuccess}
          onDemoLogin={handleDemoLogin}
        />
        <SupportChatWidget
          isOpen={isChatOpen}
          onToggle={() => setIsChatOpen(o => !o)}
          messages={chatMessages}
          onSendMessage={handleSendChatMessage}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      <TopNavHeader
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
        cartItemCount={cartItemCount}
        cartSubtotalPhp={cartSubtotalPhp}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-32 md:pb-12">
        {activeScreen === 'home' && (
          <HomeMenuView
            dishes={filteredDishes}
            restaurants={RESTAURANTS}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedRestaurantId={selectedRestaurantId}
            onSelectRestaurant={setSelectedRestaurantId}
            onSelectDish={(dish) => setActiveDishModal(dish)}
            onGoToTrack={() => handleNavigate('track')}
          />
        )}

        {activeScreen === 'track' && (
          <OrderTrackingView
            orders={orders}
            activeOrderCode={safeActiveOrderCode}
            onSelectOrderCode={(code) => setActiveOrderCode(code)}
            onAdvanceOrderStage={handleAdvanceOrderStage}
            onReviewOrderDish={(dishId, orderCode) => {
              setReviewPrefill({ dishId, orderCode });
              setActiveScreen('reviews');
            }}
          />
        )}

        {activeScreen === 'reviews' && (
          <ReviewsView
            dishes={DISHES}
            reviews={reviews}
            userProfile={currentUser}
            preselectedDishId={reviewPrefill.dishId}
            preselectedOrderCode={reviewPrefill.orderCode}
            onSubmitReview={handleSubmitReview}
          />
        )}

        {activeScreen === 'profile' && (
          <ProfileView
            profile={currentUser}
            orders={orders}
            onSaveProfile={handleSaveProfile}
            onTrackOrder={(code) => {
              setActiveOrderCode(code);
              handleNavigate('track');
            }}
            onLogout={handleLogout}
          />
        )}
      </main>

      <MobileBottomNav
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
      />

      {activeDishModal && (
        <DishDetailModal
          dish={activeDishModal}
          reviews={reviews}
          onClose={() => setActiveDishModal(null)}
          onAddToCart={handleAddToCart}
          onGoToWriteReview={(dishId) => {
            setReviewPrefill({ dishId });
            setActiveScreen('reviews');
          }}
        />
      )}

      <CartCheckoutDrawer
        isOpen={isCartOpen}
        items={cartItems}
        userProfile={currentUser}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
      />

      <SupportChatWidget
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen(o => !o)}
        messages={chatMessages}
        onSendMessage={handleSendChatMessage}
      />
    </div>
  );
}