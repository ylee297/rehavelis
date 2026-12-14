import Link from "next/link";
import { ANATOMY_CANVAS } from "@/features/body-map/anatomy/male-shapes";
import { AnatomyArtwork } from "@/features/body-map/figure";
import { allMapShapes } from "@/features/regions";
import { publicContent } from "@/shared/api/public-content";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { focusRing, primaryButton } from "@/shared/ui/styles";

// Home page (public, SSG, D-41). Layout and rules: docs/design-system.md § 10.
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const t = getDictionary(locale);
  // The three steps match the real flow: location, safety and movements, result (D-23, D-24, D-92).
  const steps = t.home.steps;
  // One overview page per region, from the database at build time (D-90).
  const overviews = (await publicContent.pages(locale)).filter((page) => page.condition === null);

  return (
    <main id="main" className="flex w-full flex-1 flex-col">
      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-20">
        <div className="flex flex-col gap-6">
          <h1 className="text-h1 font-semibold text-primary sm:text-display">
            {t.home.title}
          </h1>
          <p className="max-w-[52ch] text-lg leading-relaxed text-ink-muted">
            {t.home.lead}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Link href={`/${locale}/assess/`} className={`${primaryButton} self-start`}>
              {t.common.startAssessment}
            </Link>
            <p className="text-sm text-ink-muted">{t.home.freeNote}</p>
          </div>
        </div>

        {/* The figure on its stage, as in the assessment (D-64, D-65). Decorative here. */}
        <div aria-hidden="true" className="rounded-xl bg-stage px-3 pb-4 pt-3 sm:px-5">
          <svg viewBox={`0 20 ${ANATOMY_CANVAS} ${ANATOMY_CANVAS - 40}`} className="w-full">
            <AnatomyArtwork views={["front", "back"]} only={new Set(allMapShapes())} />
          </svg>
          <div className="grid grid-cols-2 text-center text-sm text-on-stage">
            <span>{t.common.front}</span>
            <span>{t.common.back}</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-title" className="border-y border-line bg-surface-subtle">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 lg:py-16">
          <h2 id="how-title" className="text-h2 font-semibold text-primary">
            {t.home.howItWorks}
          </h2>
          <ol className="grid gap-8 sm:grid-cols-3 sm:gap-6">
            {steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 items-center justify-center rounded-full border-[1.5px] border-primary font-bold text-primary tabular-nums"
                >
                  {i + 1}
                </span>
                <h3 className="text-h3 font-semibold">{step.title}</h3>
                <p className="max-w-[40ch] text-ink-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[3fr_2fr] lg:gap-16 lg:py-16">
        {overviews.length > 0 && (
          <section aria-labelledby="learn-title" className="flex flex-col gap-4">
            <h2 id="learn-title" className="text-h2 font-semibold text-primary">
              {t.home.learnTitle}
            </h2>
            <ul className="flex flex-col divide-y divide-line border-y border-line">
              {overviews.map((page) => (
                <li key={page.key}>
                  <Link
                    href={`/${locale}/learn/${page.key}/`}
                    lang={page.language !== locale ? page.language : undefined}
                    className={`group flex flex-col gap-1 rounded-sm py-5 ${focusRing}`}
                  >
                    <span className="text-h3 font-semibold text-primary underline-offset-4 group-hover:underline">
                      {page.title}
                    </span>
                    <span className="max-w-[60ch] text-ink-muted">{page.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section
          aria-labelledby="diagnosis-title"
          className="flex flex-col gap-3 self-start border-l-4 border-primary pl-5"
        >
          <h2 id="diagnosis-title" className="text-h3 font-semibold text-primary">
            {t.home.diagnosisTitle}
          </h2>
          <p className="text-ink-muted">
            {t.home.diagnosisText}
          </p>
          <Link
            href={`/${locale}/disclaimer/`}
            className={`self-start text-primary underline underline-offset-4 ${focusRing}`}
          >
            {t.home.diagnosisLink}
          </Link>
        </section>
      </div>
    </main>
  );
}
