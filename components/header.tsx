'use client';

import Link from 'next/link';
import Image from 'next/image';
import { User, UserPlus, AlertCircle, ChevronRight, LogOut, Smartphone, ShoppingBag, X, Phone, ShieldCheck, Loader2, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { User as UserType } from '../types/auth';
import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBagShopping, faCartArrowDown, faDashboard, faGift, faMoon, faSun, faTag, faUser, faWallet } from '@fortawesome/free-solid-svg-icons';
import api from './request';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Cart } from '@/types/cart';
import { useCartStore } from '@/store/cart';

const CartButton = () => {
  const { user } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();
  const [cartCount, setCartCount] = useState<number>(0);
  const [cartType, setCartType] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const { cart, setCart } = useCartStore();
  
  useEffect(() => {
    let type = null;
    if (pathname.includes('restaurants')) type = 'food';
    else if (pathname.includes('groceries')) type = 'grocery';
    else if (pathname.includes('pharma')) type = 'pharmacy';
    setCartType(type);
    setIsVisible(!!type);
  }, [pathname, user]);

  const { data: cartData, error: cartError } = useQuery<Cart>({
    queryKey: ['get-cart', cartType],
    queryFn: async () => {
        const res = await api.get(`/cart/${cartType}`);
        return res.status === 200 ? res.data : null;
    },
    enabled: !!cartType && !!user,
  });

  useEffect(() => {
    if (cartData) {
      const total = cartData.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;
      setCartCount(total);
      setCart(cartData);
      setIsVisible(true);
    } else if (cartError) {
      console.error("Failed to fetch cart", cartError);
      setIsVisible(false);
    }
  }, [cartData, cartError]);

  if (!isVisible) return null;

  const get_route = (type: string | null) => {
    if (!type) return '';
    switch (type) {
      case 'food':
        return 'restaurants';
      case 'grocery':
        return 'groceries';
      case 'pharmacy':
        return 'pharma';
      default:
        return '';
    }
  }

  return (
    <button 
      onClick={() => router.push(`/${get_route(cartType)}/checkout`)}
      className="relative p-2 mr-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95"
    >
      <ShoppingBag size={20} />
      {cartCount > 0 && (
        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-950">
          {cartCount}
        </span>
      )}
    </button>
  );
};

export default function Header() {
  const { user, clearUser } = useAuthStore();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  
  const handleLogout = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/logout`,
        { method: "GET", credentials: "include" }
      );
      if (response.ok) {
        clearUser();
        toast.success("Logged out successfully");
        router.push('/');
      }
    } catch (error) {
      console.error("Error logging out:", error);
      toast.error("Failed to logout");
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] border border-red-400 h-[10vh] backdrop-blur-xl bg-white/70 dark:bg-slate-950/70 border-b border-slate-200/50 dark:border-slate-800/50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => router.push('/')}>
            <Image src='/logo.png' alt='Sattvic Logo' width={72} height={72} className="object-contain rounded-xl" priority />
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <CartButton />

            <button className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95">
              <Smartphone size={16} className="text-brand-600" />
              <span>App</span>
            </button>

            <button className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95">
              <UserPlus size={16} className="text-brand-600" />
              <span>Partner</span>
            </button>

            <div className="hidden sm:block h-6 w-[1px] bg-slate-200 dark:bg-slate-800 mx-2" />

            <button 
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} 
              className="p-2 rounded-full transition-all duration-300 focus:outline-none hover:bg-gray-300 text-gray-700 dark:hover:bg-gray-700 dark:text-yellow-400"
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? (
                <FontAwesomeIcon icon={faMoon} className="text-xl" />
              ) : (
                <FontAwesomeIcon icon={faSun} className="text-xl" />
              )}
            </button>

            <UserMenu user={user} logout={handleLogout} />
          </div>
        </div>
      </div>
    </nav>
  );
}

function useOnClickOutside(ref: React.RefObject<HTMLDivElement | null>, handler: (event: Event) => void) {
  useEffect(() => {
    const listener = (event: Event) => {
      if (!ref.current || ref.current.contains(event.target as Node)) return;
      handler(event);
    };
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
}

interface LoginSideBarProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginSideBar = ({ isOpen, onClose }: LoginSideBarProps) => {
  const [step, setStep] = useState<'PHONE' | 'OTP'>('OTP');
  const [phoneNumber, setPhoneNumber] = useState('8688246389');
  const [otp, setOtp] = useState('123456');
  const [isLoading, setIsLoading] = useState(false);
  const { setUser } = useAuthStore(); 

  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => {
        setStep('PHONE');
        setPhoneNumber('');
        setOtp('');
        setIsLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone_number: phoneNumber }),
      });

      if (!response.ok) throw new Error('Failed to send OTP');

      toast.success('OTP sent successfully!');
      setStep('OTP');
    } catch (error) {
      console.error(error);
      toast.error('Could not send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProfile = useMutation({
    mutationFn: async () => {
      const res = await api.get('/auth/customer/profile');
      return res.data;
    },
    onSuccess: (data) => {
      setUser(data);
      onClose();
    },
    onError: (error) => {
      console.error(error);
      toast.error('Could not fetch profile. Please try again.');
    }
  })

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 4) {
      toast.error('Please enter a valid OTP');
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post(`/auth/customer/verify-otp`, {
        phone_number: phoneNumber,
        otp_code: otp 
      });

      toast.success('Login successful!');
      if (response.status === 200) {
        fetchProfile.mutate();
      }
      
      onClose();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='h-[100vh]'>
      <div 
        className={`fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-[9998] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      <div 
        className={`fixed top-0 right-0 w-full sm:w-[400px] h-[100vh] bg-white dark:bg-slate-900 shadow-2xl z-[9999] transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            {step === 'PHONE' ? 'Get Started' : 'Verify OTP'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto bg-white dark:bg-slate-900">
          <div className="mb-8">
            <div className="w-12 h-12 bg-brand-100 dark:bg-brand-900/30 rounded-2xl flex items-center justify-center mb-4 text-brand-600 dark:text-brand-400">
              {step === 'PHONE' ? <Phone size={24} /> : <ShieldCheck size={24} />}
            </div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
              {step === 'PHONE' ? 'Enter your phone number' : 'Enter verification code'}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              {step === 'PHONE' 
                ? 'We will send you a verification code to access your account.' 
                : `We sent a code to +91 ${phoneNumber}`
              }
            </p>
          </div>

          {step === 'PHONE' ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Mobile Number</label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-slate-400 font-medium text-sm">+91</span>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="98765 43210"
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium text-slate-900 dark:text-white"
                    autoFocus
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || phoneNumber.length < 10}
                className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white py-3.5 rounded-xl font-bold transition-all active:scale-95 shadow-lg shadow-brand-600/20 disabled:shadow-none"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : (
                  <>
                    <span>Send OTP</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6 pt-70">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">OTP Code</label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="• • • • • •"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium text-center tracking-widest text-lg text-slate-900 dark:text-white"
                  autoFocus
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length < 4}
                className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white py-3.5 rounded-xl font-bold transition-all active:scale-95 shadow-lg shadow-brand-600/20 disabled:shadow-none"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Verify & Login'}
              </button>

              <button 
                type="button"
                onClick={() => setStep('PHONE')}
                className="w-full text-sm font-bold text-slate-500 hover:text-brand-600 transition-colors"
              >
                Change Phone Number
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

const UserMenu = ({ user, logout }: { user: UserType | null; logout: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [showLoginSidebar, setShowLoginSidebar] = useState(false);
  
  useOnClickOutside(ref, () => setIsOpen(false));

  if (!user) {
    return (
      <>
      <button 
        onClick={() => setShowLoginSidebar(true)}
        className="flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white p-2.5 rounded-2xl font-black text-sm shadow-xl shadow-brand-900/20 transition-all transform hover:-translate-y-0.5 active:scale-95 active:translate-y-0"
      >
        <User size={18} />
      </button>
      <LoginSideBar isOpen={showLoginSidebar} onClose={() => setShowLoginSidebar(false)} />
      </>
    );
  }

  const isProfileIncomplete = !user.name || !user.email;

  const handleDashboardClick = () => {
    if (user?.roles && user.roles.length > 0) {
      if(user.roles.length > 2) {
         router.push('/login');
      } else {
         router.push(`/${user.roles[0]}/dashboard`);
      }
    } else {
      router.push('/'); 
    }
    setIsOpen(false);
  };
  const path = usePathname();
  const handleOrdersClick = () => {
    router.push('/restaurants/orders');
    setIsOpen(false);
  };
  const handleCartClick = () => {
    router.push('/restaurants/checkout');
    setIsOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-center w-10 h-10 rounded-2xl transition-all transform active:scale-95 shadow-xl ${
          isOpen 
            ? 'bg-brand-700 text-white shadow-brand-900/20' 
            : 'bg-brand-100/50 text-brand-700 hover:bg-brand-200/70 dark:bg-brand-900/50 dark:hover:bg-brand-800/70 shadow-brand-900/10'
        }`}
      >
        <User size={18} />
        {isProfileIncomplete && (
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute top-14 right-0 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden z-[200] animate-in fade-in slide-in-from-top-5 duration-200">
          
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Signed in as</p>
            <p className="text-sm font-black text-slate-900 dark:text-white truncate">
              {user.phone || user.email}
            </p>
          </div>

          {isProfileIncomplete && (
            <div className="p-3">
              <Link 
                href="/profile" 
                onClick={() => setIsOpen(false)}
                className="group flex flex-col bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30 rounded-xl p-3 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle size={14} className="text-amber-600 dark:text-amber-500" />
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-400">Action Required</span>
                </div>
                <p className="text-[11px] font-medium text-amber-800/70 dark:text-amber-200/70 leading-tight">
                  Your profile is incomplete. Add details to secure your account.
                </p>
                <div className="mt-2 flex items-center text-xs font-bold text-amber-700 dark:text-amber-400 group-hover:underline">
                  Complete Profile <ChevronRight size={12} />
                </div>
              </Link>
            </div>
          )}
          <div className="py-2">
            <button 
              onClick={handleDashboardClick}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faUser}/>
              <span className="font-medium">Profile</span>
            </button>
          </div>
          <div className="py-2">
            <button 
              onClick={handleOrdersClick}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faBagShopping}/>
              <span className="font-medium">Orders</span>
            </button>
          </div>
          <div className="py-2">
            <button 
              onClick={handleCartClick}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faCartArrowDown}/>
              <span className="font-medium">Cart</span>
            </button>
          </div>
          <div className="py-2">
            <button 
              onClick={() => router.push('/wallet')}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faWallet}/>
              <span className="font-medium">Wallet</span>
            </button>
          </div>
          <div className="py-2">
            <button 
              onClick={() => router.push('/coupons')}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faGift}/>
              <span className="font-medium">Coupons & Gift Cards</span>
            </button>
          </div>
          <div className="py-2">
            <button 
              onClick={() => router.push('/offers')}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faTag}/>
              <span className="font-medium">Offers</span>
            </button>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 p-2">
            <button 
              onClick={() => {
                logout();
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-xs font-bold"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const LandingPageHeader = () => {
  const { user, clearUser } = useAuthStore();
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const handleLogout = async () => {
    try {
      const response = await api.get('/auth/logout');
      if (response.status === 200) {
        clearUser();
        toast.success("Logged out successfully");
      }
    } catch (error) {
      console.error("Error logging out:", error);
      toast.error("Failed to logout");
    }
  };

  return(
    <nav className="fixed top-0 left-0 right-0 z-[100] backdrop-blur-xl bg-white/70 dark:bg-slate-950/70 border-b border-slate-200/50 dark:border-slate-800/50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => router.push('/')}>
            <Image src='/logo.png' alt='Sattvic Logo' width={72} height={72} className="object-contain rounded-xl" priority />
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* Added Cart Button Here as well */}
            <CartButton />

            <button className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95">
              <Smartphone size={16} className="text-brand-600" />
              <span>App</span>
            </button>

            <button className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95">
              <UserPlus size={16} className="text-brand-600" />
              <span>Partner</span>
            </button>

            <div className="hidden sm:block h-6 w-[1px] bg-slate-200 dark:bg-slate-800 mx-2" />

            <button 
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} 
              className="p-2 rounded-full transition-all duration-300 focus:outline-none hover:bg-gray-300 text-gray-700 dark:hover:bg-gray-700 dark:text-yellow-400"
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? (
                <FontAwesomeIcon icon={faMoon} className="text-xl" />
              ) : (
                <FontAwesomeIcon icon={faSun} className="text-xl" />
              )}
            </button>
            <UserMenu user={user} logout={handleLogout} />

          </div>
        </div>
      </div>
    </nav>
  )
}