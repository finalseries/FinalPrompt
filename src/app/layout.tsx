import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { LibraryProvider } from "@/components/library/library-provider";
import { Shell } from "@/components/library/shell";
import { getPrompts } from "@/lib/prompts";
import { text } from "@/lib/site";
import { latin } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `FinalPrompt：${text.tagline}`, template: "%s · FinalPrompt" },
  description: text.description,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfc" },
    { media: "(prefers-color-scheme: dark)", color: "#07080a" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-Hant" className={latin.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" disableTransitionOnChange>
          <LibraryProvider prompts={getPrompts()}>
            <Shell>{children}</Shell>
          </LibraryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
