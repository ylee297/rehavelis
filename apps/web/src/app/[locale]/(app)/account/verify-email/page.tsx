import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifyEmail } from "@/features/account/verify-email";

// Account pages are not indexed by search engines (D-41, D-61).
export const metadata: Metadata = {
  title: "Verify your email | Rehavelis",
  robots: { index: false, follow: false },
};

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
