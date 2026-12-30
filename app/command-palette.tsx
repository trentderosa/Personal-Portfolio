"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { projects } from "@/content/projects";
import { contact } from "@/content/site";
import styles from "./command-palette.module.css";

const OPEN_EVENT = "command-palette:open";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const HOME_ROUTE = { href: "/", label: "Home" } as const;
const LAB_ROUTE = { href: "/lab/", label: "The Lab" } as const;

type Action = {
  id: string;
  group: "Navigate" | "Links & Contact" | "Site Controls";
  label: string;
  hint?: string;
  keywords: string;
  external?: boolean;
  run: () => void | Promise<void>;
};

function withBasePath(path: string) {
  if (!path.startsWith("/")) return path;
  return `${basePath}${path}`;
}

function isDarkTheme() {
  const root = document.documentElement;
  return root.dataset.theme
    ? root.dataset.theme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function toggleTheme() {
  const root = document.documentElement;
  root.dataset.theme = isDarkTheme() ? "light" : "dark";
  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch {
    // The palette still flips the document theme when storage is disabled.
  }
}

// Skyline visibility lives in Wordmark's React state. The site toggles it by
// double-clicking TD., and Wordmark ignores click events whose detail is 0.
function toggleSkyline() {
  const wordmark = document.querySelector<HTMLAnchorElement>("a.wordmark");
  if (!wordmark) return;
  const first = new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 });
  const second = new MouseEvent("click", { bubbles: true, cancelable: true, detail: 2 });
  wordmark.dispatchEvent(first);
  wordmark.dispatchEvent(second);
}

function resumeHref() {
  const resume = contact.resume.trim();
  if (!resume) return "";
  return resume.startsWith("/") ? withBasePath(resume) : resume;
}

function matchesQuery(action: Action, query: string) {
  if (!query) return true;
  const haystack = `${action.group} ${action.label} ${action.hint ?? ""} ${action.keywords}`.toLowerCase();
  return query.split(/\s+/).every((part) => haystack.includes(part));
}

function isAppleShortcut() {
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform) || /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || Boolean(target.closest("[contenteditable='true']"));
}

function shortcutLabel() {
  return isAppleShortcut() ? "⌘K" : "Ctrl K";
}

export function CommandPaletteTrigger() {
  const [shortcut, setShortcut] = useState("Ctrl K");

  useEffect(() => {
    setShortcut(shortcutLabel());
  }, []);

  return (
    <button
      type="button"
      className={styles.trigger}
      aria-haspopup="dialog"
      aria-label="Open command palette"
      aria-keyshortcuts="Meta+K Control+K"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
      <kbd className={styles.triggerKey}>{shortcut}</kbd>
    </button>
  );
}

export function CommandPalette() {
  const router = useRouter();
  const titleId = useId();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
    setCopied(false);
    const previous = restoreFocus.current;
    restoreFocus.current = null;
    queueMicrotask(() => previous?.focus());
  }, []);

  const openPalette = useCallback(() => {
    restoreFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery("");
    setActive(0);
    setCopied(false);
    setOpen(true);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      const paletteSearchFocused = open && event.target === inputRef.current;
      if (isTypingTarget(event.target) && !paletteSearchFocused) return;
      event.preventDefault();
      if (open) close();
      else openPalette();
    }
    function onOpen() {
      openPalette();
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, [close, open, openPalette]);

  useEffect(() => {
    if (!open) return;
    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      close();
    }
    window.addEventListener("keydown", onEscape, true);
    return () => window.removeEventListener("keydown", onEscape, true);
  }, [close, open]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const actions = useMemo<Action[]>(() => {
    const navigate: Action[] = [
      {
        id: "nav-home",
        group: "Navigate",
        label: HOME_ROUTE.label,
        hint: HOME_ROUTE.href,
        keywords: "home portfolio",
        run: () => {
          router.push(HOME_ROUTE.href);
        },
      },
      ...projects.map((project) => ({
        id: `nav-${project.slug}`,
        group: "Navigate" as const,
        label: project.title,
        hint: `/projects/${project.slug}/`,
        keywords: `${project.title} ${project.slug} project`,
        run: () => {
          router.push(`/projects/${project.slug}/`);
        },
      })),
      {
        id: "nav-lab",
        group: "Navigate",
        label: LAB_ROUTE.label,
        hint: LAB_ROUTE.href,
        keywords: "lab the lab experiments",
        run: () => {
          router.push(LAB_ROUTE.href);
        },
      },
    ];

    const links: Action[] = [];
    const email = contact.email.trim();
    if (email) {
      links.push({
        id: "copy-email",
        group: "Links & Contact",
        label: copied ? "Copied email" : "Copy email",
        hint: email,
        keywords: `copy email mail ${email}`,
        run: async () => {
          try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
          } catch {
            window.location.href = `mailto:${email}`;
          }
        },
      });
    }
    const resume = resumeHref();
    if (resume) {
      links.push({
        id: "resume",
        group: "Links & Contact",
        label: "Open Resume PDF",
        hint: "PDF",
        keywords: "resume cv pdf",
        external: true,
        run: () => {
          window.open(resume, "_blank", "noopener,noreferrer");
        },
      });
    }
    if (contact.github.trim()) {
      links.push({
        id: "github",
        group: "Links & Contact",
        label: "GitHub",
        hint: "External",
        keywords: "github code",
        external: true,
        run: () => {
          window.open(contact.github, "_blank", "noopener,noreferrer");
        },
      });
    }
    if (contact.linkedin.trim()) {
      links.push({
        id: "linkedin",
        group: "Links & Contact",
        label: "LinkedIn",
        hint: "External",
        keywords: "linkedin profile",
        external: true,
        run: () => {
          window.open(contact.linkedin, "_blank", "noopener,noreferrer");
        },
      });
    }

    const controls: Action[] = [
      {
        id: "theme",
        group: "Site Controls",
        label: "Toggle Light / Dark Theme",
        keywords: "theme light dark color appearance",
        run: toggleTheme,
      },
      {
        id: "skyline",
        group: "Site Controls",
        label: "Toggle NYC Skyline",
        keywords: "skyline nyc manhattan wordmark",
        run: toggleSkyline,
      },
    ];

    return [...navigate, ...links, ...controls];
  }, [copied, router]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return actions.filter((action) => matchesQuery(action, needle));
  }, [actions, query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (active >= visible.length) setActive(Math.max(0, visible.length - 1));
  }, [active, visible.length]);

  useEffect(() => {
    if (!open) return;
    const action = visible[active];
    if (!action) return;
    document.getElementById(`${listId}-${action.id}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId, open, visible]);

  const grouped = useMemo(() => {
    const groups: { name: Action["group"]; items: Action[] }[] = [];
    for (const action of visible) {
      const last = groups[groups.length - 1];
      if (last && last.name === action.group) last.items.push(action);
      else groups.push({ name: action.group, items: [action] });
    }
    return groups;
  }, [visible]);

  async function runAction(action: Action) {
    const stayOpen = action.id === "copy-email";
    await action.run();
    if (!stayOpen) close();
  }

  function onDialogKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (visible.length ? (index + 1) % visible.length : 0));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (visible.length ? (index - 1 + visible.length) % visible.length : 0));
      return;
    }
    if (event.key === "Enter") {
      const action = visible[active];
      if (!action) return;
      event.preventDefault();
      void runAction(action);
      return;
    }
    if (event.key === "Tab") {
      const root = dialogRef.current;
      if (!root) return;
      const focusable = [...root.querySelectorAll<HTMLElement>("input, button, [href], select, textarea, [tabindex]")]
        .filter((element) => !element.hasAttribute("disabled") && element.tabIndex >= 0);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function onBackdropClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) close();
  }

  if (!open) return null;

  const activeId = visible[active] ? `${listId}-${visible[active].id}` : undefined;

  return (
    <div className={styles.backdrop} onClick={onBackdropClick}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onDialogKeyDown}
      >
        <h2 id={titleId} className={styles.srOnly}>
          Command palette
        </h2>
        <label className={styles.search}>
          <span className={styles.srOnly}>Filter actions</span>
          <input
            ref={inputRef}
            className={styles.input}
            type="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Search pages, links, and controls"
            value={query}
            aria-controls={listId}
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div id={listId} className={styles.list} role="listbox" aria-label="Commands">
          {grouped.length === 0 && <p className={styles.empty}>No matching actions</p>}
          {grouped.map((group) => (
            <div key={group.name} className={styles.group} role="group" aria-label={group.name}>
              <p className={styles.groupLabel}>{group.name}</p>
              {group.items.map((action) => {
                const index = visible.indexOf(action);
                const selected = index === active;
                return (
                  <button
                    key={action.id}
                    id={`${listId}-${action.id}`}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    tabIndex={-1}
                    className={selected ? `${styles.option} ${styles.optionActive}` : styles.option}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => void runAction(action)}
                  >
                    <span className={styles.optionLabel}>{action.label}</span>
                    {action.hint && <span className={styles.optionHint}>{action.hint}</span>}
                    {action.external && <span className={styles.srOnly}> (opens in a new tab)</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <p className={styles.footer}>
          <span>↑↓ to move</span>
          <span>Enter to run</span>
          <span>Esc to close</span>
        </p>
      </div>
    </div>
  );
}

export default CommandPalette;
