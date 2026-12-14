import type { Metadata } from "next";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { appPageMetadata } from "@/shared/i18n/metadata";
import { Suspense } from "react";
import { ResetPasswordWithKey } from "@/features/account/reset-password";

export async function generateMetadata({ params }: PageProps<"/[locale]/account/reset-password/key">): Promise<Metadata> {
  const { locale } = await params;
  return appPageMetadata(getDictionary(locale).meta.resetPasswordKey);
}

export default async function Page({ params }: PageProps<"/[locale]/account/reset-password/key">) {
  const { locale } = await params;
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-10">
      {/* Reads the query string in the browser (Static Export). */}
      <Suspense>
        <ResetPasswordWithKey locale={locale} />
      </Suspense>
    </main>
  );
}
