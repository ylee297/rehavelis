import type { ReactNode } from "react";
import type { PageSection } from "@/shared/api/public-content";

// Shared frame for public reading pages: one narrow column of text.
export function Article({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-10">
      <article className="flex flex-col gap-8">
        <header className="flex flex-col gap-3">
          <h1 className="text-3xl font-semibold leading-tight">{title}</h1>
          {lead && <p className="text-lg leading-relaxed text-[var(--muted)]">{lead}</p>}
        </header>
        {children}
      </article>
    </main>
  );
}

export function Sections({ sections }: { sections: PageSection[] }) {
  return (
    <>
      {sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{section.heading}</h2>
          {section.paragraphs.map((paragraph, index) => (
            <p key={index} className="leading-relaxed">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </>
  );
}

/** Shown on every educational page (D-41). */
export function NotADiagnosis() {
  return (
    <aside className="rounded-md border border-[var(--muted)]/40 p-4 text-sm leading-relaxed text-[var(--muted)]">
      This page is general information, not a diagnosis, and does not replace a professional.
      The content is a draft that has not yet been reviewed by a professional.
    </aside>
  );
}
