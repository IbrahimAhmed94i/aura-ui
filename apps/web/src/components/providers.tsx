"use client";

import { DirectionProvider } from "@radix-ui/react-direction";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "next-themes";
import type { ComponentProps, ReactNode } from "react";

type IntlMessages = NonNullable<
  ComponentProps<typeof NextIntlClientProvider>["messages"]
>;

interface ProvidersProps {
  children: ReactNode;
  direction: "ltr" | "rtl";
  messages: IntlMessages;
  locale: string;
}

export function Providers({
  children,
  direction,
  messages,
  locale,
}: ProvidersProps) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
      <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem>
        <DirectionProvider dir={direction}>{children}</DirectionProvider>
      </ThemeProvider>
    </NextIntlClientProvider>
  );
}
