import { useState, type FormEvent } from 'react';
import { CheckCircle2, LogOut, Package } from 'lucide-react';
import type { Order, PaymentMethodId, UserProfile } from '../types/handaan';
import { PAYMENT_OPTIONS } from '../data/seedData';
import { formatPhp } from '../utils/currency';
import { ORDER_STAGE_LABELS } from '../utils/orderLogic';

interface ProfileViewProps {
  profile: UserProfile;
  orders: Order[];
  onSaveProfile: (updated: UserProfile) => void;
  onTrackOrder: (code: string) => void;
  onLogout: () => void;
}

export function ProfileView({
  profile,
  orders,
  onSaveProfile,
  onTrackOrder,
  onLogout,
}: ProfileViewProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);
  const [barangay, setBarangay] = useState(profile.barangay);
  const [preferredPayment, setPreferredPayment] = useState<PaymentMethodId>(
    profile.preferredPayment
  );
  const [savedBanner, setSavedBanner] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSavedBanner(false);
    setErrorMsg('');

    if (!fullName.trim() || !email.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg('Name, email, mobile number, and delivery address are required.');
      return;
    }

    onSaveProfile({
      ...profile,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      barangay: barangay.trim() || 'Metro Manila',
      preferredPayment,
    });
    setSavedBanner(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Profile Form */}
      <section className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-zinc-200">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-12 h-12 rounded-2xl bg-emerald-900 text-white font-display font-bold text-lg flex items-center justify-center shrink-0">
              {initials || 'HX'}
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 truncate">
                {profile.fullName}
              </h1>
              <p className="text-sm text-zinc-500 truncate">
                {profile.email} · {orders.length} total orders
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-zinc-300 hover:border-zinc-900 text-sm font-medium text-zinc-700 inline-flex items-center gap-2 min-h-[44px] whitespace-nowrap shrink-0"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Log Out
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="font-display text-lg font-bold text-zinc-900">
            Manage Profile & Default Delivery
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="profile-name" className="block text-sm font-medium text-zinc-700 mb-1">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="profile-phone" className="block text-sm font-medium text-zinc-700 mb-1">
                Mobile Number (+63)
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm min-h-[44px]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-zinc-700 mb-1">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm min-h-[44px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="profile-address" className="block text-sm font-medium text-zinc-700 mb-1">
                Street / Unit Address
              </label>
              <input
                id="profile-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label htmlFor="profile-barangay" className="block text-sm font-medium text-zinc-700 mb-1">
                Barangay & City
              </label>
              <input
                id="profile-barangay"
                type="text"
                value={barangay}
                onChange={(e) => setBarangay(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm min-h-[44px]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-payment" className="block text-sm font-medium text-zinc-700 mb-1">
              Default Payment Method (PHP)
            </label>
            <select
              id="profile-payment"
              value={preferredPayment}
              onChange={(e) => setPreferredPayment(e.target.value as PaymentMethodId)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white min-h-[44px]"
            >
              {PAYMENT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label} — {opt.subtitle}
                </option>
              ))}
            </select>
          </div>

          {errorMsg && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          {savedBanner && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Profile and default PHP payment preference saved.</span>
            </div>
          )}

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors min-h-[48px]"
          >
            Save Profile
          </button>
        </form>
      </section>

      {/* Right: Order Codes & History */}
      <section className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-emerald-900" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-zinc-900">
            Order Codes & History
          </h2>
        </div>

        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.code}
              className="p-4 rounded-xl border border-zinc-200 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-mono text-sm font-bold text-zinc-900">{order.code}</p>
                <p className="text-xs text-zinc-500 truncate">
                  {ORDER_STAGE_LABELS[order.status].label} · {order.createdAt}
                </p>
                <p className="font-mono text-xs font-semibold text-emerald-900 mt-1 tabular-nums">
                  {formatPhp(order.totalPhp)} PHP
                </p>
              </div>
              <button
                type="button"
                onClick={() => onTrackOrder(order.code)}
                className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 min-h-[44px]"
              >
                Track
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
