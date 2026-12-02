import type { Metadata } from "next";
import { AccountOverview } from "@/features/account/account-overview";

// Account pages are not indexed by search engines (D-41, D-61).
export const metadata: Metadata = {
  title: "Your account | Rehavelis",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: PageProps<"/[locale]/account">) {
  const { locale } = await params;
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-10">
      <AccountOverview locale={locale} />
    </main>
  );
}
