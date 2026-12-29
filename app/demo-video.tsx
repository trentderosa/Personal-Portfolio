import { statSync } from "node:fs";
import { join } from "node:path";
import type { ProjectDemo } from "@/content/project";

// Resolve local media on the server during export. An absent poster should
// fall back to the native player, while an absent recording hides both CTAs
// pointing at the player and the player itself.
function mediaUrl(path?: string) {
  if (!path?.startsWith("/demos/") || path.includes("..")) return;
  const file = statSync(join(process.cwd(), "public", path), { throwIfNoEntry: false });
  if (file?.isFile() && file.size > 0) {
    return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
  }
}

export function resolveDemo(demo?: ProjectDemo) {
  const src = mediaUrl(demo?.src);
  if (demo && src) return { ...demo, src, poster: mediaUrl(demo.poster) };
}

export default function DemoVideo({ demo }: { demo: ProjectDemo }) {
  return (
    <figure id="demo" tabIndex={-1} className="demo">
      <video
        aria-label={demo.label}
        src={demo.src}
        poster={demo.poster}
        controls
        playsInline
        muted
        preload="metadata"
      />
      {(demo.caption || demo.note) && (
        <figcaption>
          {demo.caption}
          {demo.note && <p className="text-sm">{demo.note}</p>}
        </figcaption>
      )}
    </figure>
  );
}
