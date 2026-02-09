'use client';

import Link from 'next/link';
import { User, UserPlus, AlertCircle, ChevronRight, LogOut, LogIn , Smartphone } from 'lucide-react';
import { useAuthStore} from '@/store/auth';
import { User as UserType } from '../types/auth';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDashboard, faMoon, faSun } from '@fortawesome/free-solid-svg-icons';

export default function Header() {
  const { user, clearUser } = useAuthStore();
  const router = useRouter();
  const {theme, setTheme} = useTheme()

  const handleLogout = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/logout`,
        {
          method: "GET",
          credentials: "include",
        }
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
    <nav className="fixed top-0 left-0 right-0 z-[100] h-[10vh] backdrop-blur-xl bg-white/70 dark:bg-slate-950/70 border-b border-slate-200/50 dark:border-slate-800/50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          <div className="flex items-center gap-3 group cursor-pointer">
            <img src='/logo.png' alt='Sattvic Logo' className="w-18 ̦h-18 object-contain rounded-xl" />
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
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
              className="p-2 rounded-full transition-all duration-300 focus:outline-none hover:bg-gray-300 text-gray-700dark:hover:bg-gray-700 dark:text-yellow-400"
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? (
                <FontAwesomeIcon icon={faMoon} className="text-xl" />
              ) : (
                <FontAwesomeIcon icon={faSun} className="text-xl" />
              )}
            </button>

            {user?.phone ? 
            <UserMenu user={user} logout={handleLogout} />
            :
            <button className="flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white pl-5 pr-6 py-2.5 rounded-2xl font-black text-sm shadow-xl shadow-brand-900/20 transition-all transform hover:-translate-y-0.5 active:scale-95 active:translate-y-0" onClick={()=> router.push('/login')}>
              <LogIn size={18} />
              <span>Sign In</span>
            </button>
            }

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

const UserMenu = ({ user, logout }: { user: UserType; logout: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useOnClickOutside(ref, () => setIsOpen(false));

  const isProfileIncomplete = !user.name || !user.email;

  const handleClick = () => {
    if(user && user?.roles?.length > 2){
      router.push('/login')
    }
    else{
      router.push(`/${user?.roles[0]}/dashboard`)
    }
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
              {user.phone}
            </p>
          </div>

          {/* WARNING CARD: Only shows if profile is incomplete */}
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
            <button onClick={handleClick}
              className="flex items-center w-full gap-4 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faDashboard}/>
              <span className="font-medium">Dashboard</span>
            </button>
          </div>

          {/* Logout */}
          <div className="border-t border-slate-100 dark:border-slate-800 p-2">
            <button 
              onClick={() => {
                logout(); // Call your store logout function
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
  const {theme, setTheme} = useTheme()
  const handleLogout = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/logout`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (response.ok) {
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
          
          <div className="flex items-center gap-3 group cursor-pointer">
            <img src='/logo.png' alt='Sattvic Logo' className="w-18 h-18 object-contain rounded-xl" />
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95">
              <Smartphone size={16} className="text-brand-600" />
              <span>App</span>
            </button>

            <button className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95">
              <UserPlus size={16} className="text-brand-600" />
              <span>Partner</span>
            </button>

            {/* Vertical Divider */}
            <div className="hidden sm:block h-6 w-[1px] bg-slate-200 dark:bg-slate-800 mx-2" />

            <button 
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} 
              className="p-2 rounded-full transition-all duration-300 focus:outline-none hover:bg-gray-300 text-gray-700dark:hover:bg-gray-700 dark:text-yellow-400"
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? (
                <FontAwesomeIcon icon={faMoon} className="text-xl" />
              ) : (
                <FontAwesomeIcon icon={faSun} className="text-xl" />
              )}
            </button>

            {user?.phone ? 
            <UserMenu user={user} logout={handleLogout} />
            :
            <button className="flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white pl-5 pr-6 py-2.5 rounded-2xl font-black text-sm shadow-xl shadow-brand-900/20 transition-all transform hover:-translate-y-0.5 active:scale-95 active:translate-y-0" onClick={()=> router.push('/login')}>
              <LogIn size={18} />
              <span>Sign In</span>
            </button>
            }

          </div>
        </div>
      </div>
    </nav>
  )
}