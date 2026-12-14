// Public content read at build time only (D-41, D-90). Server code: the Static
// Export calls these during `next build`, and browsers never do.
//
// Set CONTENT_API_URL to the API the build reads from. In development it falls
// back to NEXT_PUBLIC_API_BASE_URL. A build without an API fails on purpose,
// so the site is never published with missing pages. The non-public staging
// site sits behind a password (D-95); CONTENT_API_AUTHORIZATION carries it for
// the build, from a CI secret, and never reaches the browser.

export interface RegionRef {
  key: string;
  name: string;
}

export interface PageSummary {
  key: string;
  /** "en" when the page has no complete translation in the requested language (D-98). */
  language: "en" | "ko";
  region: RegionRef;
  /** Condition key, or null for the region's overview page. */
  condition: string | null;
  title: string;
  summary: string;
  version: string;
}

export interface PageSection {
  heading: string;
  paragraphs: string[];
}

export interface PublicPage extends PageSummary {
  sections: PageSection[];
}

export type SourceType = "guideline" | "systematic_review" | "study" | "reference";

export interface PublicSource {
  key: string;
  citation: string;
  sourceType: SourceType;
  year: number;
  edition: string | null;
  doi: string | null;
  pmid: string | null;
  pmcid: string | null;
  isbn: string | null;
  url: string | null;
  /** "attribution": parts reused under the license; "facts_only": our own words. */
  reuse: "attribution" | "facts_only";
  licenseNote: string | null;
}

function apiUrl(path: string): string {
  const base = process.env.CONTENT_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) {
    throw new Error("Set CONTENT_API_URL so the build can read the public content (D-90).");
  }
  return `${base.replace(/\/$/, "")}/api/v1/public${path}`;
}

async function get<T>(path: string, locale = "en"): Promise<T> {
  const url = apiUrl(path);
  // Default caching: fetched once per build and never kept between builds, so a
  // rebuild always shows the current content (no `force-cache`). The language
  // header is part of the request, so each locale gets its own response (D-98).
  const headers: Record<string, string> = { "Accept-Language": locale };
  const authorization = process.env.CONTENT_API_AUTHORIZATION;
  if (authorization) headers.authorization = authorization;
  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`Public content request failed: ${response.status} ${url}`);
  }
  return (await response.json()) as T;
}

export const publicContent = {
  pages: (locale: string) => get<PageSummary[]>("/pages", locale),
  page: (key: string, locale: string) =>
    get<PublicPage>(`/pages/${encodeURIComponent(key)}`, locale),
  sources: () => get<PublicSource[]>("/sources"),
};
