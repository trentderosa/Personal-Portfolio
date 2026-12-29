"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";

function greet() {
  try {
    if (sessionStorage.getItem("portfolio-greeting")) return;
    sessionStorage.setItem("portfolio-greeting", "shown");
  } catch {
    // Stay quiet if the browser can't remember this session.
    return;
  }
  console.log(
    "%cTrent DeRosa · Portfolio\nDouble-click the chip to visit the lab.\nClick TD. five times for the blueprint.",
    "font-family: monospace",
  );
}

export default function Wordmark({ name }: { name: string }) {
  const clicks = useRef<number[]>([]);
  const [blueprint, setBlueprint] = useState(false);

  useEffect(greet, []);

  useEffect(() => {
    if (!blueprint) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setBlueprint(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [blueprint]);

  function countClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const now = event.timeStamp;
    clicks.current = clicks.current.filter((time) => now - time <= 2000);
    clicks.current.push(now);
    if (clicks.current.length === 5) {
      event.preventDefault();
      clicks.current = [];
      setBlueprint((active) => !active);
    }
  }

  return (
    <>
      <Link href="/" aria-label={`${name} home`} className="wordmark touch-manipulation" onClick={countClick}>
        TD<span className="text-accent">.</span>
      </Link>
      {blueprint && (
        <button type="button" className="blueprint-exit" onClick={() => setBlueprint(false)}>
          Blueprint · Esc to exit
        </button>
      )}
    </>
  );
}
