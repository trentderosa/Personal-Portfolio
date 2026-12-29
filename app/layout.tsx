import type { Metadata } from "next";
import Link from "next/link";
import { bio, name } from "@/content/site";
import ThemeToggle from "./theme-toggle";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: name, template: `%s | ${name}` },
  description: bio,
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
          <Link href="/" aria-label={`${name} home`} className="wordmark">
            TD<span className="text-accent">.</span>
          </Link>
          <nav aria-label="Main" className="ml-auto flex gap-3 text-[13px] font-medium sm:gap-9 sm:text-[15px]">
            <Link href="/#work">Work</Link>
            <Link href="/#experience">Experience</Link>
            <Link href="/#education">Education</Link>
          </nav>
          <ThemeToggle />
        </header>
        <main id="main">{children}</main>
        <footer className="flex justify-between border-t border-line py-8 text-sm text-muted">
          <span>{name}</span>
          <a href="#top">Back to top ↑</a>
        </footer>
      </body>
    </html>
  );
}
