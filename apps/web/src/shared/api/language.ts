// The language the backend should answer in (D-98): the page's locale, taken
// from <html lang>, never the browser's own language setting.
export function pageLanguage(): string {
  if (typeof document === "undefined") return "en";
  return document.documentElement.lang || "en";
}

export function languageHeader(): Record<string, string> {
  return { "Accept-Language": pageLanguage() };
}
