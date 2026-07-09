"use server";

import { cookies } from "next/headers";
import { NEXT_LOCALE_COOKIE, SUPPORTED_LOCALES, type SupportedLocale } from "./locales";

export async function setLocaleAction(locale: SupportedLocale) {
  if (!(SUPPORTED_LOCALES as readonly string[]).includes(locale)) return;
  const cookieStore = await cookies();
  cookieStore.set(NEXT_LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}
