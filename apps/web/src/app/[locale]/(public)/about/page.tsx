import type { Metadata } from "next";
import { Article, Sections } from "@/features/public-pages/prose";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { pageTitle } from "@/shared/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  const meta = getDictionary(locale).meta.about;
  return { title: pageTitle(meta.title), description: meta.description };
}

// Product information, not clinical content, so it lives in the web app (D-90).
export default async function Page({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  const t = getDictionary(locale).about;
  return (
    <Article title={t.title} lead={t.lead}>
      <Sections sections={t.sections} />
    </Article>
  );
}
