import type { Metadata, Viewport } from "next";
import { DM_Mono, Erica_One, Host_Grotesk } from "next/font/google";
import { content } from "@/content";
import { DEFAULT_MODE, getToken, modeKey } from "@/tokens";
import { THEME_STORAGE_KEY } from "@/lib/safe-storage";
import "./globals.css";
import { INTRO_SEEN_KEY } from "@/components/splash/intro-events";

const sans = Host_Grotesk({
  variable: "--font-host-grotesk",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});
/** The expressive display face (Lukas, Dec 2026): fat, with cut-out counters. One weight only. */
const display = Erica_One({
  variable: "--font-erica-one",
  subsets: ["latin", "latin-ext"],
  weight: "400",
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

// The browser's own bars (Safari's top and bottom, Android's status bar) start in the home page's black;
// SectionBackdrop then keeps them in the colour of the section in view.
export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: String(getToken("color-stage-bg").values[modeKey(DEFAULT_MODE.theme, DEFAULT_MODE.brand)]),
};

// Sets the theme before first paint: saved choice first, then the OS preference. Wrapped in try/catch
// because storage can be unavailable.
// Before first paint: the theme, and whether the entry intro is left out (seen this visit, or a deep link).
const themeScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}try{if(location.hash||sessionStorage.getItem(${JSON.stringify(
  INTRO_SEEN_KEY,
)})==="1")document.documentElement.dataset.intro="skip"}catch(e){}})()`;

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
      </head>
      <body className="min-h-dvh text-body text-text-default">{children}</body>
    </html>
  );
}
