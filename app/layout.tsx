import type { Metadata } from "next";
import Link from "next/link";
import { bio, name } from "@/content/site";
import { CommandPalette, CommandPaletteTrigger } from "./command-palette";
import ThemeToggle from "./theme-toggle";
import VirginiaClock from "./virginia-clock";
import Wordmark from "./wordmark";
import "./globals.css";

const siteUrl = new URL("https://trentderosa.github.io/Personal-Portfolio/");
const preview = {
  url: new URL("og-image.png", siteUrl),
  width: 1200,
  height: 630,
  alt: `${name} — Software & AI Engineer · JMU Computer Science`,
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: name, template: `%s | ${name}` },
  description: bio,
  openGraph: {
    title: name,
    description: bio,
    url: siteUrl,
    images: [preview],
  },
  twitter: {
    card: "summary_large_image",
    images: [preview],
  },
};

// Apply a saved override before the first paint. CSS handles the OS default.
const restoreTheme = `try {
  const theme = localStorage.getItem("theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
} catch {}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: restoreTheme }} /></head>
      <body id="top" className="mx-auto max-w-[1240px] px-5 sm:px-10 lg:px-14">
        <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
        <header className="masthead flex items-center border-b border-line">
          <Wordmark name={name} />
          <nav aria-label="Main" className="ml-auto flex gap-3 text-[13px] font-medium max-[22.5rem]:gap-2 max-[22.5rem]:text-xs sm:gap-9 sm:text-[15px]">
            <Link href="/#work">Work</Link>
            <Link href="/#experience">Experience</Link>
            <Link href="/#education">Education</Link>
          </nav>
          <ThemeToggle />
        </header>
        <main id="main">{children}</main>
        <footer className="grid grid-cols-2 items-center gap-y-2 border-t border-line py-8 text-sm text-muted sm:grid-cols-[1fr_auto_1fr]">
          <span>{name}</span>
          <VirginiaClock />
          <span className="inline-flex items-center justify-self-end gap-3">
            <CommandPaletteTrigger />
            <a href="#top" className="-my-3 inline-flex min-h-11 min-w-11 items-center">Back to top ↑</a>
          </span>
        </footer>
        <CommandPalette />
      </body>
    </html>
  );
}
