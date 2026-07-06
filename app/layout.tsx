import type { Metadata } from "next";
import {
  Space_Grotesk,
  Space_Mono,
  Inter,
  Lora,
  JetBrains_Mono,
  Roboto_Slab,
  Caveat,
  Oswald,
} from "next/font/google";
import "./globals.css";

/* --- UI typography: bold display sans for headlines + monospace for labels/stats --- */
const display = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "700"],
});
const uiMono = Space_Mono({
  variable: "--font-ui-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

/*
  The 6 selectable typing-test fonts. These are intentionally distinct
  (sans / serif / mono / slab / handwriting / condensed) and are PLACEHOLDERS —
  swap any of them later by changing the import here and the entry in lib/fonts.ts.
*/
const typeSans = Inter({ variable: "--font-type-sans", subsets: ["latin"] });
const typeSerif = Lora({ variable: "--font-type-serif", subsets: ["latin"] });
const typeMono = JetBrains_Mono({
  variable: "--font-type-mono",
  subsets: ["latin"],
});
const typeSlab = Roboto_Slab({
  variable: "--font-type-slab",
  subsets: ["latin"],
});
const typeHand = Caveat({ variable: "--font-type-hand", subsets: ["latin"] });
const typeCond = Oswald({ variable: "--font-type-cond", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TypeDancing — type to your favorite songs",
  description:
    "A Spotify-connected typing test. Pick a song you've been looping, choose a font, and race the clock.",
};

const fontVars = [
  display.variable,
  uiMono.variable,
  typeSans.variable,
  typeSerif.variable,
  typeMono.variable,
  typeSlab.variable,
  typeHand.variable,
  typeCond.variable,
].join(" ");

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fontVars} h-full antialiased`}>
      {/* suppressHydrationWarning: browser extensions (e.g. Grammarly) inject
          attributes onto <body> before React hydrates; this avoids the false
          positive without affecting our own markup. */}
      <body className="min-h-full" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
