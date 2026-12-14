import type { Metadata } from "next";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { appPageMetadata } from "@/shared/i18n/metadata";
import { Suspense } from "react";
import { VerifyEmail } from "@/features/account/verify-email";

export async function generateMetadata({ params }: PageProps<"/[locale]/account/verify-email">): Promise<Metadata> {
  const { locale } = await params;
  return appPageMetadata(getDictionary(locale).meta.verifyEmail);
}

export default async function Page({ params }: PageProps<"/[locale]/account/verify-email">) {
  const { locale } = await params;
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-10">
      {/* Reads the query string in the browser (Static Export). */}
      <Suspense>
        <VerifyEmail locale={locale} />
      </Suspense>
    </main>
  );
}
