# Personal-Portfolio

Trent DeRosa’s engineering portfolio uses Next.js, TypeScript, and Tailwind CSS.

Local Codex workflow: [agent instructions](AGENTS.md),
[operating procedure](docs/agent-workflow.md), and
[setup status](docs/setup-status.md).

Run the local workflow helper tests with:

```sh
python3 -B -m unittest discover -s tests -v
```

The prepared [PR check](.github/workflows/readiness.yml) runs this suite on
PRs targeting `main` once published and enabled. A coordinator still verifies
review and check evidence. Missing evidence blocks merge.

## Portfolio

Use Node.js 22 and run `npm ci` to install dependencies. Start the local
server with `npm run dev` or run `npm run build` to export the site to `out/`.

- **Projects** — Edit a file in `content/projects/` or copy one, give it a
  unique slug, and add it to `content/projects/index.ts`. The array controls
  card order and static routes. See `content/project.ts` for optional sections.
- **Profile links** — Fill in `contact` in `content/site.ts` with a LinkedIn
  URL, a bare email address, and a resume PDF URL or local path. For a local
  file, put `resume.pdf` in `public/` and use `/resume.pdf`. The site adds the
  base path and hides each empty link.
- **Base path** — Leave `NEXT_PUBLIC_BASE_PATH` unset for the site root.
  Run `NEXT_PUBLIC_BASE_PATH=/Personal-Portfolio npm run build` to simulate
  a project site. Use a leading slash and no trailing slash.
- **GitHub Pages** — In repository Settings → Pages, choose **GitHub Actions**
  as the source. The [deployment workflow](.github/workflows/deploy-pages.yml)
  runs on pushes to `main` or manual dispatch. It reads the Pages base path
  automatically for both `Personal-Portfolio` and `trentderosa.github.io`.


### Case study demos

Add a recording to `public/demos/` and rebuild. The configured filenames are
`cortex-local.mp4`, `trading-bot.mp4`, and `simmer.mp4`. An absent or empty
file hides the player and watch link. Use a browser-compatible MP4 with
on-screen descriptions for muted viewing.

For another project, add `demoVideo` with a `src` such as `/demos/example.mp4`
and a watch-link `label`. Optional fields include a local `poster` path under
`/demos/`, a `caption`, and a `note`. Omit the Pages base path. Use `liveUrl`
for a hosted app and `repoUrl` for a public repository. Keep a mock-mode
demo in `links` with a descriptive label.
