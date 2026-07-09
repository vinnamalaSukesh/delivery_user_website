export const SUPPORTED_LOCALES = ["en", "es", "ar"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
export const RTL_LOCALES: SupportedLocale[] = ["ar"];
export const DEFAULT_LOCALE: SupportedLocale = "en";
export const NEXT_LOCALE_COOKIE = "NEXT_LOCALE";

export function isSupportedLocale(value: string | undefined): value is SupportedLocale {
  return !!value && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}
