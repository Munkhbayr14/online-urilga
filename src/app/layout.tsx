import type { Metadata, Viewport } from "next";
import { Comfortaa, Cormorant_Garamond, Lora, Manrope, Montserrat, Nunito, Onest, Playfair, Unbounded } from "next/font/google";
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

// Typefaces only some templates use (TemplateTheme.typefaces): not preloaded,
// the browser fetches them when such an invitation is on screen.
// (next/font needs literal options, hence the repetition.)
const playfair = Playfair({ variable: "--font-playfair", style: ["normal", "italic"], subsets: ["latin", "cyrillic", "cyrillic-ext"], display: "swap", preload: false });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin", "cyrillic", "cyrillic-ext"], display: "swap", preload: false });
const comfortaa = Comfortaa({ variable: "--font-comfortaa", subsets: ["latin", "cyrillic", "cyrillic-ext"], display: "swap", preload: false });
const nunito = Nunito({ variable: "--font-nunito", style: ["normal", "italic"], subsets: ["latin", "cyrillic", "cyrillic-ext"], display: "swap", preload: false });
const lora = Lora({ variable: "--font-lora", style: ["normal", "italic"], subsets: ["latin", "cyrillic", "cyrillic-ext"], display: "swap", preload: false });
const onest = Onest({ variable: "--font-onest", subsets: ["latin", "cyrillic", "cyrillic-ext"], display: "swap", preload: false });
const extraFontVars = [playfair, montserrat, comfortaa, nunito, lora, onest].map((f) => f.variable).join(" ");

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
    <html lang="mn" className={`${sans.variable} ${serif.variable} ${display.variable} ${extraFontVars} antialiased`}>
      <body className="min-h-svh font-sans">{children}</body>
    </html>
  );
}
