// CSRF protection for the session-cookie APIs (D-79): every state-changing
// request sends the `csrftoken` cookie value back in the X-CSRFToken header.

function apiBase() {
  return (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "");
}

export function readCsrfToken() {
  const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

/** Make sure the CSRF cookie exists. allauth's config endpoint sets it. */
export async function ensureCsrfToken() {
  if (!readCsrfToken()) {
    await fetch(`${apiBase()}/api/auth/browser/v1/config`, { credentials: "include" });
  }
  return readCsrfToken() ?? "";
}
