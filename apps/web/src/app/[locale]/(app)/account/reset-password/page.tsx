import type { Metadata } from "next";
import { ResetPasswordRequest } from "@/features/account/reset-password";

// Account pages are not indexed by search engines (D-41, D-61).
export const metadata: Metadata = {
  title: "Reset your password | Rehavelis",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: PageProps<"/[locale]/account/reset-password">) {
  const { locale } = await params;
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-10">
      <ResetPasswordRequest locale={locale} />
    </main>
  );
}
