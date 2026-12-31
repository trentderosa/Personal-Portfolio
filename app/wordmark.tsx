"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import Skyline from "./skyline";

function greet() {
  try {
    if (sessionStorage.getItem("portfolio-greeting")) return;
    sessionStorage.setItem("portfolio-greeting", "shown");
  } catch {
    // Stay quiet if the browser can't remember this session.
    return;
  }
  console.log(
    "%cTrent DeRosa · Portfolio\nDouble-click the chip to visit the lab.\nDouble-click TD. to toggle the NYC skyline.\nPress Cmd+K or Ctrl+K to open the command palette.",
    "font-family: monospace",
  );
}

export default function Wordmark({ name }: { name: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const pendingHome = useRef<number | null>(null);
  const [skyline, setSkyline] = useState(false);

  useEffect(greet, []);

  useEffect(() => {
    return () => {
      if (pendingHome.current !== null) window.clearTimeout(pendingHome.current);
      pendingHome.current = null;
    };
  }, [pathname]);

  useEffect(() => {
    if (!skyline) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSkyline(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [skyline]);

  function onWordmarkClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.detail === 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    // Hold the first navigation so a second click or tap can toggle in place.
    if (pendingHome.current !== null) {
      window.clearTimeout(pendingHome.current);
      pendingHome.current = null;
      setSkyline((active) => !active);
      return;
    }
    pendingHome.current = window.setTimeout(() => {
      pendingHome.current = null;
      router.push("/");
    }, 350);
  }

  return (
    <>
      <Link href="/" aria-label={`${name} home`} className="wordmark touch-manipulation" onClick={onWordmarkClick}>
        TD<span className="text-accent">.</span>
      </Link>
      {skyline && (
        <>
          <Skyline />
          <button type="button" className="skyline-exit" onClick={() => setSkyline(false)}>
            NYC Skyline · Esc to exit
          </button>
        </>
      )}
    </>
  );
}
