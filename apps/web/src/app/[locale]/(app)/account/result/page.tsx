import type { Metadata } from "next";
import { Suspense } from "react";
import { SavedResultView } from "@/features/saved-results/saved-result-view";

// Account pages are not indexed by search engines (D-41, D-61).
export const metadata: Metadata = {
  title: "Saved result | Rehavelis",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: PageProps<"/[locale]/account/result">) {
  const { locale } = await params;
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-10">
      {/* Reads ?id= in the browser (Static Export). */}
      <Suspense>
        <SavedResultView locale={locale} />
      </Suspense>
    </main>
  );
}
