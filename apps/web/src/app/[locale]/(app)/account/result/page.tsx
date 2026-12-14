import type { Metadata } from "next";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { appPageMetadata } from "@/shared/i18n/metadata";
import { Suspense } from "react";
import { SavedResultView } from "@/features/saved-results/saved-result-view";

export async function generateMetadata({ params }: PageProps<"/[locale]/account/result">): Promise<Metadata> {
  const { locale } = await params;
  return appPageMetadata(getDictionary(locale).meta.result);
}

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
