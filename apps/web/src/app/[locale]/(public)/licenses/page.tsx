import type { Metadata } from "next";
import { Article } from "@/features/public-pages/prose";
import { SourceLink } from "@/features/public-pages/source-link";
import { publicContent, type PublicSource } from "@/shared/api/public-content";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { pageTitle } from "@/shared/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/licenses">): Promise<Metadata> {
  const { locale } = await params;
  const meta = getDictionary(locale).meta.licenses;
  return { title: pageTitle(meta.title), description: meta.description };
}

// How each source may be used, built from the recorded sources (D-82, D-84).

// Creative Commons deeds for the license notes the sources state.
const CC_DEEDS: Record<string, string> = {
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
};

function SourceList({ sources, showDeed }: { sources: PublicSource[]; showDeed: boolean }) {
  return (
    <ul className="flex flex-col gap-4">
      {sources.map((source) => {
        const deed = showDeed && source.licenseNote ? CC_DEEDS[source.licenseNote] : undefined;
        return (
          <li key={source.key} className="leading-relaxed">
            {source.citation} <SourceLink source={source} />
            {source.licenseNote && (
              <span className="block text-sm text-ink-muted">
                {deed ? (
                  <a href={deed} className="text-primary underline underline-offset-4 hover:text-primary-hover" rel="noopener noreferrer">
                    {source.licenseNote}
                  </a>
                ) : (
                  source.licenseNote
                )}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default async function Page({ params }: PageProps<"/[locale]/licenses">) {
  const { locale } = await params;
  const t = getDictionary(locale).licenses;
  const sources = await publicContent.sources();
  const reused = sources.filter((s) => s.reuse === "attribution");
  const factsOnly = sources.filter((s) => s.reuse === "facts_only");

  return (
    <Article
      title={t.title}
      lead={t.lead}
    >
      {reused.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-h2 text-primary">{t.adaptedTitle}</h2>
          <p className="leading-relaxed">{t.adaptedText}</p>
          <SourceList sources={reused} showDeed />
        </section>
      )}
      {factsOnly.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-h2 text-primary">{t.factsTitle}</h2>
          <p className="leading-relaxed">{t.factsText}</p>
          <SourceList sources={factsOnly} showDeed={false} />
        </section>
      )}
      <section className="flex flex-col gap-3">
        <h2 className="text-h2 text-primary">{t.mediaTitle}</h2>
        <p className="leading-relaxed">{t.mediaText}</p>
      </section>
    </Article>
  );
}
