import en from "./dictionaries/en.json";
import ko from "./dictionaries/ko.json";
import { isLocale, type Locale } from "./locales";

// UI text per language, following the Next.js internationalization guide (D-97).
// No i18n library. English is the reference: the Korean dictionary must have the
// same shape, which TypeScript checks below.
// Content from the backend (questions, results, pages) is not translated here.
// PENDING REVIEW: the Korean safety and health wording needs professional review
// before public release, like the English text (D-89, T-06).

export type Dictionary = typeof en;

const dictionaries: Record<Locale, Dictionary> = { en, ko };

export function getDictionary(locale: string): Dictionary {
  return dictionaries[isLocale(locale) ? locale : "en"];
}
