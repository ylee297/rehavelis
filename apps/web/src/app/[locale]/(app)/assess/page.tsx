import type { Metadata } from "next";

// App pages are not indexed by search engines (D-41, D-61).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Placeholder for the assessment entry (body map). Built in step 4.
export default function AssessPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-2xl font-semibold">Body map (placeholder)</h1>
      <p className="opacity-80">The interactive front and back body map comes next.</p>
    </main>
  );
}
