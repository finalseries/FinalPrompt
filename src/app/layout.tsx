import type { Metadata } from "next";
import type { ReactNode } from "react";
import { text } from "@/lib/site";
import { latin, letters } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "FinalPrompt", template: "%s · FinalPrompt" },
  description: text.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-Hant" className={`${latin.variable} ${letters.variable}`}>
      <body>{children}</body>
    </html>
  );
}
