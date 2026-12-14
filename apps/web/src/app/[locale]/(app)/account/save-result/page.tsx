import type { Metadata } from "next";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { appPageMetadata } from "@/shared/i18n/metadata";
import { SavePending } from "@/features/saved-results/save-pending";

export async function generateMetadata({ params }: PageProps<"/[locale]/account/save-result">): Promise<Metadata> {
  const { locale } = await params;
  return appPageMetadata(getDictionary(locale).meta.saveResult);
}

export default async function Page({ params }: PageProps<"/[locale]/account/save-result">) {
  const { locale } = await params;
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-10">
      <SavePending locale={locale} />
    </main>
  );
}
