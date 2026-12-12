"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "../../i18n/navigation";

export function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("shell");

  function switchLocale() {
    router.replace(pathname, { locale: locale === "en" ? "ar" : "en" });
  }

  return (
    <button
      type="button"
      onClick={switchLocale}
      aria-label={`${locale === "en" ? "العربية" : "English"} — ${t("switchLanguage")}`}
      className="h-9 rounded-lg border border-line px-3 text-sm font-medium text-ink hover:bg-canvas focus-visible:outline"
    >
      {locale === "en" ? "العربية" : "English"}
    </button>
  );
}
