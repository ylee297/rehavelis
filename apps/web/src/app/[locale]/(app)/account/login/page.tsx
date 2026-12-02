import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/account/login-form";

// Account pages are not indexed by search engines (D-41, D-61).
export const metadata: Metadata = {
  title: "Log in | Rehavelis",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: PageProps<"/[locale]/account/login">) {
  const { locale } = await params;
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-10">
      {/* Reads the query string in the browser (Static Export). */}
      <Suspense>
        <LoginForm locale={locale} />
      </Suspense>
    </main>
  );
}
