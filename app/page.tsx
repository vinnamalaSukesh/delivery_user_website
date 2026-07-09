"use client";

import { useState, useEffect, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMotorcycle, faBagShopping, faUtensils, faArrowRight, faSearch, faHamburger, faPizzaSlice, faIceCream, faCoffee } from "@fortawesome/free-solid-svg-icons";
import Header from "@/components/header";
import BackendWakeupBanner from "@/components/backend-wakeup-banner";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export default function Home() {
  const t = useTranslations("home");
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState("All");
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setOffset(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const categories = [
    { name: "All", icon: null },
    { name: "Burger", icon: faHamburger },
    { name: "Pizza", icon: faPizzaSlice },
    { name: "Dessert", icon: faIceCream },
    { name: "Coffee", icon: faCoffee },
  ];

  const categoryLabels: Record<string, string> = {
    All: t("categories.all"),
    Burger: t("categories.burger"),
    Pizza: t("categories.pizza"),
    Dessert: t("categories.dessert"),
    Coffee: t("categories.coffee"),
  };

  return (
    <div className="min-h-screen w-full bg-brand-50/50 font-sans text-zinc-800 dark:bg-black dark:text-gray-100 selection:bg-brand-500 selection:text-white overflow-x-hidden">
      <Header />
      
      <div className="relative w-full pt-24 pb-20 px-4 md:pt-36 md:pb-32 overflow-hidden">
        <BackendWakeupBanner />

        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <svg 
            className="absolute top-0 left-0 w-[200%] h-full opacity-60 dark:opacity-20 animate-wave-slow"
            viewBox="0 0 1440 800" 
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none"
          >
             {/* Layer 1 - Lightest */}
            <path 
              fill="currentColor" 
              className="text-brand-100"
              d="M0,256L48,261.3C96,267,192,277,288,293.3C384,309,480,331,576,314.7C672,299,768,245,864,240C960,235,1056,277,1152,288C1248,299,1344,277,1392,266.7L1440,256V0H1392C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0H0V256Z"
            />
          </svg>
          
          <svg 
            className="absolute top-[10%] left-[-50%] w-[200%] h-full opacity-40 dark:opacity-10 animate-wave-fast"
            viewBox="0 0 1440 800" 
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none"
          >
             {/* Layer 2 - Mid Tone */}
            <path 
              fill="currentColor" 
              className="text-brand-200"
              d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,176C960,171,1056,213,1152,224C1248,235,1344,213,1392,202.7L1440,192V0H1392C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0H0V192Z"
            />
          </svg>
        </div>

        {/* Floating Icons (Parallax) */}
        <div className="absolute right-[5%] top-[15%] hidden md:block" style={{ transform: `translateY(${offset * -0.2}px)` }}>
             <div className="w-24 h-24 bg-white/40 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg border border-brand-100 rotate-12">
                 <span className="text-4xl">🍔</span>
             </div>
        </div>
        <div className="absolute left-[5%] bottom-[20%] hidden md:block" style={{ transform: `translateY(${offset * -0.1}px)` }}>
             <div className="w-20 h-20 bg-white/40 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg border border-brand-100 -rotate-12">
                 <span className="text-4xl">🍕</span>
             </div>
        </div>


        {/* HERO CONTENT */}
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
          
          <div className="animate-fade-in-up">
            <span className="px-4 py-2 rounded-full bg-brand-100 text-brand-700 font-bold text-xs uppercase tracking-wider border border-brand-200 dark:bg-brand-900/30 dark:text-brand-300 dark:border-brand-800">
               {t("hero.badge")}
            </span>
          </div>

          <h1 className="mt-6 mb-6 text-5xl font-black tracking-tight text-zinc-900 dark:text-white md:text-7xl lg:text-8xl">
            {t("hero.titleLine1")} <br className="hidden md:block"/>
            <span className="relative inline-block text-brand-600 dark:text-brand-500">
              <span className="relative z-10">{t("hero.titleHighlight")}</span>
              {/* Underline Path */}
              <svg className="absolute w-full h-4 -bottom-1 left-0 text-brand-300 dark:text-brand-800 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                 <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
              </svg>
            </span>
          </h1>

          <p className="mb-10 max-w-xl text-lg text-brand-900/60 dark:text-zinc-400 font-medium">
            {t("hero.subtitle")}
          </p>

          <div className="w-full max-w-2xl transform transition-all hover:scale-[1.01]">
            <div className="relative flex items-center overflow-hidden rounded-3xl bg-white/80 p-2 shadow-2xl shadow-brand-900/10 ring-1 ring-brand-100 backdrop-blur-xl transition-all focus-within:ring-2 focus-within:ring-brand-500 dark:bg-zinc-900/80 dark:ring-zinc-800 dark:shadow-black/50">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-400 dark:bg-zinc-800">
                <FontAwesomeIcon icon={faSearch} className="text-xl" />
              </div>
              <input
                type="text"
                placeholder={t("hero.searchPlaceholder")}
                className="h-full w-full bg-transparent px-4 text-lg font-medium text-zinc-800 outline-none placeholder:text-zinc-400 dark:text-white cursor-pointer"
                onClick={() => router.push('/global/search')}
                readOnly
              />
              <button
                onClick={() => router.push('/global/search')}
                className="hidden rounded-2xl bg-brand-600 px-8 py-4 font-bold text-white transition-all hover:bg-brand-700 active:scale-95 dark:bg-brand-500 dark:hover:bg-brand-400 sm:block shadow-lg shadow-brand-500/30"
              >
                {t("hero.searchButton")}
              </button>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {categories.map((cat) => (
                <button 
                  key={cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`group flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-bold transition-all duration-300
                    ${activeCategory === cat.name 
                      ? "border-brand-500 bg-brand-500 text-white shadow-lg shadow-brand-500/30 scale-105" 
                      : "border-transparent bg-white/60 text-brand-900/70 hover:bg-white hover:text-brand-600 hover:shadow-md dark:bg-zinc-900/50 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    }`}
                >
                  {cat.icon && (
                    <FontAwesomeIcon icon={cat.icon} className={activeCategory === cat.name ? "text-white" : "text-brand-400 group-hover:text-brand-500"} />
                  )}
                  {categoryLabels[cat.name]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* --- BENTO GRID CARDS --- */}
      <div className="relative z-20 px-4 pb-24 -mt-10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-3">
          
          {/* Card 1: Delivery */}
          <a href="/food?type=delivery" className="group relative h-[320px] w-full overflow-hidden rounded-[2.5rem] bg-white shadow-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand-900/20 md:col-span-1 border-4 border-white dark:border-zinc-800">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-110"
              style={{ backgroundImage: "url('/delivery.jpg')" }} 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80" />
            
            <div className="relative flex h-full flex-col justify-between p-8">
              <div className="self-start rounded-2xl bg-brand-500/90 p-4 text-white backdrop-blur-sm">
                <FontAwesomeIcon icon={faMotorcycle} className="text-2xl" />
              </div>
              <div>
                <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">{t("cards.delivery.title")}</h3>
                <p className="mt-1 text-sm font-medium text-brand-100">{t("cards.delivery.subtitle")}</p>
                <div className="mt-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-600 transition-transform group-hover:translate-x-2">
                   <FontAwesomeIcon icon={faArrowRight} />
                </div>
              </div>
            </div>
          </a>

          {/* Card 2: Take Away */}
          <a href="/food?type=takeaway" className="group relative h-[320px] w-full overflow-hidden rounded-[2.5rem] bg-white shadow-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand-900/20 md:col-span-1 border-4 border-white dark:border-zinc-800">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-110"
              style={{ backgroundImage: "url('/take-away.jpg')" }} 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80" />
            
            <div className="relative flex h-full flex-col justify-between p-8">
              <div className="self-start rounded-2xl bg-blue-500/90 p-4 text-white backdrop-blur-sm">
                <FontAwesomeIcon icon={faBagShopping} className="text-2xl" />
              </div>
              <div>
                <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">{t("cards.takeaway.title")}</h3>
                <p className="mt-1 text-sm font-medium text-blue-100">{t("cards.takeaway.subtitle")}</p>
                <div className="mt-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-blue-600 transition-transform group-hover:translate-x-2">
                   <FontAwesomeIcon icon={faArrowRight} />
                </div>
              </div>
            </div>
          </a>

          {/* Card 3: Dine In */}
          <a href="/food?type=reservation" className="group relative h-[320px] w-full overflow-hidden rounded-[2.5rem] bg-white shadow-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand-900/20 md:col-span-1 border-4 border-white dark:border-zinc-800">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-110"
              style={{ backgroundImage: "url('/table-booking.png')" }} 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80" />
            
            <div className="relative flex h-full flex-col justify-between p-8">
              <div className="self-start rounded-2xl bg-emerald-500/90 p-4 text-white backdrop-blur-sm">
                <FontAwesomeIcon icon={faUtensils} className="text-2xl" />
              </div>
              <div>
                <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">{t("cards.dineIn.title")}</h3>
                <p className="mt-1 text-sm font-medium text-emerald-100">{t("cards.dineIn.subtitle")}</p>
                <div className="mt-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-emerald-600 transition-transform group-hover:translate-x-2">
                   <FontAwesomeIcon icon={faArrowRight} />
                </div>
              </div>
            </div>
          </a>

        </div>
      </div>

      <style jsx>{`
        @keyframes wave {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-wave-slow {
          animation: wave 25s linear infinite;
        }
        .animate-wave-fast {
          animation: wave 15s linear infinite;
        }
      `}</style>
    </div>
  );
}