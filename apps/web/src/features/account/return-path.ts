// Where to go after logging in: back to the page the user came from (owner's
// choice). Only same-site paths are accepted, so a crafted link cannot send
// the user to another website.

const STORAGE_KEY = "rehavelis.account.return";

export function safeReturnPath(value: string | null, locale: string): string {
  if (value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) {
    return value;
  }
  return `/${locale}/account/`;
}

// The verification link opens in a new tab, so the return path is kept in
// localStorage between sign-up and verification. It is a convenience only.
export function rememberReturnPath(path: string) {
  try {
    localStorage.setItem(STORAGE_KEY, path);
  } catch {
    // Storage can be unavailable (private mode); the account page is the fallback.
  }
}

export function takeReturnPath(locale: string): string {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore: fall back to the account page.
  }
  return safeReturnPath(stored, locale);
}

export function loginHref(locale: string, returnPath?: string) {
  const query = returnPath ? `?next=${encodeURIComponent(returnPath)}` : "";
  return `/${locale}/account/login/${query}`;
}
