"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch, faHamburger, faPizzaSlice, faIceCream, faCoffee, faStar, faCheck, faMotorcycle, faTag, faBorderAll,
} from "@fortawesome/free-solid-svg-icons";
import BackendWakeupBanner from "@/components/backend-wakeup-banner";

const CATS = [
  { key: "all", icon: faBorderAll },
  { key: "burger", icon: faHamburger },
  { key: "pizza", icon: faPizzaSlice },
  { key: "dessert", icon: faIceCream },
  { key: "coffee", icon: faCoffee },
] as const;

function PhoneMock() {
  const t = useTranslations("home.hero");
  return (
    <div className="relative mx-auto w-[220px] sm:w-[310px]">
      {/* big colour disc + food */}
      <div className="absolute left-1/2 top-1/2 -z-0 h-[115%] w-[135%] sm:w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-brand-400 to-brand-700 opacity-90 shadow-2xl shadow-brand-900/30 dark:from-brand-600 dark:to-brand-900" />
      <span aria-hidden className="animate-float absolute -start-24 bottom-10 z-20 hidden text-7xl drop-shadow-xl sm:block">🍔</span>
      <span aria-hidden className="animate-float-slow absolute -end-24 -top-2 z-20 hidden text-7xl drop-shadow-xl sm:block">🍕</span>
      <span aria-hidden className="animate-float absolute -end-16 bottom-0 z-20 hidden text-6xl drop-shadow-xl sm:block">🥤</span>

      {/* floating chips */}
      <div className="animate-float absolute -start-14 top-16 z-20 hidden items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-xl ring-1 ring-black/5 dark:bg-zinc-900 dark:ring-white/10 sm:flex">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand2-100 text-brand2-500 dark:bg-brand2-500/20">
          <FontAwesomeIcon icon={faStar} />
        </span>
        <span className="text-sm font-bold text-zinc-800 dark:text-zinc-100">{t("floatRating")}</span>
      </div>
      <div className="animate-float-slow absolute -end-12 top-[46%] z-20 hidden items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-xl ring-1 ring-black/5 dark:bg-zinc-900 dark:ring-white/10 sm:flex">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-500/20">
          <FontAwesomeIcon icon={faTag} />
        </span>
        <span className="max-w-[110px] text-sm font-bold leading-tight text-zinc-800 dark:text-zinc-100">{t("floatOffer")}</span>
      </div>

      {/* phone */}
      <div className="relative z-10 rounded-[2.8rem] bg-zinc-900 p-2.5 shadow-2xl shadow-brand-900/30 ring-1 ring-white/10 dark:bg-zinc-800 dark:ring-white/25">
        <div className="relative aspect-[9/19] overflow-hidden rounded-[2.3rem] bg-brand-50 dark:bg-zinc-950">
          <div className="absolute left-1/2 top-2 z-30 h-5 w-24 -translate-x-1/2 rounded-full bg-zinc-900" />

          {/* map */}
          <div className="absolute inset-x-0 top-0 h-[62%] bg-brand-100 dark:bg-zinc-900">
            <svg viewBox="0 0 300 330" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
              <g className="text-brand-200 dark:text-zinc-800" stroke="currentColor" strokeWidth="14" fill="none" strokeLinecap="round">
                <path d="M-10 90 H320" /><path d="M-10 200 H320" /><path d="M70 -10 V340" /><path d="M210 -10 V340" />
              </g>
              <g className="text-white dark:text-zinc-700" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round">
                <path d="M-10 145 H320" /><path d="M140 -10 V340" /><path d="M-10 265 H320" />
              </g>
              <path
                d="M70 270 V200 H210 V90 H250"
                className="animate-dash text-brand-600 dark:text-brand-400"
                stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="2 12"
              />
              <g transform="translate(250 90)">
                <circle r="18" className="animate-pulse-ring fill-brand-500/40" />
                <circle r="9" className="fill-brand-600" />
                <circle r="3.5" fill="white" />
              </g>
              <g transform="translate(70 270)">
                <circle r="11" className="fill-zinc-900 dark:fill-white" />
                <circle r="4" className="fill-white dark:fill-zinc-900" />
              </g>
              <g transform="translate(160 200)">
                <circle r="20" className="fill-brand-600" />
                <text textAnchor="middle" dominantBaseline="central" fontSize="20">🛵</text>
              </g>
            </svg>
          </div>

          {/* bottom sheet */}
          <div className="absolute inset-x-0 bottom-0 rounded-t-[1.8rem] bg-white p-4 shadow-[0_-12px_30px_rgba(0,0,0,.08)] dark:bg-zinc-900">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-200 dark:bg-zinc-700" />
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">{t("orderEta")}</p>
            <p className="text-2xl font-black text-zinc-900 dark:text-white">{t("orderMins")}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-brand-500 to-brand-600" />
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-zinc-50 p-2.5 dark:bg-zinc-800/60">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                <FontAwesomeIcon icon={faMotorcycle} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-zinc-800 dark:text-zinc-100">{t("orderName")}</p>
                <p className="truncate text-[11px] text-zinc-500">{t("orderStatus")}</p>
              </div>
              <FontAwesomeIcon icon={faCheck} className="text-brand-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const t = useTranslations("home");
  const router = useRouter();
  const [active, setActive] = useState<string>("all");
  const trust = t.raw("hero.trust") as string[];
  const go = () => router.push("/global/search");

  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-brand-100 via-brand-50 to-brand2-100 px-4 pb-14 pt-24 dark:from-brand-950 dark:via-black dark:to-brand-950 md:pt-44 lg:pb-36">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 start-1/2 h-[640px] w-[900px] -translate-x-1/2 rounded-full bg-brand-200/60 blur-3xl dark:bg-brand-700/20" />
        <div className="absolute -end-32 top-40 h-96 w-96 rounded-full bg-brand2-200/40 blur-3xl dark:bg-brand2-500/10" />
        <div className="bg-grid absolute inset-0" />
      </div>

      <BackendWakeupBanner />

      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="text-center lg:text-start">
          <span className="inline-flex animate-in fade-in slide-in-from-bottom-3 items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-wider text-brand-700 backdrop-blur dark:border-brand-800 dark:bg-zinc-900/60 dark:text-brand-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
            </span>
            {t("hero.badge")}
          </span>

          <h1 className="mt-5 text-4xl font-black leading-[1.05] sm:text-5xl md:mt-7 tracking-tight text-zinc-900 dark:text-white md:text-7xl xl:text-[5.5rem]">
            {t("hero.titleLine1")}
            <br />
            <span className="bg-gradient-to-r from-brand-500 via-brand-600 to-brand-800 bg-clip-text text-transparent dark:from-brand-300 dark:via-brand-400 dark:to-brand-500">
              {t("hero.titleHighlight")}
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400 lg:mx-0 md:text-xl">
            {t("hero.subtitle")}
          </p>

          <div className="mx-auto mt-6 max-w-2xl md:mt-10 lg:mx-0">
            <div className="flex items-center rounded-3xl bg-white p-2 shadow-2xl shadow-brand-900/10 ring-1 ring-zinc-200 transition focus-within:ring-2 focus-within:ring-brand-500 dark:bg-zinc-900 dark:ring-zinc-800">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center text-brand-500">
                <FontAwesomeIcon icon={faSearch} className="text-lg" />
              </span>
              <input
                readOnly
                onClick={go}
                placeholder={t("hero.searchPlaceholder")}
                className="min-w-0 flex-1 cursor-pointer bg-transparent px-1 text-base font-medium text-zinc-800 outline-none placeholder:text-zinc-400 dark:text-white"
              />
              <button
                onClick={go}
                className="shrink-0 rounded-2xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-700 active:scale-95 sm:px-8"
              >
                {t("hero.searchButton")}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-2 md:mt-5 md:gap-2.5 lg:justify-start">
              {CATS.map((c) => (
                <button
                  key={c.key}
                  onClick={() => setActive(c.key)}
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition md:px-4 md:py-2 md:text-sm ${
                    active === c.key
                      ? "border-brand-600 bg-brand-600 text-white shadow-md shadow-brand-600/25"
                      : "border-zinc-200 bg-white/70 text-zinc-600 hover:border-brand-300 hover:text-brand-700 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300"
                  }`}
                >
                  <FontAwesomeIcon icon={c.icon} className="text-xs" />
                  {t(`categories.${c.key}`)}
                </button>
              ))}
            </div>

            <ul className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1.5 md:mt-8 md:gap-x-6 md:gap-y-2 lg:justify-start">
              {trust.map((item) => (
                <li key={item} className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 md:text-sm">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-[10px] text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                    <FontAwesomeIcon icon={faCheck} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <PhoneMock />
      </div>
    </section>
  );
}
