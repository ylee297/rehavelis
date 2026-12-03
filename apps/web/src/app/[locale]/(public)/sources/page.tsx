import type { Metadata } from "next";
import { Article } from "@/features/public-pages/prose";
import Link from "next/link";
import { SourceLink } from "@/features/public-pages/source-link";
import { publicContent, type SourceType } from "@/shared/api/public-content";

// Site-wide sources page, built from the recorded sources (D-84, D-90).
export const metadata: Metadata = {
  title: "Sources | Rehavelis",
  description: "The published guidelines and studies the Rehavelis content is based on.",
};

const GROUPS: { type: SourceType; heading: string }[] = [
  { type: "guideline", heading: "Clinical guidelines and care pathways" },
  { type: "systematic_review", heading: "Systematic reviews" },
  { type: "study", heading: "Studies" },
  { type: "reference", heading: "Reference books" },
];

export default async function Page({ params }: PageProps<"/[locale]/sources">) {
  const { locale } = await params;
  const sources = await publicContent.sources();

  return (
    <Article
      title="Sources"
      lead="Rehavelis content is written in our own words from these published sources."
    >
      {GROUPS.map(({ type, heading }) => {
        const group = sources.filter((s) => s.sourceType === type);
        if (group.length === 0) return null;
        return (
          <section key={type} className="flex flex-col gap-4">
            <h2 className="text-h2 text-primary">{heading}</h2>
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
        How each source may be used is listed on the{" "}
        <Link href={`/${locale}/licenses/`} className="text-primary underline underline-offset-4 hover:text-primary-hover">
          licenses page
        </Link>
        .
      </p>
    </Article>
  );
}
