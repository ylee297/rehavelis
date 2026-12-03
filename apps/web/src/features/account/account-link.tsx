"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { accountsEnabled } from "@/shared/config/features";
import { quietLink } from "@/shared/ui/styles";
import { loginHref } from "./return-path";
import { useSession } from "./session";

// The one account entry point in the app header (owner's choice).
export function AccountLink({ locale }: { locale: string }) {
  if (!accountsEnabled) return null;
  return <AccountLinkInner locale={locale} />;
}

function AccountLinkInner({ locale }: { locale: string }) {
  const session = useSession();
  const pathname = usePathname();

  if (session.status === "loading") return <span className="text-sm text-transparent">Log in</span>;

  if (session.status === "authenticated") {
    return (
      <Link href={`/${locale}/account/`} className={quietLink}>
        <span className="sr-only">Your account: </span>
        {session.email}
      </Link>
    );
  }

  // Account pages lead back to the account page; other pages lead back to themselves.
  const returnPath = /\/account(\/|$)/.test(pathname) ? undefined : pathname;
  return (
    <Link href={loginHref(locale, returnPath)} className={quietLink}>
      Log in
    </Link>
  );
}
