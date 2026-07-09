"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Globe, Check } from "lucide-react";
import { useOnClickOutside } from "@/hooks/useOnClickOutside";
import { setLocaleAction } from "@/i18n/actions";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/i18n/locales";

const LOCALE_LABELS: Record<SupportedLocale, { short: string; full: string }> = {
  en: { short: "EN", full: "English" },
  es: { short: "ES", full: "Español" },
  ar: { short: "AR", full: "العربية" },
};

export default function LanguageSwitcher() {
  const locale = useLocale() as SupportedLocale;
  const t = useTranslations('common');
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  useOnClickOutside(ref, () => setIsOpen(false));

  const handleSelect = (next: SupportedLocale) => {
    setIsOpen(false);
    if (next === locale) return;
    startTransition(async () => {
      await setLocaleAction(next);
      router.refresh();
    });
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setIsOpen((o) => !o)}
        disabled={isPending}
        className="flex items-center gap-1 p-2 rounded-full transition-all duration-300 focus:outline-none hover:bg-gray-300 text-gray-700 dark:hover:bg-gray-700 dark:text-slate-200 disabled:opacity-50"
        aria-label={t('changeLanguage')}
      >
        <Globe size={20} />
        <span className="text-xs font-bold hidden sm:inline">{LOCALE_LABELS[locale].short}</span>
      </button>

      {isOpen && (
        <div className="absolute top-14 right-0 w-44 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden z-[200] animate-in fade-in slide-in-from-top-5 duration-200">
          {SUPPORTED_LOCALES.map((code) => (
            <button
              key={code}
              onClick={() => handleSelect(code)}
              className="flex items-center w-full justify-between gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 transition"
            >
              <span>{LOCALE_LABELS[code].full}</span>
              {code === locale && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
