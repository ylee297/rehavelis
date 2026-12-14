import type { Metadata } from "next";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { appPageMetadata } from "@/shared/i18n/metadata";
import { ResetPasswordRequest } from "@/features/account/reset-password";

export async function generateMetadata({ params }: PageProps<"/[locale]/account/reset-password">): Promise<Metadata> {
  const { locale } = await params;
  return appPageMetadata(getDictionary(locale).meta.resetPassword);
}

export default async function Page({ params }: PageProps<"/[locale]/account/reset-password">) {
  const { locale } = await params;
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-10">
      <ResetPasswordRequest locale={locale} />
    </main>
  );
}
