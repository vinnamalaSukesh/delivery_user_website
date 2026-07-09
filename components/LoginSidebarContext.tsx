'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { X, Phone, ShieldCheck, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth';
import { useTranslations } from 'next-intl';
import api from './request';

interface LoginSidebarContextType {
  isOpen: boolean;
  openLoginSidebar: () => void;
  closeLoginSidebar: () => void;
}

const LoginSidebarContext = createContext<LoginSidebarContextType | undefined>(undefined);

export const useLoginSidebar = () => {
  const context = useContext(LoginSidebarContext);
  if (!context) {
    throw new Error('useLoginSidebar must be used within LoginSidebarProvider');
  }
  return context;
};

interface LoginSideBarProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginSideBar = ({ isOpen, onClose }: LoginSideBarProps) => {
  const t = useTranslations('loginSidebar');
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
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
      toast.error(t('invalidPhoneNumber'));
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

      toast.success(t('otpSentSuccess'));
      setStep('OTP');
    } catch (error) {
      console.error(error);
      toast.error(t('otpSendFailed'));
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
      toast.error(t('profileFetchFailed'));
    }
  })

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 4) {
      toast.error(t('pleaseEnterValidOtp'));
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post(`/auth/customer/verify-otp`, {
        phone_number: phoneNumber,
        otp_code: otp 
      });

      toast.success(t('loginSuccessful'));
      if (response.status === 200) {
        fetchProfile.mutate();
      }

      onClose();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || t('verificationFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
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
            {step === 'PHONE' ? t('getStarted') : t('verifyOtpTitle')}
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
              {step === 'PHONE' ? t('enterPhoneNumber') : t('enterVerificationCode')}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              {step === 'PHONE'
                ? t('sendCodeDescription')
                : t('sentCodeTo', { phoneNumber })
              }
            </p>
          </div>

          {step === 'PHONE' ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">{t('mobileNumber')}</label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-slate-400 font-medium text-sm">+91</span>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder={t('phoneNumberPlaceholder')}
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
                    <span>{t('sendOtp')}</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6 pt-70">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">{t('otpCode')}</label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder={t('otpPlaceholder')}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium text-center tracking-widest text-lg text-slate-900 dark:text-white"
                  autoFocus
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length < 4}
                className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white py-3.5 rounded-xl font-bold transition-all active:scale-95 shadow-lg shadow-brand-600/20 disabled:shadow-none"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : t('verifyAndLogin')}
              </button>

              <button
                type="button"
                onClick={() => setStep('PHONE')}
                className="w-full text-sm font-bold text-slate-500 hover:text-brand-600 transition-colors"
              >
                {t('changePhoneNumber')}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export const LoginSidebarProvider = ({ children }: { children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);

  const openLoginSidebar = () => setIsOpen(true);
  const closeLoginSidebar = () => setIsOpen(false);

  return (
    <LoginSidebarContext.Provider value={{ isOpen, openLoginSidebar, closeLoginSidebar }}>
      {children}
      <LoginSideBar isOpen={isOpen} onClose={closeLoginSidebar} />
    </LoginSidebarContext.Provider>
  );
};
