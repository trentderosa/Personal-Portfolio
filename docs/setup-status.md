# Setup status — 2026-12-29

Local changes are on `codex/workflow-setup`, uncommitted and unpushed.
No portfolio code, dependencies, credentials, trust changes, GitHub settings,
remote branches, PRs, merges, publishing or external automation were created.

## Verified capabilities

- Codex CLI `0.180.0-alpha.5.1` and GitHub CLI `2.104.0` are already installed.
  Codex reports an existing ChatGPT login; no login flow was started.
- The GitHub connector can read `trentderosa/Personal-Portfolio`; it reports a
  public repository with default branch `main` and existing admin/push access.
  Connector and active CLI identity both report `trentderosa`. No access was
  granted or credentials entered. Existing additional CLI identities were not used.
- Session model discovery, the local model catalog and live app-server
  `model/list` all list `gpt-6.3-astra` and `gpt-6.2-sol`.
- Read-only GitHub queries reported main's classic protection absent (404
  “Branch not protected”), no repository rulesets, zero Actions workflows, zero
  head check runs, and zero commit status contexts. No checks are passing by
  inference: there are no checks to assess.
- Role files, root default, policy, review template and instructions consistently
  select Astra for coding and Sol for review and research. Local tests cover
  assignment consistency and blocking on
  missing/negative/stale/same-model reviews and missing/non-success checks.
- Running the readiness helper without a review file returns BLOCKED (exit 2).
  Its positive path is tested with synthetic fixtures, not a real PR. No PR was
  created and no live end-to-end review/check/merge cycle has been verified.

The supplied Sol review requested changes. The revised helper uses GitHub’s
latest opinion per reviewer and checks the test merge commit’s parents.
The follow-up fixes verify repository identity and PR URL and require
`main` in the policy, PR and review. Earlier review files without
`base_branch` block eligibility.
The gate now requires a unique Actions job with matching suite and workflow
metadata. A maintainer can [refresh after main advances](agent-workflow.md#refresh-after-main-advances)
using a PR label once the workflow is published. Base updates alone do not
start this job. No labels were changed during setup.

Local tests use synthetic snapshots and a mocked CLI response. The checkout
guard was exercised with simulated Git output. Live GraphQL, label delivery,
CI reporting on that commit, runtime identities for this patch and formal
approval remain unverified. The earlier smoke test below predates the change
to the researcher assignment.

## Smoke-test outcome

Two non-mutating attempts used existing authentication and made no repository
or GitHub changes. They may create normal local runtime/cache records and consume
model usage. Neither is a code review or an approval.

1. An ephemeral read-only CLI session, explicitly excluding user configuration,
   was asked to activate named custom roles. It reported BLOCKED: its delegation
   interface had no named-role selector. CLI stderr also warned that project-local
   configuration was disabled as untrusted in that isolated invocation. Excluding
   user configuration may affect existing trust resolution; this is not proof
   that all normal sessions consider this project untrusted. No trust was granted.
2. A local app-server attempt using normal configuration listed both models.
   It read model/instruction text from the role files and explicitly started a
   fresh ephemeral, read-only coder thread with shell/apps/plugins/memory/agents
   disabled for the smoke prompt. The server's `thread/start` response reported
   model `gpt-6.3-astra`, provider `openai`, matching the request. The thread
   returned `ROLE_SMOKE_OK`. This confirms runtime model selection rather than
   relying on a model's self-report. The harness then timed out waiting for a
   completion notification and terminated its server. It did not reach reviewer
   or researcher thread creation. Their actual runtime selection remains unverified.

The second attempt explicitly supplied model/instruction values: it does not
prove automatic custom-role discovery. A strict app-server configuration check
returned exit 0, but that alone does not establish that project role files were
loaded. The normal app-server reported effective default model `gpt-6.3-astra`;
that alone also does not establish which configuration layer supplied it.
No further protocol exploration or trust changes were attempted after the user
asked to finish. Native named-role activation is not verified working here.

## What still needs setup or authorization

- Verify named-role discovery in a suitable trusted client session, or use the
  explicitly selected, separate CLI sessions described in the operating guide.
  Confirm the actual reviewer model and fresh context before accepting review.
  A listed model is not a guarantee of every future invocation's access or quota.
- The local [Actions workflow](../.github/workflows/readiness.yml) defines
  one job, `Readiness helper tests`, matching the local policy. It runs only
  the Python helper suite. After authorized publication, confirm GitHub reports
  that check on the test merge SHA. If results appear only on the feature head,
  readiness stays blocked. Add application checks once a portfolio stack exists.
- Arrange legitimate non-author GitHub approval if using this policy's formal
  GitHub approval gate. Model independence does not create another GitHub actor.
  Existing owner credentials alone do not establish an eligible independent approver.
- Separately authorize and configure server-enforced branch/ruleset protections,
  required checks, review rules and any CI/review integration. None were changed.
  Local instructions and an editable evidence JSON are not enforcement or signed
  identity proof. The readiness helper is advisory, limited to 100 items per
  connection, conservative about optional checks, and not a complete rules engine.
- Opening PRs, sending findings remotely, merging and deleting merged branches
  remain future authorized actions. The local guide specifies the fix/re-review
  loop and verified cleanup; no persistent orchestrator runs them automatically.

Original model allocation was Sol for everyday coding and Astra for deeper review.
That was an optional judgment call. The requested swap has no known configuration
incompatibility; its remaining uncertainty is runtime activation of the Sol
reviewer in this client, not a reason the models cannot be assigned those roles.
