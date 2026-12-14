import type { Metadata } from "next";
import Link from "next/link";
import { Article, NotADiagnosis, Sections } from "@/features/public-pages/prose";
import { publicContent } from "@/shared/api/public-content";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { format } from "@/shared/i18n/format";
import { pageTitle } from "@/shared/i18n/metadata";
import { quietLink } from "@/shared/ui/styles";

// Educational pages from the database, built once per published page (D-41, D-90).
// Only the pages known at build time exist; anything else is a 404.
export const dynamicParams = false;

// Page keys are the same in every language; English lists them all.
export async function generateStaticParams() {
  const pages = await publicContent.pages("en");
  return pages.map((page) => ({ page: page.key }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/learn/[page]">): Promise<Metadata> {
  const { locale, page: key } = await params;
  const page = await publicContent.page(key, locale);
  return { title: pageTitle(page.title), description: page.summary };
}

export default async function Page({ params }: PageProps<"/[locale]/learn/[page]">) {
  const { locale, page: key } = await params;
  const t = getDictionary(locale).learn;
  const [page, all] = await Promise.all([
    publicContent.page(key, locale),
    publicContent.pages(locale),
  ]);
  // The backend shows a page in English until it is fully translated (D-98).
  const contentLang = page.language !== locale ? page.language : undefined;
  const sameRegion = all.filter((p) => p.region.key === page.region.key && p.key !== page.key);
  const overview = sameRegion.find((p) => p.condition === null);
  const conditions = sameRegion.filter((p) => p.condition !== null);

  return (
    <Article title={page.title} lead={page.summary} lang={contentLang}>
      {contentLang && (
        <p className="border-l-4 border-line bg-surface-subtle px-5 py-4 text-base">
          {t.englishOnly}
        </p>
      )}
      <Sections sections={page.sections} lang={contentLang} />
      <NotADiagnosis text={t.notADiagnosis} />

      {page.condition === null && conditions.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-h2 text-primary">{t.readMore}</h2>
          <ul className="flex flex-col gap-3">
            {conditions.map((p) => (
              <li key={p.key}>
                <Link
                  href={`/${locale}/learn/${p.key}/`}
                  lang={p.language !== locale ? p.language : undefined}
                  className="text-primary underline underline-offset-4 hover:text-primary-hover"
                >
                  {p.title}
                </Link>
                <p lang={p.language !== locale ? p.language : undefined} className="text-sm text-ink-muted">
                  {p.summary}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Information pages do not link into the assessment (D-41). */}
      {overview && (
        <div>
          <Link href={`/${locale}/learn/${overview.key}/`} className={quietLink}>
            {format(t.backTo, { title: overview.title.toLowerCase() })}
          </Link>
        </div>
      )}
    </Article>
  );
}
