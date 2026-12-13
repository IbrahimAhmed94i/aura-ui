import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-arabic";
import "@aura/ui/styles.css";
import "../globals.css";

import { hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "../../components/providers";
import { routing } from "../../i18n/routing";
import { environment } from "../../lib/env";

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isArabic = locale === "ar";
  const title = isArabic
    ? "مركز التحكم اللوجستي | Aura Ops"
    : "Logistics Control Tower | Aura Ops";
  const description = isArabic
    ? "لوحة عمليات الخدمات اللوجستية العالمية."
    : "Global logistics operations dashboard.";
  const baseUrl = environment.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    alternates: {
      canonical: `/${locale}`,
      languages: { en: "/en", ar: "/ar" },
    },
    openGraph: {
      type: "website",
      locale: isArabic ? "ar_AR" : "en_US",
      alternateLocale: isArabic ? ["en_US"] : ["ar_AR"],
      url: `${baseUrl}/${locale}`,
      siteName: "Aura Ops",
      title,
      description,
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();
  const direction = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={direction} suppressHydrationWarning>
      <body>
        <Providers
          direction={direction}
          locale={locale}
          messages={messages}
        >
          {children}
        </Providers>
        <footer className="w-full text-center py-6 text-sm text-slate-700 dark:text-slate-300 border-t border-slate-200 dark:border-slate-800 mt-auto">
          {locale === 'ar' ? 'صُنع بـ ❤️ بواسطة إبراهيم أحمد إبراهيم عيسى' : 'Built with ❤️ by Ibrahim Ahmed Ibrahim Eissa'}
        </footer>
      </body>
    </html>
  );
}
