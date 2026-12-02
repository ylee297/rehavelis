import type { Metadata } from "next";
import { Article } from "@/features/public-pages/prose";
import {
  publicContent,
  type PublicSource,
  type SourceType,
} from "@/shared/api/public-content";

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

function link(source: PublicSource): { href: string; label: string } | null {
  if (source.doi) return { href: `https://doi.org/${source.doi}`, label: `doi:${source.doi}` };
  if (source.pmcid) {
    return { href: `https://pmc.ncbi.nlm.nih.gov/articles/${source.pmcid}/`, label: source.pmcid };
  }
  if (source.url) return { href: source.url, label: new URL(source.url).hostname };
  return null;
}

export default async function Page() {
  const sources = await publicContent.sources();

  return (
    <Article
      title="Sources"
      lead="Rehavelis content is written in our own words from these published sources. Where a source allows reuse with attribution, its license is named."
    >
      {GROUPS.map(({ type, heading }) => {
        const group = sources.filter((s) => s.sourceType === type);
        if (group.length === 0) return null;
        return (
          <section key={type} className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold">{heading}</h2>
            <ul className="flex flex-col gap-4">
              {group.map((source) => {
                const target = link(source);
                return (
                  <li key={source.key} className="leading-relaxed">
                    {source.citation}
                    {source.edition && ` ${source.edition}.`}
                    {target && (
                      <>
                        {" "}
                        <a
                          href={target.href}
                          className="break-all underline underline-offset-4"
                          rel="noopener noreferrer"
                        >
                          {target.label}
                        </a>
                      </>
                    )}
                    {source.licenseNote && (
                      <span className="block text-sm text-[var(--muted)]">
                        {source.licenseNote}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </Article>
  );
}
