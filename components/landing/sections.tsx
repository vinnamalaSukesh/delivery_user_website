"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMotorcycle, faBagShopping, faUtensils, faArrowRight, faLocationDot, faBowlFood, faCreditCard, faMapLocationDot,
  faShieldHalved, faGift, faRobot, faLeaf, faStar, faLanguage, faPlus, faQuoteLeft, faStore, faUser,
} from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import Reveal from "./reveal";
import SectionHeading from "./section-heading";

type Raw<T> = T[];

function Emoji({ children, className = "" }: { children: string; className?: string }) {
  return <span aria-hidden className={`pointer-events-none absolute select-none ${className}`}>{children}</span>;
}

/* ---------- Stats ---------- */
export function Stats() {
  const t = useTranslations("home");
  const stats = t.raw("stats") as Raw<{ value: string; label: string }>;
  return (
    <section className="relative z-10 -mt-8 bg-gradient-to-b from-transparent via-brand-50 to-brand-50 px-4 dark:via-zinc-950 dark:to-zinc-950">
      <Reveal className="mx-auto max-w-6xl">
        <div className="relative grid grid-cols-2 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 shadow-2xl shadow-brand-900/30 md:grid-cols-4">
          <div className="bg-grid absolute inset-0 opacity-30" />
          <div className="absolute -end-10 -top-16 h-48 w-48 rounded-full bg-brand2-300/30 blur-3xl" />
          {stats.map((s) => (
            <div key={s.label} className="relative px-4 py-6 text-center md:px-6 md:py-9">
              <div className="text-2xl font-black text-white md:text-5xl">{s.value}</div>
              <div className="mt-0.5 text-xs font-semibold text-brand-100 md:mt-1 md:text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/* ---------- Services ---------- */
const SERVICES = [
  { key: "delivery", href: "/food?type=delivery", img: "/delivery.jpg", icon: faMotorcycle, tint: "bg-brand-500" },
  { key: "takeaway", href: "/food?type=takeaway", img: "/take-away.jpg", icon: faBagShopping, tint: "bg-brand2-500" },
  { key: "dineIn", href: "/food?type=reservation", img: "/table-booking.png", icon: faUtensils, tint: "bg-zinc-800" },
] as const;

export function Services() {
  const t = useTranslations("home.services");
  return (
    <section id="services" className="relative scroll-mt-24 overflow-hidden bg-gradient-to-b from-brand-50 via-brand2-50/60 to-brand-50 px-4 py-14 dark:from-zinc-950 dark:via-brand-950/40 dark:to-zinc-950 md:py-32">
      <Emoji className="hidden md:block start-[4%] top-16 text-6xl opacity-80 animate-float">🥗</Emoji>
      <Emoji className="hidden md:block end-[5%] top-24 text-6xl opacity-80 animate-float-slow">🍜</Emoji>
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:gap-6 md:overflow-visible md:px-0 md:pb-0 md:grid-cols-3">
          {SERVICES.map((s, i) => (
            <Reveal key={s.key} delay={i * 100} className="w-[80%] shrink-0 snap-center sm:w-[55%] md:w-auto">
              <Link
                href={s.href}
                className="group relative block h-[300px] overflow-hidden rounded-3xl md:h-[420px] md:rounded-[2rem] bg-zinc-900 shadow-xl transition duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand-900/25"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                  style={{ backgroundImage: `url('${s.img}')` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/0" />
                <div className="relative flex h-full flex-col justify-between p-5 md:p-7">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl text-lg text-white shadow-lg md:h-14 md:w-14 md:text-xl ${s.tint}`}>
                    <FontAwesomeIcon icon={s.icon} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-widest text-white/70">{t(`${s.key}.subtitle`)}</p>
                    <h3 className="mt-1 text-3xl font-black tracking-tight text-white md:text-4xl">{t(`${s.key}.title`)}</h3>
                    <p className="mt-2 max-w-[18rem] text-sm text-white/80">{t(`${s.key}.desc`)}</p>
                    <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 md:mt-5 md:px-5 md:py-2.5 text-sm font-bold text-zinc-900 transition group-hover:gap-3">
                      {t("cta")} <FontAwesomeIcon icon={faArrowRight} className="rtl:rotate-180" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- How it works ---------- */
const STEP_ICONS = [faLocationDot, faBowlFood, faCreditCard, faMapLocationDot];

export function HowItWorks() {
  const t = useTranslations("home.how");
  const steps = t.raw("steps") as Raw<{ title: string; desc: string }>;
  return (
    <section id="how" className="relative scroll-mt-24 overflow-hidden bg-brand-900 px-4 py-14 dark:bg-brand-950 md:py-32">
      <div className="bg-grid absolute inset-0 opacity-40" />
      <div className="absolute -start-24 top-0 h-96 w-96 rounded-full bg-brand-500/30 blur-3xl" />
      <div className="absolute -end-24 bottom-0 h-96 w-96 rounded-full bg-brand2-400/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl [&_h2]:text-white [&_span:first-child]:bg-white/10 [&_span:first-child]:text-brand-100">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} />
        <div className="relative grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-8">
          <div className="absolute start-[12.5%] end-[12.5%] top-8 hidden h-px border-t-2 border-dashed border-brand-400/60 md:block" />
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 120} className="relative text-center">
              <div className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-lg md:h-16 md:w-16 md:text-xl text-brand-700 shadow-lg ring-8 ring-brand-900 dark:ring-brand-950">
                <FontAwesomeIcon icon={STEP_ICONS[i]} />
                <span className="absolute -end-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-brand2-400 text-xs font-black text-zinc-900 shadow">{i + 1}</span>
              </div>
              <h3 className="mt-4 text-sm font-bold text-white md:mt-6 md:text-lg">{s.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-brand-100/80 md:mt-2 md:text-sm">{s.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Features (bento) ---------- */
const FEATURES: { key: string; icon: IconDefinition; span: string; accent: string; tone?: string }[] = [
  { key: "tracking", icon: faMapLocationDot, span: "col-span-2 md:row-span-2", accent: "from-brand-600 to-brand-800 text-white" },
  { key: "payments", icon: faShieldHalved, span: "", accent: "", tone: "bg-brand2-100 text-brand2-700 dark:bg-brand2-500/15 dark:text-brand2-300" },
  { key: "coupons", icon: faGift, span: "", accent: "", tone: "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" },
  { key: "chat", icon: faRobot, span: "", accent: "", tone: "bg-brand2-100 text-brand2-700 dark:bg-brand2-500/15 dark:text-brand2-300" },
  { key: "veg", icon: faLeaf, span: "", accent: "", tone: "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" },
  { key: "reviews", icon: faStar, span: "col-span-2 md:col-span-1", accent: "", tone: "bg-brand2-100 text-brand2-700 dark:bg-brand2-500/15 dark:text-brand2-300" },
  { key: "lang", icon: faLanguage, span: "col-span-2 md:col-span-3", accent: "", tone: "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" },
];

function TrackingDemo() {
  const t = useTranslations("home.features.trackingDemo");
  const steps = t.raw("steps") as string[];
  const active = 2;
  return (
    <div className="relative my-5 flex-1 rounded-2xl bg-white/10 p-4 ring-1 ring-white/20 backdrop-blur md:my-10 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-brand-800">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
          </span>
          {t("eta")}
        </span>
        <span className="text-3xl">🛵</span>
      </div>

      <svg viewBox="0 0 400 90" className="mt-4 w-full" fill="none" aria-hidden>
        <path d="M10 70 C 80 70, 90 20, 160 20 S 260 70, 330 45 S 380 20, 392 20" stroke="white" strokeOpacity=".25" strokeWidth="4" strokeLinecap="round" />
        <path d="M10 70 C 80 70, 90 20, 160 20 S 260 70, 330 45" stroke="white" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 10" className="animate-dash" />
        <circle cx="10" cy="70" r="7" fill="white" />
        <circle cx="330" cy="45" r="9" className="fill-brand2-400" />
        <circle cx="392" cy="20" r="7" fill="none" stroke="white" strokeWidth="3" />
      </svg>

      <ol className="mt-5 grid grid-cols-4 gap-2">
        {steps.map((label, i) => (
          <li key={label} className="text-center">
            <div className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs font-black ${i <= active ? "bg-white text-brand-700" : "bg-white/15 text-white/60"} ${i === active ? "ring-4 ring-brand2-400/60" : ""}`}>
              {i < active ? "✓" : i + 1}
            </div>
            <p className={`mt-2 text-[11px] font-semibold leading-tight md:text-xs ${i <= active ? "text-white" : "text-white/50"}`}>{label}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Features() {
  const t = useTranslations("home.features");
  return (
    <section id="features" className="relative scroll-mt-24 overflow-hidden bg-gradient-to-b from-white via-brand-50 to-white px-4 py-14 dark:from-black dark:via-brand-950/30 dark:to-black md:py-32">
      <div className="absolute -end-32 top-1/3 h-96 w-96 rounded-full bg-brand2-200/50 blur-3xl dark:bg-brand2-500/10" />
      <div className="relative mx-auto max-w-7xl">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
        <div className="grid grid-cols-2 gap-3 md:auto-rows-[minmax(190px,auto)] md:grid-cols-4 md:gap-5">
          {FEATURES.map((f, i) => {
            const hero = !!f.accent;
            return (
              <Reveal key={f.key} delay={(i % 4) * 80} className={f.span}>
                <div
                  className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-4 transition duration-300 hover:-translate-y-1 md:rounded-3xl md:p-7 ${
                    hero
                      ? `bg-gradient-to-br ${f.accent} shadow-xl shadow-brand-900/20`
                      : "border border-zinc-200 bg-white hover:shadow-xl hover:shadow-brand-900/5 dark:border-zinc-800 dark:bg-zinc-900"
                  }`}
                >
                  {hero && <div className="absolute -end-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />}
                  <span
                    className={`relative flex h-10 w-10 items-center justify-center rounded-xl text-base md:h-12 md:w-12 md:rounded-2xl md:text-lg ${
                      hero ? "bg-white/20 text-white" : f.tone
                    }`}
                  >
                    <FontAwesomeIcon icon={f.icon} />
                  </span>
                  {hero && <TrackingDemo />}
                  <div className={`relative ${hero ? "" : "mt-4 md:mt-10"}`}>
                    <h3 className={`text-sm font-bold md:text-xl ${hero ? "!text-lg md:!text-3xl" : ""} ${hero ? "" : "text-zinc-900 dark:text-white"}`}>{t(`items.${f.key}.title`)}</h3>
                    <p className={`mt-1 text-xs leading-relaxed md:mt-2 md:text-sm ${hero ? "max-w-sm text-white/80 md:text-base" : "text-zinc-600 dark:text-zinc-400"}`}>{t(`items.${f.key}.desc`)}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Cuisines marquee ---------- */
const CUISINES = [
  ["burger", "🍔"], ["pizza", "🍕"], ["biryani", "🍛"], ["sushi", "🍣"], ["tacos", "🌮"], ["noodles", "🍜"],
  ["dessert", "🍰"], ["coffee", "☕"], ["healthy", "🥗"], ["vegan", "🥑"], ["icecream", "🍦"],
] as const;

export function Cuisines() {
  const t = useTranslations("home");
  const row = [...CUISINES, ...CUISINES];
  return (
    <section className="overflow-hidden bg-gradient-to-r from-brand2-100 via-brand2-50 to-brand2-100 py-24 dark:from-brand2-950/40 dark:via-zinc-950 dark:to-brand2-950/40">
      <div className="px-4">
        <SectionHeading eyebrow={t("cuisines.eyebrow")} title={t("cuisines.title")} />
      </div>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 start-0 z-10 w-24 bg-gradient-to-r from-brand2-100 to-transparent dark:from-zinc-950 rtl:bg-gradient-to-l" />
        <div className="pointer-events-none absolute inset-y-0 end-0 z-10 w-24 bg-gradient-to-l from-brand2-100 to-transparent dark:from-zinc-950 rtl:bg-gradient-to-r" />
        <div className="animate-marquee flex w-max gap-4 rtl:[animation-direction:reverse]">
          {row.map(([k, e], i) => (
            <Link
              key={`${k}-${i}`}
              href="/global/search"
              className="flex items-center gap-3 rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-sm font-bold text-zinc-800 md:px-6 md:py-4 md:text-base shadow-sm transition hover:-translate-y-1 hover:border-brand-400 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <span className="text-xl md:text-2xl">{e}</span>
              {t(`categories.${k}`)}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Testimonials ---------- */
export function Testimonials() {
  const t = useTranslations("home.testimonials");
  const items = t.raw("items") as Raw<{ quote: string; name: string; role: string }>;
  return (
    <section className="relative overflow-hidden bg-brand-50 px-4 py-14 dark:bg-brand-950/30 md:py-32">
      <Emoji className="-start-4 top-10 text-[6rem] opacity-20 md:text-[9rem]">🍕</Emoji>
      <Emoji className="-end-4 bottom-10 text-[6rem] opacity-20 md:text-[9rem]">🍰</Emoji>
      <div className="relative mx-auto max-w-7xl">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} />
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:gap-6 md:overflow-visible md:px-0 md:pb-0 md:grid-cols-3">
          {items.map((it, i) => (
            <Reveal key={it.name} delay={i * 100} className="w-[80%] shrink-0 snap-center sm:w-[55%] md:w-auto">
              <figure className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm md:rounded-3xl md:p-8 transition hover:shadow-xl hover:shadow-brand-900/5 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, n) => <FontAwesomeIcon key={n} icon={faStar} className="text-sm" />)}
                </div>
                <FontAwesomeIcon icon={faQuoteLeft} className="mt-4 text-xl text-brand-200 md:mt-6 md:text-2xl dark:text-brand-800" />
                <blockquote className="mt-3 flex-1 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">{it.quote}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3 md:mt-8">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-sm font-black text-white">
                    {it.name.trim().charAt(0)}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-zinc-900 dark:text-white">{it.name}</span>
                    <span className="block text-xs text-zinc-500">{it.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Join (customer / restaurant / rider) ---------- */
const JOIN = [
  { key: "customer", icon: faUser, href: "/food", card: "bg-gradient-to-br from-brand-500 to-brand-800", emoji: "🍽️" },
  { key: "restaurant", icon: faStore, href: "/partner", card: "bg-gradient-to-br from-brand2-300 to-brand2-500 !text-zinc-900", emoji: "👨‍🍳" },
  { key: "rider", icon: faMotorcycle, href: "/rider", card: "bg-gradient-to-br from-zinc-800 to-zinc-950", emoji: "🛵" },
] as const;

export function Join() {
  const t = useTranslations("home.join");
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white to-brand2-50 px-4 py-14 dark:from-black dark:to-brand2-950/20 md:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} />
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:gap-6 md:overflow-visible md:px-0 md:pb-0 md:grid-cols-3">
          {JOIN.map((j, i) => (
            <Reveal key={j.key} delay={i * 100} className="w-[80%] shrink-0 snap-center sm:w-[55%] md:w-auto">
              <div className={`group relative flex h-full flex-col overflow-hidden rounded-2xl p-5 text-white shadow-xl md:rounded-3xl md:p-8 transition hover:-translate-y-1 hover:shadow-2xl ${j.card}`}>
                <span aria-hidden className="absolute -end-4 -top-4 text-[6rem] opacity-25 md:text-[8rem] transition group-hover:scale-110">{j.emoji}</span>
                <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-black/10 text-xl backdrop-blur">
                  <FontAwesomeIcon icon={j.icon} />
                </span>
                <h3 className="relative mt-4 text-xl font-black md:mt-6 md:text-2xl">{t(`${j.key}.title`)}</h3>
                <p className="relative mt-2 flex-1 opacity-85">{t(`${j.key}.desc`)}</p>
                <Link href={j.href} className="relative mt-5 inline-flex md:mt-8 items-center gap-2 self-start rounded-full bg-white px-5 py-2.5 text-sm font-bold !text-zinc-900 shadow transition group-hover:gap-3">
                  {t(`${j.key}.cta`)} <FontAwesomeIcon icon={faArrowRight} className="rtl:rotate-180" />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
export function Faq() {
  const t = useTranslations("home.faq");
  const items = t.raw("items") as Raw<{ q: string; a: string }>;
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-24 bg-brand-50 px-4 py-14 dark:bg-brand-950/30 md:py-32">
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} />
        <div className="space-y-3">
          {items.map((it, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={it.q} delay={i * 60}>
                <div className={`overflow-hidden rounded-2xl border transition ${isOpen ? "border-brand-300 bg-white shadow-lg dark:border-brand-700 dark:bg-zinc-900" : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60"}`}>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-4 py-4 text-start md:px-6 md:py-5"
                  >
                    <span className="text-sm font-bold text-zinc-900 dark:text-white md:text-base">{it.q}</span>
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs text-brand-700 transition-transform duration-300 dark:bg-brand-500/20 dark:text-brand-300 ${isOpen ? "rotate-45" : ""}`}>
                      <FontAwesomeIcon icon={faPlus} />
                    </span>
                  </button>
                  <div className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <p className="px-4 pb-4 text-sm leading-relaxed md:px-6 md:pb-5 md:text-base text-zinc-600 dark:text-zinc-400">{it.a}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Final CTA ---------- */
export function FinalCta() {
  const t = useTranslations("home.cta");
  return (
    <section className="px-4 pb-14 md:pb-24">
      <Reveal className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 px-5 py-12 text-center shadow-2xl shadow-brand-900/30 md:rounded-[2.5rem] md:py-28">
          <div className="bg-grid absolute inset-0 opacity-40" />
          <div className="absolute -start-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-24 -end-16 h-80 w-80 rounded-full bg-brand2-300/20 blur-3xl" />
          <div className="animate-float absolute start-[10%] bottom-[18%] hidden text-6xl md:block">🍕</div>
          <div className="animate-float-slow absolute end-[10%] top-[18%] hidden text-6xl md:block">🍔</div>
          <div className="relative">
            <h2 className="text-3xl font-black tracking-tight text-white md:text-6xl">{t("title")}</h2>
            <p className="mx-auto mt-3 max-w-md text-base text-white/80 md:mt-4 md:text-lg">{t("subtitle")}</p>
            <div className="mt-7 flex flex-col md:mt-10 items-center justify-center gap-3 sm:flex-row">
              <Link href="/food" className="rounded-2xl bg-white px-7 py-3.5 font-bold text-brand-800 md:px-8 md:py-4 shadow-xl transition hover:scale-105 active:scale-95">{t("button")}</Link>
              <Link href="/global/search" className="rounded-2xl border border-white/30 px-7 py-3.5 md:px-8 md:py-4 font-bold text-white backdrop-blur transition hover:bg-white/10">{t("secondary")}</Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
