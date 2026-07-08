import type { Metadata } from "next";
import { Schibsted_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Distinctive type: a modern Nordic grotesque for UI/numerals + a mono for
// labels, addresses and the engineered "coordinate" details. Deliberately not
// Inter — the whole point is to not read as a generic AI-fintech template.
const grotesk = Schibsted_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Stableyard · Interactive Demos",
  description: "Self-contained sales-call demos for Stableyard — UI only.",
  icons: {
    icon: [
      { url: "/logoblack.png", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/logo192.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${grotesk.variable} ${mono.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
