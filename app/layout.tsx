import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cross Game Market Intelligence",
  description: "Canlı App Store ve Google Play oyun sıralamaları.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="antialiased">{children}</body>
    </html>
  );
}
