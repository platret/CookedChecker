import type { Metadata, Viewport } from "next";
import { Anton, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const anton = Anton({
  weight: "400",
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "How Cooked Am I? — Exam Doom Calculator",
  description:
    "Feed it your days left, pages to study, and current vibes. It spits out a brutal doom percentage and a verdict you didn't ask for.",
  openGraph: {
    title: "How Cooked Am I?",
    description:
      "A thermal doom meter for your exam. Find out exactly how cooked you are.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "How Cooked Am I?",
    description: "A thermal doom meter for your exam. Brace yourself.",
  },
};

export const viewport: Viewport = {
  themeColor: "#07080c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${mono.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
