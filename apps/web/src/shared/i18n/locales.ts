// Supported locales (D-37, D-61, D-97): English (default) and Korean.
export const locales = ["en", "ko"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

/** Each language's name in its own language, for the language switch. */
export const localeNames: Record<Locale, string> = {
  en: "English",
  ko: "한국어",
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
