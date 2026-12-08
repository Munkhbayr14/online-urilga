import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope, Unbounded } from "next/font/google";
import "./globals.css";

// Mongolian letters Ө/Ү live in the "cyrillic-ext" subset.
const sans = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  display: "swap",
});

const serif = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  style: ["normal", "italic"],
  display: "swap",
});

const display = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Онлайн Урилга — Цахим урилгын загварууд",
  description:
    "Хурим, шинэ жил, төрсөн өдөр, үсний найрын цахим урилгын загваруудыг шууд туршиж, өөрийн урилгаа бүтээгээрэй.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0a0a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${sans.variable} ${serif.variable} ${display.variable} antialiased`}>
      <body className="min-h-svh font-sans">{children}</body>
    </html>
  );
}
