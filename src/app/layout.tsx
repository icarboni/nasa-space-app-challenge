import "reflect-metadata";

import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const kronaOne = localFont({
  src: "./fonts/KronaOne.woff2",
  variable: "--font-display",
  weight: "400",
});

export const metadata: Metadata = {
  title: { default: "AstrON, an interactive solar system", template: "%s | AstrON" },
  description:
    "Fly through the solar system in 3D. Visit the planets, dwarf planets and moons, and read the key facts about each one.",
};

export const viewport: Viewport = {
  themeColor: "#07090f",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${kronaOne.variable}`}>
        {children}
      </body>
    </html>
  );
}
