import type { Metadata } from "next";
import { LanguageProvider } from "../components/language-provider";
import "./globals.css";
import { StorefrontFooter } from "../components/storefront-footer";

export const metadata: Metadata = {
  title: "SPORT STORE — Move Beyond Limits",
  description: "Discover sports footwear, training equipment and essentials for every discipline. Built for movement, wherever you are.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body>
        <LanguageProvider>{children}<StorefrontFooter /></LanguageProvider>
      </body>
    </html>
  );
}
