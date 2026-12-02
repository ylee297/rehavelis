import { PublicHeader } from "@/features/public-pages/site-nav";

// Public pages (SSG, indexed): a quiet header with the way into the assessment.
export default async function PublicLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return (
    <>
      <PublicHeader locale={locale} />
      {children}
    </>
  );
}
