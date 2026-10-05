export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "center" | "start";
}) {
  return (
    <div className={`mb-8 max-w-2xl md:mb-14 ${align === "center" ? "mx-auto text-center" : ""}`}>
      <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-[11px] md:px-3.5 md:py-1.5 md:text-xs font-bold uppercase tracking-widest text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
        {eyebrow}
      </span>
      <h2 className="mt-4 text-2xl font-black leading-tight tracking-tight text-zinc-900 dark:text-white sm:text-3xl md:mt-5 md:text-5xl">{title}</h2>
      {subtitle && <p className="mt-3 text-sm text-zinc-600 sm:text-base md:mt-4 md:text-lg dark:text-zinc-400">{subtitle}</p>}
    </div>
  );
}
