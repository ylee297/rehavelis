import Link from "next/link";

// Placeholder home page (public, SSG). Real content comes later (D-41).
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl font-semibold">Rehavelis</h1>
      <p className="max-w-md text-center opacity-80">
        Placeholder home page. This is not a medical diagnosis.
      </p>
      <Link
        href={`/${locale}/assess/`}
        className="rounded-md border px-4 py-2 hover:opacity-80"
      >
        Go to the body map (placeholder)
      </Link>
    </main>
  );
}
