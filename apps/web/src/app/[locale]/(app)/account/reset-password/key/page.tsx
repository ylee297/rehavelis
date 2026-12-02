import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordWithKey } from "@/features/account/reset-password";

// Account pages are not indexed by search engines (D-41, D-61).
export const metadata: Metadata = {
  title: "Choose a new password | Rehavelis",
  robots: { index: false, follow: false },
};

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
