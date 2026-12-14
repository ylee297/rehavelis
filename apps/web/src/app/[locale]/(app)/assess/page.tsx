import type { Metadata } from "next";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { appPageMetadata } from "@/shared/i18n/metadata";
import { AssessmentFlow } from "@/features/assessment/assessment-flow";

export async function generateMetadata({ params }: PageProps<"/[locale]/assess">): Promise<Metadata> {
  const { locale } = await params;
  return appPageMetadata(getDictionary(locale).meta.assess);
}

export default async function AssessPage({ params }: PageProps<"/[locale]/assess">) {
  const { locale } = await params;
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 py-10 sm:px-6 lg:py-12">
      <AssessmentFlow locale={locale} />

      <p className="text-sm text-ink-muted">{getDictionary(locale).common.notDiagnosis}</p>
    </main>
  );
}
