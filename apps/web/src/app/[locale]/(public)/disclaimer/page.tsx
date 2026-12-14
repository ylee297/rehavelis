import type { Metadata } from "next";
import { Article, Sections } from "@/features/public-pages/prose";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { pageTitle } from "@/shared/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/disclaimer">): Promise<Metadata> {
  const { locale } = await params;
  const meta = getDictionary(locale).meta.disclaimer;
  return { title: pageTitle(meta.title), description: meta.description };
}

// Required notice (D-41). Product information, not clinical content.
export default async function Page({ params }: PageProps<"/[locale]/disclaimer">) {
  const { locale } = await params;
  const t = getDictionary(locale).disclaimer;
  return (
    <Article title={t.title} lead={t.lead}>
      <Sections sections={t.sections} />
    </Article>
  );
}
