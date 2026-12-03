import type { Metadata } from "next";
import Link from "next/link";
import { Article, NotADiagnosis, Sections } from "@/features/public-pages/prose";
import { publicContent } from "@/shared/api/public-content";
import { quietLink } from "@/shared/ui/styles";

// Educational pages from the database, built once per published page (D-41, D-90).
// Only the pages known at build time exist; anything else is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  const pages = await publicContent.pages();
  return pages.map((page) => ({ page: page.key }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/learn/[page]">): Promise<Metadata> {
  const { page: key } = await params;
  const page = await publicContent.page(key);
  return { title: `${page.title} | Rehavelis`, description: page.summary };
}

export default async function Page({ params }: PageProps<"/[locale]/learn/[page]">) {
  const { locale, page: key } = await params;
  const [page, all] = await Promise.all([publicContent.page(key), publicContent.pages()]);
  const sameRegion = all.filter((p) => p.region.key === page.region.key && p.key !== page.key);
  const overview = sameRegion.find((p) => p.condition === null);
  const conditions = sameRegion.filter((p) => p.condition !== null);

  return (
    <Article title={page.title} lead={page.summary}>
      <Sections sections={page.sections} />
      <NotADiagnosis />

      {page.condition === null && conditions.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-h2 text-primary">Read more</h2>
          <ul className="flex flex-col gap-3">
            {conditions.map((p) => (
              <li key={p.key}>
                <Link href={`/${locale}/learn/${p.key}/`} className="text-primary underline underline-offset-4 hover:text-primary-hover">
                  {p.title}
                </Link>
                <p className="text-sm text-ink-muted">{p.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Information pages do not link into the assessment (D-41). */}
      {overview && (
        <div>
          <Link href={`/${locale}/learn/${overview.key}/`} className={quietLink}>
            Back to {overview.title.toLowerCase()}
          </Link>
        </div>
      )}
    </Article>
  );
}
