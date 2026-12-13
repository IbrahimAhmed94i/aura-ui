"use client";

import { DirectionProvider } from "@radix-ui/react-direction";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "next-themes";
import { useState, type ComponentProps, type ReactNode } from "react";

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
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { refetchOnWindowFocus: false },
          mutations: { retry: false },
        },
      }),
  );

  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
      <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem>
        <QueryClientProvider client={queryClient}>
          <DirectionProvider dir={direction}>{children}</DirectionProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </NextIntlClientProvider>
  );
}
