// Build-time switches for one environment (D-95). They only hide UI; the backend
// enforces the same switch (DJANGO_ACCOUNTS_ENABLED), as D-50 requires.

/** Optional login and saved results (D-50). Off in the non-public staging build. */
export const accountsEnabled = process.env.NEXT_PUBLIC_ACCOUNTS_ENABLED !== "0";
