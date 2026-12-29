import type { Metadata } from "next";
import Link from "next/link";
import { bio, name } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: name, template: `%s | ${name}` },
  description: bio,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body id="top" className="mx-auto max-w-6xl px-5 sm:px-10">
        <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
        <header className="flex items-center justify-between border-b border-line py-5 sm:py-6">
          <Link href="/" aria-label={`${name} home`} className="text-2xl font-black tracking-tighter">
            TD<span className="text-accent">.</span>
          </Link>
          <nav aria-label="Main" className="flex gap-4 text-sm font-medium sm:gap-8 sm:text-base">
            <Link href="/#work">Work</Link>
            <Link href="/#experience">Experience</Link>
            <Link href="/#education">Education</Link>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="flex justify-between border-t border-line py-7 text-sm text-muted">
          <span>{name}</span>
          <a href="#top">Back to top ↑</a>
        </footer>
      </body>
    </html>
  );
}
