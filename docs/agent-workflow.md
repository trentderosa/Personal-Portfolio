# Local agent workflow

A coordinator runs the workflow. The local Actions file defines one test job.
It has not been published or run on GitHub.
No application has been built. Current authorization is setup only; future
external writes need a new explicit instruction.

## Roles and permissions

| Role | Model | Responsibility |
| --- | --- | --- |
| Coordinator | Root session; project default GPT-6.3 Astra | Route work, track evidence, enforce gates |
| `coder` | `gpt-6.3-astra`, high | Implement feature and fix findings on a feature branch |
| `reviewer` | `gpt-6.2-sol`, high | Independently review exact head/base; never implement fixes |
| `researcher` | `gpt-6.2-sol`, high | Investigate a specific blocker and return sources/recommendations |

The user selected Astra for coding and Sol for review. The initial proposal used
Sol for routine implementation and Astra for deeper review; that was an optional
allocation, not a technical requirement. Both model IDs are listed by this
session's capability tool and local model catalog. The swap is supported in the
configuration; runtime smoke-test results and remaining uncertainty are recorded
in `docs/setup-status.md`.

Custom roles are discovered from `.codex/agents/*.toml` in supported local
clients. Project configuration requires existing project trust. This setup does
not grant trust or change global configuration. Restart/open a new session to
load these files if the current session does not discover them. Do not silently
fall back to the parent model. Confirm actual model metadata for every role run.

If named-role activation is unavailable, use separate fresh CLI sessions with
explicit model selection and the matching role instructions, rather than
pretending the native custom role was loaded. For example, after a feature is
authorized, launch the coder with `codex --model gpt-6.3-astra --sandbox
workspace-write` and ask it to read and follow `.codex/agents/coder.toml` for that
feature. Launch a separate reviewer with `codex exec --model gpt-6.2-sol
--sandbox read-only --no-subagents` and supply the review instructions, exact
SHAs, requirements, and evidence in its prompt. The researcher can similarly
use `codex exec --model gpt-6.2-sol --sandbox read-only --no-subagents` for a
specific blocker. This is a manually coordinated fallback; it does not prove
custom role discovery or automatically run the feature/PR loop.

Custom agents inherit parent permissions, tools and MCP access. Their read-only
instructions are behavioral constraints, not isolated sandboxes. For stronger
filesystem isolation, run the reviewer in a separate `codex exec --sandbox
read-only --model gpt-6.2-sol` session. Sandbox controls on shell commands do not
by themselves prevent external writes through connected apps. No role may make
external writes during setup.

## Feature cycle after setup

1. The coordinator confirms the requested feature and authorization scope, then
   creates a feature branch such as `codex/feature-name`. The coder is the only
   implementation writer. Never work directly on `main` or overwrite existing
   user work. Use separate worktrees when concurrent feature writers are needed.
2. Delegate to `coder`. If stuck after a reasonable attempt, send the blocker,
   exact errors, attempted fixes and relevant paths to `researcher`. Return its
   findings to the coder. Research does not count as review.
3. Run `python3 -B -m unittest discover -s tests -v` locally. The policy
   requires the `Readiness helper tests` job in
   [readiness.yml](../.github/workflows/readiness.yml). Once published and
   permitted by GitHub, this job runs the same suite on PRs targeting main.
   It uses the default [pull request merge checkout](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request).
   Verify the actual check name, provider and commit before relying on it.
   The coordinator runs the real readiness decision separately to avoid
   making CI depend on its own result.
   The helper checks that the merge commit's parents match the reviewed base and head
   in that order. A missing test merge commit, results only on the feature
   head, or a base change without fresh results blocks eligibility. Reported
   failures on the head also block. Follow [the refresh procedure](#refresh-after-main-advances)
   whenever the base changes. Confirm that CI actually tests the merged
   tree, since the helper cannot inspect the runner's checkout.
   The workflow helper's unit tests alone do not validate a future portfolio.
4. With explicit remote-write authorization, the coordinator lets the coder
   push the feature branch and open a PR against `main`. Record PR URL, repository,
   actual coder model, head SHA, base SHA, diff scope, and check results. Opening
   a PR does not authorize merging it.
5. Spawn a fresh `reviewer` with no inherited coder conversation (use a fresh
   context / `fork_turns="none"` where supported). Supply the user requirements,
   PR/diff, exact head/base SHAs, actual coder model and check evidence. The
   reviewer must independently inspect the diff and relevant code, not merely
   approve the coder's summary. Use Sol; block if its actual model cannot be
   verified or matches the coder.
6. Require explicit `APPROVE`, `REQUEST_CHANGES`, or `BLOCKED`, findings and
   supporting evidence. Return findings and check diagnostics to the coder.
   After fixes, rerun checks and use a fresh reviewer context for the new head.
   A base change also invalidates the local review. Continue until all findings
   are resolved and required checks and independent review are positive. Stop
   and report a persistent blocker instead of looping indefinitely or overriding
   the gate.
7. Record the actual independent result in `.workflow/review.json`, using
   `.codex/review.example.json` as the field template. Include `base_branch`
   set to `main`. The helper requires that target in the policy, review and PR.
   It checks the returned repository and PR base repository against the configured
   owner/name and requires the canonical GitHub.com URL for that PR number.
   Use a trusted copy of the helper and policy when reviewing changes to the
   gate itself. Never copy its placeholders
   into an approval or invent a model identity. Retain actual session/review
   evidence alongside it locally. Obtain a formal GitHub approval from a
   non-author when authorized; use a legitimate independent collaborator or
   appropriately configured app identity. Do not switch existing accounts to
   simulate independent review. Different models do not imply different GitHub
   identities: the currently connected actor is `trentderosa`, also the owner.
8. Run `python3 scripts/pr_readiness.py PR_NUMBER`. Exit 0 means advisory
   eligibility at that instant; exit 2 means BLOCKED. It only uses read-only
   GraphQL through the existing `gh` login. Missing evidence or API access,
   stale reviews, empty required-check configuration, failed/pending/skipped
   checks, missing independent GitHub approval, unresolved threads, and
   unknown merge state all block. It conservatively requires every reported
   check to succeed, even optional checks. The helper uses GitHub's latest
   opinion per reviewer. Duplicate actors, unknown states and incomplete
   pagination block. Each review, thread or check connection supports 100 items.
9. Only after explicit merge authorization, recheck the current head/base,
   independent review, check results and GitHub rules immediately before merging.
   Use an expected-head SHA guard (for example GitHub CLI's
   `--match-head-commit`) and normal protected merge; never admin bypass,
   force-push, or unattended auto-merge. A changed base requires new review and
   checks. GitHub server rules are needed to enforce conditions atomically;
   this helper cannot prevent a race or someone bypassing local instructions.

The helper checks the assigned model IDs but cannot authenticate an editable
JSON file. The coordinator must independently verify the actual coder and
reviewer against runtime records and block if either cannot be confirmed. This
helper does not discover or fully implement GitHub rulesets, app-specific check
identity requirements, deployment gates or merge queues. Check names alone
do not establish check provenance. GitHub's native rules remain authoritative;
configure them separately only when explicitly authorized. Until that setup is
done, local instructions provide process guidance, not enforceable protection.

## Refresh after main advances

The coordinator must watch for base changes. Advancing main alone does not
trigger this workflow. Once the workflow is published and permitted, use this
procedure for an open PR targeting main.

1. Invalidate the previous review. Read the current PR head, base and
   `potentialMergeCommit` from GitHub. Wait for the merge commit to have
   the new base and current head as its ordered parents. Resolve conflicts
   through the coder first. Missing or ambiguous evidence keeps the PR blocked.
2. With authorization to modify labels, a maintainer manually adds a suitable
   existing label to the PR in GitHub. If it is already present, remove and
   reapply it. Any label addition triggers the configured
   [pull_request labeled event](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request).
   Do this once per new merge SHA. Rerunning a previous run cannot establish
   a result for a new SHA. If labeling is unavailable, an authorized update
   of the feature branch with current main can trigger `synchronize`. Recheck
   both parents after that update.
3. Confirm a new run on the expected merge SHA. The checkout step compares
   HEAD with the event SHA and both parents with the event's base and head.
   Wait for success and obtain fresh independent review for the current pair.
   Repeat steps 7–9 above. If main moves again, restart this procedure.
   If GitHub publishes only a head check or omits required metadata, stop.

## Evidence required from Actions

The merge rollup must contain exactly one successful `CheckRun` named
`Readiness helper tests`. The helper checks the [suite's app, repository,
commit and run](https://docs.github.com/en/graphql/reference/checks#checksuite)
and the [run's event, workflow name and file](https://docs.github.com/en/graphql/reference/actions#workflowrun).
It expects `github-actions`, the configured repository, the exact merge SHA,
`pull_request`, `PR readiness` and `.github/workflows/readiness.yml`.
Every additional required job must currently come from this workflow.
A same-name commit status, duplicate match, or missing field blocks readiness.

These fields identify the reported job by display name and workflow metadata.
They cannot prove the YAML job key, executed commands, test coverage, or
integrity of a workflow modified by the PR. Inspect changes to the workflow,
tests and gate, and verify the actual run logs. GitHub enforcement still
requires separately configured branch rules, required checks from the expected
app and independent approval. Protect changes to the workflow itself.

## Cleanup after an authorized merge

Read back the intended PR from GitHub and require state `MERGED`, the expected
repository/base, the recorded head SHA and merge commit. Read the remote branch
and require that it still points to that head. If it advanced or was reused,
stop. Only then delete that exact remote feature ref with an expected-old-SHA
guard; never delete `main`. Cleanup is a separate write and needs authorization.

For the local branch, first inspect every worktree. Preserve uncommitted changes
and never remove a branch/worktree in use. With a normal merge and an up-to-date
local base, `git branch -d feature-name` checks ancestry. Squash/rebase merges
may fail that ancestry check even after a successful PR merge: do not blindly
force-delete. Require the GitHub merged-PR evidence, exact unchanged branch tip,
and explicit authorization for that cleanup before considering deletion. Missing
evidence leaves the branch intact. No cleanup commands run during setup.

## Starting a future local session

Open this repository in Codex, or use `codex --strict-config -C /path/to/repo`.
Project model defaults select Astra. A useful feature prompt is:

> Implement [authorized feature]. Follow AGENTS.md. Delegate implementation to
> coder, use researcher for blockers, and get fresh independent reviewer
> approval using GPT-6.2 Sol. Route failures back to coder and re-review. Stay
> local until I explicitly authorize opening a PR or merging.

Sources: [GitHub pull request fields](https://docs.github.com/en/graphql/reference/pulls#pullrequest),
[custom agents and inheritance](https://learn.chatgpt.com/docs/agent-configuration/subagents),
[project configuration and trust](https://learn.chatgpt.com/docs/config-file/config-basic).
Installed CLI help was inspected directly for this host; its alpha release may
differ from older configuration examples (notably standalone custom agent files).
