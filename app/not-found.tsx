import Link from "next/link";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-28 -left-24 h-64 w-64 rounded-full bg-cyan-300/30 blur-3xl dark:bg-cyan-500/20" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-amber-300/30 blur-3xl dark:bg-amber-500/20" />
      </div>

      <section className="relative mx-auto flex min-h-dvh w-full max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-10">
        <div className="w-full rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl backdrop-blur md:p-10 dark:border-slate-800 dark:bg-slate-900/85">
          <div className="grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center">
            <div>
              <p className="inline-flex rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold tracking-[0.2em] text-slate-600 dark:border-slate-700 dark:text-slate-300">
                {t("badge")}
              </p>
              <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
                {t("title")}
              </h1>
              <p className="mt-4 max-w-xl text-sm text-slate-600 sm:text-base dark:text-slate-300">
                {t("description")}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                >
                  {t("backToHome")}
                </Link>
                <Link
                  href="/restaurants"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {t("browseRestaurants")}
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-950/70">
              <p className="text-7xl font-black tracking-tight text-slate-900 sm:text-8xl dark:text-white">{t("errorCode")}</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t("routeNotExist")}</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}