import type { Metadata } from "next";
import { AssessmentFlow } from "@/features/assessment/assessment-flow";

// App pages are not indexed by search engines (D-41, D-61).
export const metadata: Metadata = {
  title: "Assessment | Rehavelis",
  robots: { index: false, follow: false },
};

export default async function AssessPage({ params }: PageProps<"/[locale]/assess">) {
  const { locale } = await params;
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 py-10 sm:px-6 lg:py-12">
      <AssessmentFlow locale={locale} />

      <p className="text-sm text-ink-muted">
        This is not a medical diagnosis. A professional opinion may still be needed.
      </p>
    </main>
  );
}
