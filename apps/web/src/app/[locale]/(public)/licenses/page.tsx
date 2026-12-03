import type { Metadata } from "next";
import { Article } from "@/features/public-pages/prose";
import { SourceLink } from "@/features/public-pages/source-link";
import { publicContent, type PublicSource } from "@/shared/api/public-content";

// How each source may be used, built from the recorded sources (D-82, D-84).
export const metadata: Metadata = {
  title: "Licenses | Rehavelis",
  description: "How Rehavelis uses the published sources its content is based on.",
};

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

export default async function Page() {
  const sources = await publicContent.sources();
  const reused = sources.filter((s) => s.reuse === "attribution");
  const factsOnly = sources.filter((s) => s.reuse === "facts_only");

  return (
    <Article
      title="Licenses"
      lead="How Rehavelis uses the published sources behind its content."
    >
      {reused.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-h2 text-primary">Adapted under an open license</h2>
          <p className="leading-relaxed">
            Parts of the content, such as exercise descriptions, are adapted from these
            open-access sources under the license named. The text was shortened and reworded.
            The authors do not endorse Rehavelis.
          </p>
          <SourceList sources={reused} showDeed />
        </section>
      )}
      {factsOnly.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-h2 text-primary">Used for facts only</h2>
          <p className="leading-relaxed">
            From these sources, Rehavelis uses facts only, written in its own words. No text,
            tables, figures, or images are copied. Copyright stays with the authors and
            publishers.
          </p>
          <SourceList sources={factsOnly} showDeed={false} />
        </section>
      )}
      <section className="flex flex-col gap-3">
        <h2 className="text-h2 text-primary">Drawings and videos</h2>
        <p className="leading-relaxed">
          All drawings and videos of movement tests and exercises are made by Rehavelis.
        </p>
      </section>
    </Article>
  );
}
