import Link from "next/link";
import { publicContent } from "@/shared/api/public-content";
import { primaryButton } from "@/shared/ui/styles";

// Home page (public, SSG). The final design comes later (T-48).
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  // One overview page per region, from the database at build time (D-90).
  const overviews = (await publicContent.pages()).filter((page) => page.condition === null);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-8 px-5 py-16">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-semibold">Rehavelis</h1>
        <p className="text-lg leading-relaxed text-[var(--muted)]">
          A visual self-assessment for shoulder pain from the muscles and tendons. It shows what
          your answers may fit and exercises to try. It is not a medical diagnosis.
        </p>
      </div>
      <div>
        <Link href={`/${locale}/assess/`} className={primaryButton}>
          Start an assessment
        </Link>
      </div>
      {overviews.length > 0 && (
        <nav aria-label="Learn" className="flex flex-col gap-2">
          {overviews.map((page) => (
            <Link
              key={page.key}
              href={`/${locale}/learn/${page.key}/`}
              className="underline underline-offset-4"
            >
              Learn about {page.title.toLowerCase()}
            </Link>
          ))}
        </nav>
      )}
    </main>
  );
}
