import type { PublicSource } from "@/shared/api/public-content";

/** The best public link to a source: DOI, then PMC, then its web address. */
export function SourceLink({ source }: { source: PublicSource }) {
  let href: string;
  let label: string;
  if (source.doi) {
    href = `https://doi.org/${source.doi}`;
    label = `doi:${source.doi}`;
  } else if (source.pmcid) {
    href = `https://pmc.ncbi.nlm.nih.gov/articles/${source.pmcid}/`;
    label = source.pmcid;
  } else if (source.url) {
    href = source.url;
    label = new URL(source.url).hostname;
  } else {
    return null;
  }
  return (
    <a href={href} className="break-all text-primary underline underline-offset-4 hover:text-primary-hover" rel="noopener noreferrer">
      {label}
    </a>
  );
}
