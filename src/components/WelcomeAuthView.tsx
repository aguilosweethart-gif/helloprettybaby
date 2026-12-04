import { useState, type FormEvent } from 'react';
import { ArrowRight, MapPin, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import type { AuthMode, RegisteredAccount, UserProfile } from '../types/handaan';
import { HERO_FEAST_IMAGE } from '../data/seedData';

interface WelcomeAuthViewProps {
  accounts: RegisteredAccount[];
  onLoginSuccess: (profile: UserProfile) => void;
  onRegisterSuccess: (account: RegisteredAccount) => void;
  onDemoLogin: () => void;
}

export function WelcomeAuthView({
  accounts,
  onLoginSuccess,
  onRegisterSuccess,
  onDemoLogin,
}: WelcomeAuthViewProps) {
  const [activePanel, setActivePanel] = useState<'landing' | AuthMode>('landing');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+63 917 ');
  const [address, setAddress] = useState('');
  const [barangay, setBarangay] = useState('San Jose Antique ');
  const [errorMessage, setErrorMessage] = useState('');

  const handleOpenMode = (mode: AuthMode) => {
    setErrorMessage('');
    setActivePanel(mode);
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password.trim()) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }
    const matched = accounts.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === password
    );
    if (!matched) {
      setErrorMessage(
        'Invalid email or password. Try "sweet.wecater@handaan.ph" with "handaan2026" or create a new account.'
      );
      return;
    }
    const { password: _pwd, ...profile } = matched;
    onLoginSuccess(profile);
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!fullName.trim() || !email.trim() || !password.trim() || !address.trim()) {
      setErrorMessage('Please fill in your full name, email, password, and delivery address.');
      return;
    }
    if (password.trim().length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (accounts.some((acc) => acc.email.toLowerCase() === normalizedEmail)) {
      setErrorMessage('An account with this email already exists. Please log in instead.');
      return;
    }
    const newAccount: RegisteredAccount = {
      id: `user-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: password.trim(),
      phone: phone.trim() || '+63 917 090 4538',
      address: address.trim(),
      barangay: barangay.trim() || 'San Jose Antique ',
      preferredPayment: 'gcash',
      isGuest: false,
    };
    onRegisterSuccess(newAccount);
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      {/* Minimal clean top bar for Welcome screen */}
      <header className="w-full border-b border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span className="w-8 h-8 rounded-lg bg-emerald-900 text-white flex items-center justify-center">
              <UtensilsCrossed className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-zinc-900">
              Handaan Express
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenMode('login')}
              className="px-4 py-2 text-sm font-medium text-zinc-700 hover:text-zinc-900 rounded-lg hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => handleOpenMode('register')}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              Create Account
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Left Column: Welcome Hero OR Auth Form */}
        <section className="lg:col-span-6 flex flex-col justify-center">
          {activePanel === 'landing' ? (
            <div className="space-y-6">
              <p className="text-sm font-medium text-emerald-800">
                Local Restaurant Delivery · Online Fiesta Catering · PHP (₱)
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 leading-[1.1] text-balance">
                Authentic Filipino handaan, delivered hot to your table.
              </h1>
              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
                Order solo rice meals or grand catering bilao trays from trusted neighborhood kitchens across Metro Manila. Track every rider in real time with your order code and pay seamlessly in Philippine Pesos (₱).
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleOpenMode('login')}
                  className="px-6 py-3.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-sm sm:text-base transition-colors inline-flex items-center gap-2 min-h-[48px] whitespace-nowrap shrink-0"
                >
                  Log In
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenMode('register')}
                  className="px-6 py-3.5 rounded-xl bg-white border border-zinc-300 hover:border-zinc-900 text-zinc-900 font-semibold text-sm sm:text-base transition-colors min-h-[48px] whitespace-nowrap shrink-0"
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={onDemoLogin}
                  className="px-4 py-3 text-sm font-medium text-emerald-900 hover:underline min-h-[44px] whitespace-nowrap shrink-0"
                >
                  Continue with Demo Account
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-zinc-200">
                <div>
                  <p className="font-display text-lg font-bold text-zinc-900 tabular-nums">
                    ₱115 – ₱6,400
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Transparent PHP menu & bilao sizing
                  </p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-zinc-900">
                    Live HX-Code
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Real-time kitchen & rider tracking
                  </p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-zinc-900">
                    GCash · Maya · COD
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Flexible Philippine payment options
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-sm max-w-lg w-full">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="font-display text-2xl font-bold text-zinc-900">
                    {activePanel === 'login' ? 'Log in to Handaan Express' : 'Create your account'}
                  </h1>
                  <p className="text-sm text-zinc-500 mt-1">
                    {activePanel === 'login'
                      ? 'Access your saved delivery address, order codes, and reviews.'
                      : 'Sign up once for fast restaurant delivery and fiesta catering.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePanel('landing')}
                  className="text-xs font-medium text-zinc-500 hover:text-zinc-900 min-h-[44px] px-2"
                >
                  Back
                </button>
              </div>

              {/* Auth Mode Segmented Switch */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-100 rounded-xl mb-6">
                <button
                  type="button"
                  onClick={() => handleOpenMode('login')}
                  className={`py-2.5 text-sm font-semibold rounded-lg transition-colors min-h-[44px] ${
                    activePanel === 'login'
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenMode('register')}
                  className={`py-2.5 text-sm font-semibold rounded-lg transition-colors min-h-[44px] ${
                    activePanel === 'register'
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
                >
                  {errorMessage}
                </div>
              )}

              {activePanel === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="login-email" className="block text-sm font-medium text-zinc-700 mb-1">
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Sweet.wecater@handaan.ph"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="login-password" className="block text-sm font-medium text-zinc-700 mb-1">
                      Password
                    </label>
                    <input
                      id="login-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[44px]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors min-h-[48px]"
                  >
                    Log In to Menu
                  </button>
                  <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-zinc-500">
                      Demo: sweet.wecater@handaan.ph / handaan2026
                    </span>
                    <button
                      type="button"
                      onClick={onDemoLogin}
                      className="text-xs font-semibold text-emerald-900 hover:underline whitespace-nowrap shrink-0 min-h-[44px]"
                    >
                      Quick Demo Sign-In
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                  <div>
                    <label htmlFor="reg-name" className="block text-sm font-medium text-zinc-700 mb-1">
                      Full Name
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Juan Dela Cruz"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[44px]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="reg-email" className="block text-sm font-medium text-zinc-700 mb-1">
                        Email
                      </label>
                      <input
                        id="reg-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="juan@example.ph"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-phone" className="block text-sm font-medium text-zinc-700 mb-1">
                        Mobile (+63)
                      </label>
                      <input
                        id="reg-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+63 917 555 0199"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[44px]"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="reg-address" className="block text-sm font-medium text-zinc-700 mb-1">
                      Street / Unit Delivery Address
                    </label>
                    <input
                      id="reg-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Guintas,Hamtic,Antique"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[44px]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="reg-barangay" className="block text-sm font-medium text-zinc-700 mb-1">
                        Barangay & City
                      </label>
                      <input
                        id="reg-barangay"
                        type="text"
                        value={barangay}
                        onChange={(e) => setBarangay(e.target.value)}
                        placeholder="San Jose Antique"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-password" className="block text-sm font-medium text-zinc-700 mb-1">
                        Password
                      </label>
                      <input
                        id="reg-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min. 6 characters"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[44px]"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors min-h-[48px]"
                  >
                    Create Account & Browse Menu
                  </button>
                </form>
              )}
            </div>
          )}
        </section>

        {/* Right Column: Hero Culinary Visual */}
        <section className="lg:col-span-6 flex">
          <div className="relative w-full rounded-3xl overflow-hidden bg-zinc-900 min-h-[300px] lg:min-h-[540px] border border-zinc-200">
            <img
              src={HERO_FEAST_IMAGE}
              alt="Authentic Filipino handaan catering spread with lechon belly, pork barbecue skewers, pancit, and garlic rice"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-white">
              <div className="flex items-center gap-2 text-xs text-zinc-200 mb-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>San Jose· Sibalom · Belison · Patnongon · Hamtic </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-snug text-balance">
                Grand Handaan Banana-Leaf Feast
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-200">
                <span className="font-mono font-semibold text-amber-300 tabular-nums">
                  From ₱3,450 PHP (10 pax)
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  Free delivery over ₱1,500
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
