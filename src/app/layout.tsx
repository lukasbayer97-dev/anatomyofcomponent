import type { Metadata, Viewport } from "next";
import { DM_Mono, Host_Grotesk, Pliant } from "next/font/google";
import { content } from "@/content";
import { THEME_STORAGE_KEY } from "@/lib/safe-storage";
import "./globals.css";

const sans = Host_Grotesk({
  variable: "--font-host-grotesk",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});
/** The wide, heavy display face. Its width axis is set to 115% in CSS (token font-width-display). */
const display = Pliant({
  variable: "--font-pliant",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
});
const mono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: content.ui.siteTitle,
  description: content.ui.siteDescription,
  authors: [{ name: content.ui.author }],
};

export const viewport: Viewport = { colorScheme: "light dark" };

// Sets the theme before first paint, and turns the entry animation off for chapter links and reduced
// motion. Sets the theme before first paint: saved choice first, then the OS preference. Wrapped in try/catch
// because storage can be unavailable.
const themeScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}try{if((location.hash&&location.hash!=="#top")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.entry="off"}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-brand="cobalt"
      className={`${sans.variable} ${display.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <noscript>
          <style>{".entry-splash{display:none}"}</style>
        </noscript>
      </head>
      <body className="min-h-dvh text-body text-text-default">{children}</body>
    </html>
  );
}
