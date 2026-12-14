import type { Metadata } from "next";

/** Title for any page: "<title> | Rehavelis". */
export function pageTitle(title: string) {
  return `${title} | Rehavelis`;
}

/** App and account pages are not indexed by search engines (D-41, D-61). */
export function appPageMetadata(title: string): Metadata {
  return { title: pageTitle(title), robots: { index: false, follow: false } };
}
