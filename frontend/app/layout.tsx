import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SPORT STORE — Move Beyond Limits",
  description: "Discover sports footwear, training equipment and essentials for every discipline. Built for movement, wherever you are.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
