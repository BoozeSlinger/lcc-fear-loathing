import type { Metadata, Viewport } from "next";
import { Alfa_Slab_One, Space_Grotesk, Rock_Salt } from "next/font/google";
import { SITE } from "@/content/site";
import "./globals.css";

const alfa = Alfa_Slab_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-alfa",
  display: "swap",
});

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

const rock = Rock_Salt({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-rock",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Last Call Collective | A creative agency for bars with taste",
  description: SITE.description,
  metadataBase: new URL(SITE.url),
  openGraph: {
    title: "Last Call Collective",
    description: "One long drive from the desert to the Lizard Lounge. Websites, art, and strange machines for independent bars.",
    type: "website",
    images: [{ url: "/scenes/hero/logo.webp", width: 1600, height: 1200 }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0d12",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${alfa.variable} ${grotesk.variable} ${rock.variable}`}>
      <body className="bg-ink text-cream antialiased">{children}</body>
    </html>
  );
}
