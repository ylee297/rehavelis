import Link from "next/link";
import { quietLink } from "@/shared/ui/styles";

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

// Header for public pages. Only the home page leads into the assessment (D-41).
export function PublicHeader({ locale }: { locale: string }) {
  return (
    <header className="mx-auto flex w-full max-w-3xl items-center gap-4 px-5 pt-5">
      <Link href={`/${locale}/`} className={`font-semibold ${focus}`}>
        Rehavelis
      </Link>
    </header>
  );
}

// Footer on every page: the information pages and the sources (D-41, D-84).
export function SiteFooter({ locale }: { locale: string }) {
  return (
    <footer className="mx-auto w-full max-w-3xl px-5 pb-8 pt-12">
      <nav aria-label="Site information" className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href={`/${locale}/about/`} className={quietLink}>
          About
        </Link>
        <Link href={`/${locale}/disclaimer/`} className={quietLink}>
          Not a diagnosis
        </Link>
        <Link href={`/${locale}/sources/`} className={quietLink}>
          Sources
        </Link>
        <Link href={`/${locale}/licenses/`} className={quietLink}>
          Licenses
        </Link>
      </nav>
    </footer>
  );
}
