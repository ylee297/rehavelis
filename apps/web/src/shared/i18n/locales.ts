// Supported locales (D-37, D-61). English only for now.
// Adding a language later means adding it here; the i18n library is still TBD (T-44).
export const locales = ["en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
