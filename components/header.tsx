'use client';

import Link from 'next/link';
import Image from 'next/image';
import { User, UserPlus, AlertCircle, ChevronRight, LogOut, Smartphone, ShoppingBag, MessageCircle } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { User as UserType } from '../types/auth';
import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBagShopping, faCartArrowDown, faDashboard, faGift, faMoon, faSun, faTag, faUser, faWallet } from '@fortawesome/free-solid-svg-icons';
import api from './request';
import { useQuery } from '@tanstack/react-query';
import { Cart } from '@/types/cart';
import { useCartStore } from '@/store/cart';
import { useLoginSidebar } from './LoginSidebarContext';
import { useOnClickOutside } from '@/hooks/useOnClickOutside';
import LanguageSwitcher from './language-switcher';
import ChatInterface from './chat-interface';

const CartButton = () => {
  const { user } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();
  const [cartCount, setCartCount] = useState<number>(0);
  const [cartType, setCartType] = useState<string | null>(null);
  const { cart, setCart } = useCartStore();
  
  useEffect(() => {
    let type = null;
    if (pathname.includes('food')) type = 'food';
    else if (pathname.includes('groceries')) type = 'grocery';
    else if (pathname.includes('pharma')) type = 'pharmacy';
    setCartType(type);
  }, [pathname]);

  const { data: cartData, isLoading } = useQuery<Cart>({
    queryKey: ['get-cart', cartType],
    queryFn: async () => {
        const res = await api.get(`/cart/${cartType}`);
        return res.status === 200 ? res.data : null;
    },
    enabled: !!cartType && !!user,
    staleTime: Infinity, // Keep data fresh indefinitely until manually invalidated
    gcTime: 1000 * 60 * 30, // Keep in cache for 30 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
    // This prevents the query from running if we already have data for this cart type
    placeholderData: (previousData) => previousData,
  });

  useEffect(() => {
    if (cartData) {
      const total = cartData.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;
      setCartCount(total);
      setCart(cartData);
    }
  }, [cartData, setCart]);

  // Don't show cart button if not on a valid page type or user not logged in
  if (!cartType || !user) return null;

  const get_route = (type: string | null) => {
    if (!type) return '';
    switch (type) {
      case 'food':
        return 'food';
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
  const { user, clearAuth } = useAuthStore();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const t = useTranslations('header');
  const tHome = useTranslations('home');
  const pathname = usePathname();
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await api.get('/auth/logout');
      clearAuth();
      toast.success(t('logoutSuccess'));
      router.push('/');
    } catch (error) {
      console.error("Error logging out:", error);
      toast.error(t('logoutFailed'));
    }
  };

  return (
    <>
    <nav className="fixed top-0 left-0 right-0 z-[100] h-[10vh] backdrop-blur-xl bg-white/70 dark:bg-slate-950/70 border-b border-slate-200/50 dark:border-slate-800/50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => router.push('/')}>
            <Image src='/logo.png' alt='Sattvic Logo' width={72} height={72} className="object-contain rounded-xl" priority />
          </div>

          {pathname === '/' && (
            <div className="hidden items-center gap-1 lg:flex">
              {(['services', 'how', 'features', 'faq'] as const).map((k) => (
                <a
                  key={k}
                  href={`#${k}`}
                  className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {tHome(`nav.${k}`)}
                </a>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 sm:gap-4">
            <CartButton />

            <button
              onClick={() => setIsChatOpen(true)}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95"
              aria-label={t('openChat')}
            >
              <MessageCircle size={20} />
            </button>

            <div className="hidden sm:block h-6 w-[1px] bg-slate-200 dark:bg-slate-800 mx-2" />

            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="p-2 rounded-full transition-all duration-300 focus:outline-none hover:bg-gray-300 text-gray-700 dark:hover:bg-gray-700 dark:text-yellow-400"
              aria-label={t('toggleTheme')}
            >
              {theme === 'light' ? (
                <FontAwesomeIcon icon={faMoon} className="text-xl" />
              ) : (
                <FontAwesomeIcon icon={faSun} className="text-xl" />
              )}
            </button>

            <LanguageSwitcher />

            <UserMenu user={user} logout={handleLogout} />
          </div>
        </div>
      </div>
    </nav>

    <ChatInterface isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </>
  );
}

const UserMenu = ({ user, logout }: { user: UserType | null; logout: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { openLoginSidebar } = useLoginSidebar();
  const t = useTranslations('header');

  useOnClickOutside(ref, () => setIsOpen(false));

  if (!user) {
    return (
      <button 
        onClick={openLoginSidebar}
        className="flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white p-2.5 rounded-2xl font-black text-sm shadow-xl shadow-brand-900/20 transition-all transform hover:-translate-y-0.5 active:scale-95 active:translate-y-0"
      >
        <User size={18} />
      </button>
    );
  }

  const isProfileIncomplete = !user.name || !user.email;

  const handleOrdersClick = () => {
    router.push('/food/orders');
    setIsOpen(false);
  };
  const handleCartClick = () => {
    router.push('/food/checkout');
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
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t('signedInAs')}</p>
            <p className="text-sm font-black text-slate-900 dark:text-white truncate">
              {user.phone || user.email}
            </p>
          </div>

          {isProfileIncomplete && (
            <div className="p-3">
              <Link 
                href="/profile" 
                prefetch={false}
                onClick={() => setIsOpen(false)}
                className="group flex flex-col bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30 rounded-xl p-3 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle size={14} className="text-amber-600 dark:text-amber-500" />
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-400">{t('actionRequired')}</span>
                </div>
                <p className="text-[11px] font-medium text-amber-800/70 dark:text-amber-200/70 leading-tight">
                  {t('profileIncomplete')}
                </p>
                <div className="mt-2 flex items-center text-xs font-bold text-amber-700 dark:text-amber-400 group-hover:underline">
                  {t('completeProfile')} <ChevronRight size={12} />
                </div>
              </Link>
            </div>
          )}
          <div className="py-2">
            <button 
              onClick={() => router.push('/profile')}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faUser}/>
              <span className="font-medium">{t('nav.profile')}</span>
            </button>
          </div>
          <div className="py-2">
            <button 
              onClick={handleOrdersClick}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faBagShopping}/>
              <span className="font-medium">{t('nav.orders')}</span>
            </button>
          </div>
          <div className="py-2">
            <button 
              onClick={handleCartClick}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faCartArrowDown}/>
              <span className="font-medium">{t('nav.cart')}</span>
            </button>
          </div>
          <div className="py-2">
            <button 
              onClick={() => router.push('/wallet')}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faWallet}/>
              <span className="font-medium">{t('nav.wallet')}</span>
            </button>
          </div>
          <div className="py-2">
            <button 
              onClick={() => router.push('/coupons')}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faGift}/>
              <span className="font-medium">{t('nav.coupons')}</span>
            </button>
          </div>
          <div className="py-2">
            <button 
              onClick={() => router.push('/offers')}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faTag}/>
              <span className="font-medium">{t('nav.offers')}</span>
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
              <span>{t('nav.signOut')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};