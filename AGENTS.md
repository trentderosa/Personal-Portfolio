# Repository agent workflow

Read [docs/agent-workflow.md](docs/agent-workflow.md) before feature work.
Use the project custom agents: `coder` (gpt-6.3-astra), `reviewer`
(gpt-6.2-sol), and `researcher` (gpt-6.2-sol).

The primary agent coordinates. Delegate implementation to the coder on a feature
branch. Delegate review to a fresh reviewer with a different actual model and
without the coder's conversation history. Delegate a concrete blocker to the
researcher when the coder gets stuck. Send findings/check failures to the coder,
then rerun checks and request a fresh review after fixes. Never substitute the
coder's self-review or a same-model reviewer. If a model or tool is unavailable,
stop the affected stage and report BLOCKED.

Only the coder edits implementation; read-only roles must not edit it. Custom
agents inherit permissions, so this instruction is not a separate sandbox.

Portfolio implementation is active on feature branches. Always run local build
and workflow tests before pushing, open a PR targeting `main`, and wait for
checks and independent review. Never merge PRs or deploy live without Trent's
explicit approval.

Merge eligibility requires an explicit independent APPROVE for the current head
and base, all required checks present and successful on the test merge commit whose
parents are that base and head in order,
no unresolved findings, and applicable GitHub rules satisfied. Missing, pending,
skipped, cancelled, stale, errored, or unknown evidence blocks merge. An empty
required-check list blocks merge. Run `python3 scripts/pr_readiness.py PR_NUMBER`
as an additional read-only check; it never merges and is not server enforcement.
Require matching Actions job and workflow evidence. After main advances,
follow the [manual refresh procedure](docs/agent-workflow.md#refresh-after-main-advances)
and obtain fresh review. A same-name commit status cannot substitute for CI.

After an authorized merge, verify GitHub reports the intended PR MERGED and
verify the branch still points to the reviewed/merged head before deleting it.
Never delete main, an unmerged branch, a reused branch, or uncommitted work.
See the cleanup procedure for squash/rebase merges.

There is no portfolio test/build/lint stack yet. Do not invent passing results.
Workflow helper tests: `python3 -m unittest discover -s tests -v`.
