import Hero from "@/components/landing/hero";
import { Stats, Services, HowItWorks, Features, Cuisines, Testimonials, Join, Faq, FinalCta } from "@/components/landing/sections";

export default function Home() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-white font-sans text-zinc-800 selection:bg-brand-500 selection:text-white dark:bg-black dark:text-gray-100">
      <Hero />
      <Stats />
      <Services />
      <HowItWorks />
      <Features />
      <Cuisines />
      <Testimonials />
      <Join />
      <Faq />
      <FinalCta />
    </div>
  );
}
