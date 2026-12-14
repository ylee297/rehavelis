import type { Metadata } from "next";
import { Article } from "@/features/public-pages/prose";
import Link from "next/link";
import { SourceLink } from "@/features/public-pages/source-link";
import { publicContent, type SourceType } from "@/shared/api/public-content";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { formatNodes } from "@/shared/i18n/format";
import { pageTitle } from "@/shared/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/sources">): Promise<Metadata> {
  const { locale } = await params;
  const meta = getDictionary(locale).meta.sources;
  return { title: pageTitle(meta.title), description: meta.description };
}

// Site-wide sources page, built from the recorded sources (D-84, D-90).
const GROUPS: SourceType[] = ["guideline", "systematic_review", "study", "reference"];

export default async function Page({ params }: PageProps<"/[locale]/sources">) {
  const { locale } = await params;
  const t = getDictionary(locale).sources;
  const sources = await publicContent.sources();

  return (
    <Article
      title={t.title}
      lead={t.lead}
    >
      {GROUPS.map((type) => {
        const group = sources.filter((s) => s.sourceType === type);
        if (group.length === 0) return null;
        return (
          <section key={type} className="flex flex-col gap-4">
            <h2 className="text-h2 text-primary">{t.groups[type]}</h2>
            <ul className="flex flex-col gap-4">
              {group.map((source) => (
                <li key={source.key} className="leading-relaxed">
                  {source.citation}
                  {source.edition && ` ${source.edition}.`} <SourceLink source={source} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <p className="text-sm text-ink-muted">
        {formatNodes(t.licensesNote, {
          link: (
            <Link href={`/${locale}/licenses/`} className="text-primary underline underline-offset-4 hover:text-primary-hover">
              {t.licensesLink}
            </Link>
          ),
        })}
      </p>
    </Article>
  );
}
