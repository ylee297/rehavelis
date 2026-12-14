import type { ReactNode } from "react";
import type { PageSection } from "@/shared/api/public-content";

// Shared frame for public reading pages: one narrow column of text.
export function Article({
  title,
  lead,
  lang,
  children,
}: {
  title: string;
  lead?: string;
  /** Language of the title and lead when it differs from the page (D-98). */
  lang?: string;
  children: ReactNode;
}) {
  return (
    <main id="main" className="mx-auto w-full max-w-[680px] flex-1 px-4 py-12 sm:px-6 lg:py-16">
      <article className="flex flex-col gap-10 text-lg leading-[1.75rem]">
        <header className="flex flex-col gap-4 border-b border-line pb-8">
          <h1 lang={lang} className="text-h1 text-primary sm:text-display">
            {title}
          </h1>
          {lead && (
            <p lang={lang} className="text-ink-muted">
              {lead}
            </p>
          )}
        </header>
        {children}
      </article>
    </main>
  );
}

export function Sections({ sections, lang }: { sections: PageSection[]; lang?: string }) {
  return (
    <>
      {sections.map((section) => (
        <section key={section.heading} lang={lang} className="flex flex-col gap-3">
          <h2 className="text-h2 text-primary">{section.heading}</h2>
          {section.paragraphs.map((paragraph, index) => (
            <p key={index} className="max-w-[70ch]">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </>
  );
}

/** Shown on every educational page (D-41). */
export function NotADiagnosis({ text }: { text: string }) {
  return (
    <aside className="border-l-4 border-primary bg-surface-subtle px-5 py-4 text-base leading-relaxed text-ink">
      {text}
    </aside>
  );
}
