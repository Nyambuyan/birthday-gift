import type { Metadata } from "next";
import { Great_Vibes, Nunito } from "next/font/google";
import "./globals.css";

const sans = Nunito({
  variable: "--font-body",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
});

const script = Great_Vibes({
  variable: "--font-hand",
  weight: "400",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
});

export const metadata: Metadata = {
  title: "A little surprise for you 💌",
  description: "Someone made something special for your birthday.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${sans.variable} ${script.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
