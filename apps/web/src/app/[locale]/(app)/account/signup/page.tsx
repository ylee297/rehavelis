import type { Metadata } from "next";
import { Suspense } from "react";
import { SignupForm } from "@/features/account/signup-form";

// Account pages are not indexed by search engines (D-41, D-61).
export const metadata: Metadata = {
  title: "Create an account | Rehavelis",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: PageProps<"/[locale]/account/signup">) {
  const { locale } = await params;
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-10">
      {/* Reads the query string in the browser (Static Export). */}
      <Suspense>
        <SignupForm locale={locale} />
      </Suspense>
    </main>
  );
}
