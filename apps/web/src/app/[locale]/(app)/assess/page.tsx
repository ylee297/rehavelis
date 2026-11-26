import type { Metadata } from "next";
import { BodyMap } from "@/features/body-map/body-map";

// App pages are not indexed by search engines (D-41, D-61).
export const metadata: Metadata = {
  title: "Where does it hurt? | Rehavelis",
  robots: { index: false, follow: false },
};

export default function AssessPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-5 py-10">
      <header className="flex max-w-xl flex-col gap-2">
        <h1 className="text-[28px] font-semibold leading-tight">Where does it hurt?</h1>
        <p className="text-[var(--muted)]">
          Choose the area where you feel pain. Right now only the shoulder can be assessed.
        </p>
      </header>

      <BodyMap />

      <p className="text-sm text-[var(--muted)]">
        This is not a medical diagnosis. A professional opinion may still be needed.
      </p>
    </main>
  );
}
