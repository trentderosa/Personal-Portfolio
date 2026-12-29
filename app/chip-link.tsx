"use client";

import Link from "next/link";
import { useRef, type MouseEvent, type ReactNode } from "react";

export default function ChipLink({ children }: { children: ReactNode }) {
  const lastClick = useRef<number | null>(null);

  function waitForDoubleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Keyboard activation has detail 0. Touch browsers can report two single clicks.
    const previous = lastClick.current;
    lastClick.current = event.timeStamp;
    if (event.detail === 1 && (previous === null || event.timeStamp - previous > 450)) {
      event.preventDefault();
    }
  }

  return (
    <Link
      href="/lab/"
      aria-label="Open lab"
      className="chip-link touch-manipulation"
      onClick={waitForDoubleClick}
      prefetch={false}
    >
      {children}
    </Link>
  );
}
