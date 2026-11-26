import type { Metadata } from "next";
import { defaultLocale } from "@/shared/i18n/locales";

// Static Export cannot use server redirects, so "/" sends the browser to the
// default locale with a meta refresh. A hosting-level redirect may replace this
// later (T-09, T-15).
const target = `/${defaultLocale}/`;

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function RootRedirectPage() {
  return (
    <main>
      <meta httpEquiv="refresh" content={`0; url=${target}`} />
      <a href={target}>Continue to Rehavelis</a>
    </main>
  );
}
