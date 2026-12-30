"use client";

import { useEffect, useRef, useState } from "react";

async function writeClipboard(text: string, restoreFocus: HTMLElement | null) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Clipboard permission or a missing API falls through to the textarea copy.
  }
  return copyWithTextarea(text, restoreFocus);
}

function copyWithTextarea(text: string, restoreFocus: HTMLElement | null) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.setAttribute("aria-hidden", "true");
  field.style.position = "fixed";
  field.style.top = "0";
  field.style.left = "-9999px";
  document.body.appendChild(field);
  field.select();
  field.setSelectionRange(0, field.value.length);
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  restoreFocus?.focus();
  document.body.removeChild(field);
  return copied;
}

export default function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    };
  }, []);

  async function copyEmail() {
    const succeeded = await writeClipboard(email, buttonRef.current);
    if (!succeeded) return;
    setCopied(true);
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => {
      setCopied(false);
      resetTimer.current = null;
    }, 2000);
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <a href={`mailto:${email}`} className="font-semibold text-accent wrap-anywhere hover:underline">
        {email}
      </a>
      <button
        ref={buttonRef}
        type="button"
        onClick={copyEmail}
        className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center px-2 text-sm text-muted hover:text-accent"
      >
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </span>
  );
}
