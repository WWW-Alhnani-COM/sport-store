import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SPORT STORE | Move beyond limits",
  description: "A global destination for sports equipment, apparel and accessories.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
