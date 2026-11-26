import type { Metadata } from "next";
import { AssessmentFlow } from "@/features/assessment/assessment-flow";

// App pages are not indexed by search engines (D-41, D-61).
export const metadata: Metadata = {
  title: "Shoulder assessment | Rehavelis",
  robots: { index: false, follow: false },
};

export default function AssessPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-5 py-10">
      <AssessmentFlow />

      <p className="text-sm text-[var(--muted)]">
        This is not a medical diagnosis. A professional opinion may still be needed.
      </p>
    </main>
  );
}
