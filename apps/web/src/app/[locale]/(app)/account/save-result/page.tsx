import type { Metadata } from "next";
import { SavePending } from "@/features/saved-results/save-pending";

// Account pages are not indexed by search engines (D-41, D-61).
export const metadata: Metadata = {
  title: "Save your result | Rehavelis",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: PageProps<"/[locale]/account/save-result">) {
  const { locale } = await params;
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-10">
      <SavePending locale={locale} />
    </main>
  );
}
