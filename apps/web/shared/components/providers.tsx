"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { Toaster } from "@/shared/components/ui/sonner";
import { getQueryClient } from "@/shared/lib/query-client";

export function Providers({ children }: { children: ReactNode }) {
  const queryClient = getQueryClient();

  return (
    // One theme for developers and clients (Jean-Charles, 2026-12-15): Lait
    // by default, Graphite as the dark mode. The choice (light, dark or
    // system) is kept by next-themes on <html data-theme>. Landing sections
    // set their own data-theme, so the choice never reaches them.
    <ThemeProvider
      attribute="data-theme"
      value={{ light: "lait", dark: "graphite" }}
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
