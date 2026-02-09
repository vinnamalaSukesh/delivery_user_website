"use client";

import React from "react";
import Lottie from "lottie-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMotorcycle, faBagShopping, faUtensils, faArrowRight } from "@fortawesome/free-solid-svg-icons";

import deliveryAnimation from "../public/delivery.json"; 

export default function Home() {
  return (
    <div className="min-h-screen w-full bg-brand-50 font-sans dark:bg-black overflow-x-hidden">
      
      <div className="relative h-[85vh] w-full overflow-hidden bg-gradient-to-br from-brand-50 via-white to-brand-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
        
        <div className="absolute top-0 left-0 h-[50vh] w-[50vh] rounded-full bg-brand-400/20 blur-[80px] filter" />
        <div className="absolute bottom-0 right-0 h-[40vh] w-[40vh] rounded-full bg-brand-600/10 blur-[80px] filter" />

        <div className="absolute left-[-10%] top-[10%] z-10 w-[45vw] md:left-[2%] md:top-[8%] md:w-[30vw] max-w-[450px]">
           <div className="animate-float">
            <img 
                src="/food.png" 
                alt="Food Plate"
                className="w-full drop-shadow-2xl transition-transform duration-500 hover:scale-105" 
            />
           </div>
        </div>

        <div className="absolute left-1/2 top-1/2 z-20 flex w-full -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">
          
          <div className="w-[50vw] md:w-[30vw] max-w-[500px]">
            <Lottie animationData={deliveryAnimation} loop={true} />
          </div>
          
          <h1 className="mt-2 text-[8vw] font-black leading-none tracking-tighter text-zinc-900 dark:text-white md:text-[5vw]">
            FAST <span className="text-brand-500">DELIVERY</span>
          </h1>
          <p className="mt-1 text-[3.5vw] font-medium text-brand-900/60 dark:text-zinc-400 md:text-[1.5vw]">
            Hot & Fresh to your door
          </p>
        </div>

        <div className="absolute bottom-[10%] right-[-5%] z-10 w-[40vw] md:bottom-[12%] md:right-[2%] md:w-[25vw] max-w-[400px]">
           <div className="animate-float-delayed">
            <img 
                src="/pizza.png" 
                alt="Pizza"
                className="w-full rotate-12 drop-shadow-2xl transition-transform duration-500 hover:rotate-0" 
            />
           </div>
        </div>

        <div className="absolute bottom-0 left-0 w-full leading-none text-brand-50 dark:text-black">
          <svg className="relative block h-[8vh] w-full" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
              <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="currentColor"></path>
          </svg>
        </div>
      </div>

      <div className="relative z-30 -mt-[6vh] px-4 pb-12">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3">
          
          <a href="/restaurants?type=delivery" className="group col-span-2 flex flex-col items-center justify-between rounded-3xl bg-white/60 p-6 shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:bg-zinc-900/80 dark:shadow-brand-950/50 sm:col-span-1">
            <div className="mb-3 flex aspect-square h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
              <FontAwesomeIcon icon={faMotorcycle} className="text-3xl" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-brand-50">Delivery</h3>
              <p className="text-sm font-medium text-brand-900/50 dark:text-zinc-400">Doorstep service</p>
            </div>
            <div className="mt-4 flex h-8 w-8 items-center justify-center rounded-full border border-brand-200 text-brand-500 opacity-0 transition-all group-hover:bg-brand-500 group-hover:text-white group-hover:opacity-100">
               <FontAwesomeIcon icon={faArrowRight} />
            </div>
          </a>

          <a href="/restaurants?type=takeaway" className="group col-span-1 flex flex-col items-center justify-between rounded-3xl bg-white/60 p-6 shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:bg-zinc-900/80 dark:shadow-brand-950/50">
            <div className="mb-3 flex aspect-square h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <FontAwesomeIcon icon={faBagShopping} className="text-2xl" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-brand-50 sm:text-xl">Take Away</h3>
              <p className="hidden text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:block">Skip lines</p>
            </div>
            <div className="mt-4 flex h-8 w-8 items-center justify-center rounded-full border border-blue-200 text-blue-500 opacity-0 transition-all group-hover:bg-blue-500 group-hover:text-white group-hover:opacity-100">
               <FontAwesomeIcon icon={faArrowRight} />
            </div>
          </a>

          <a href="/restaurants?type=reservation" className="group col-span-1 flex flex-col items-center justify-between rounded-3xl bg-white/60 p-6 shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:bg-zinc-900/80 dark:shadow-brand-950/50">
            <div className="mb-3 flex aspect-square h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
              <FontAwesomeIcon icon={faUtensils} className="text-2xl" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-brand-50 sm:text-xl">Dine In</h3>
              <p className="hidden text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:block">Book table</p>
            </div>
            <div className="mt-4 flex h-8 w-8 items-center justify-center rounded-full border border-emerald-200 text-emerald-500 opacity-0 transition-all group-hover:bg-emerald-500 group-hover:text-white group-hover:opacity-100">
               <FontAwesomeIcon icon={faArrowRight} />
            </div>
          </a>

        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-float-delayed {
          animation: float-delayed 5s ease-in-out infinite;
          animation-delay: 1.5s;
        }
      `}</style>
    </div>
  );
}