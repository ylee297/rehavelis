"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localeNames, locales } from "@/shared/i18n/locales";
import { quietLink } from "@/shared/ui/styles";

// Links to the same page in the other languages (D-97). Each language is named
// in its own language. The query string is dropped: app pages read it in the
// browser and restart cleanly; an unfinished assessment can be continued (D-71).
export function LanguageSwitch({ locale, label }: { locale: string; label: string }) {
  const pathname = usePathname();
  const rest = pathname.replace(/^\/[^/]+/, "") || "/";

  return (
    <nav aria-label={label} className="flex items-center gap-4">
      {locales
        .filter((other) => other !== locale)
        .map((other) => (
          <Link
            key={other}
            href={`/${other}${rest}`}
            lang={other}
            hrefLang={other}
            className={quietLink}
          >
            {localeNames[other]}
          </Link>
        ))}
    </nav>
  );
}
