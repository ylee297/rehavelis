// Client for django-allauth's headless API in browser mode (D-79).
// Session cookie plus CSRF token: every state-changing request sends the
// `csrftoken` cookie value back in the X-CSRFToken header. The backend decides
// everything; this file only moves data and normalizes the answers.

export interface AuthUser {
  email: string;
}

export interface FieldError {
  message: string;
  param?: string;
}

export type AuthOutcome =
  | { kind: "authenticated"; user: AuthUser }
  /** The request worked, but the user is not logged in (for example after a password reset). */
  | { kind: "anonymous" }
  /** The email address is not verified yet; a link was sent at sign-up (D-73). */
  | { kind: "verify_email" }
  | { kind: "invalid"; errors: FieldError[] }
  | { kind: "failed" };

// Development points at the Django dev server; production uses the same
// domain (D-78).
function baseUrl() {
  return `${(process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "")}/api/auth/browser/v1`;
}

function readCsrfToken() {
  const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

interface AllauthBody {
  data?: { user?: AuthUser; flows?: { id: string; is_pending?: boolean }[] };
  meta?: { is_authenticated?: boolean };
  errors?: FieldError[];
}

async function call(path: string, method: string, body?: unknown): Promise<AuthOutcome> {
  try {
    if (method !== "GET" && !readCsrfToken()) {
      // The config endpoint sets the CSRF cookie.
      await fetch(`${baseUrl()}/config`, { credentials: "include" });
    }
    const response = await fetch(`${baseUrl()}${path}`, {
      method,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "X-CSRFToken": readCsrfToken() ?? "",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    // Already logged in (for example in another tab): report the current session.
    if (response.status === 409 && path !== "/auth/session") return call("/auth/session", "GET");
    const json = (await response.json().catch(() => ({}))) as AllauthBody;

    if (json.meta?.is_authenticated && json.data?.user) {
      return { kind: "authenticated", user: { email: json.data.user.email } };
    }
    if (response.status === 400) return { kind: "invalid", errors: json.errors ?? [] };
    if (response.status === 401 || response.status === 410) {
      const pending = json.data?.flows?.some((f) => f.id === "verify_email" && f.is_pending);
      return pending ? { kind: "verify_email" } : { kind: "anonymous" };
    }
    if (response.ok) return { kind: "anonymous" };
    return { kind: "failed" };
  } catch {
    return { kind: "failed" };
  }
}

/** Sign-in providers the backend offers (only those with credentials configured, D-80). */
async function providers(): Promise<string[]> {
  try {
    const response = await fetch(`${baseUrl()}/config`, { credentials: "include" });
    const json = (await response.json()) as {
      data?: { socialaccount?: { providers?: { id: string }[] } };
    };
    return (json.data?.socialaccount?.providers ?? []).map((p) => p.id);
  } catch {
    return [];
  }
}

/**
 * Leave the site for the provider's sign-in page. allauth expects a regular
 * form POST (a full page navigation, not fetch), protected by the CSRF token.
 * The provider sends the user back to `callbackUrl` afterwards.
 */
async function startProviderLogin(provider: string, callbackUrl: string) {
  if (!readCsrfToken()) await fetch(`${baseUrl()}/config`, { credentials: "include" });
  const form = document.createElement("form");
  form.method = "POST";
  form.action = `${baseUrl()}/auth/provider/redirect`;
  const fields = {
    provider,
    callback_url: callbackUrl,
    process: "login",
    csrfmiddlewaretoken: readCsrfToken() ?? "",
  };
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}

export const authApi = {
  providers,
  startProviderLogin,
  session: () => call("/auth/session", "GET"),
  login: (email: string, password: string) => call("/auth/login", "POST", { email, password }),
  signup: (email: string, password: string) => call("/auth/signup", "POST", { email, password }),
  verifyEmail: (key: string) => call("/auth/email/verify", "POST", { key }),
  requestPasswordReset: (email: string) => call("/auth/password/request", "POST", { email }),
  resetPassword: (key: string, password: string) =>
    call("/auth/password/reset", "POST", { key, password }),
  logout: () => call("/auth/session", "DELETE"),
};
