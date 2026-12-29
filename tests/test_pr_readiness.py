import copy
import importlib.util
import json
from pathlib import Path
import re
import unittest
from unittest.mock import patch
from types import SimpleNamespace
from contextlib import redirect_stdout
from io import StringIO
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("readiness", ROOT / "scripts/pr_readiness.py")
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)


HEAD, BASE, MERGE = ("a" * 40, "b" * 40, "c" * 40)
JOB = "Readiness helper tests"


class GateTests(unittest.TestCase):
    def test_repository_role_assignments_are_consistent(self):
        policy = json.loads((ROOT / ".codex/workflow-policy.json").read_text())
        example = json.loads((ROOT / ".codex/review.example.json").read_text())
        for role, model in (("coder", "gpt-6.3-astra"), ("reviewer", "gpt-6.2-sol"),
                            ("researcher", "gpt-6.2-sol")):
            text = (ROOT / f".codex/agents/{role}.toml").read_text()
            self.assertEqual(re.search(r'^name = "([^"]+)"$', text, re.M).group(1), role)
            self.assertEqual(re.search(r'^model = "([^"]+)"$', text, re.M).group(1), model)
            instructions = " ".join((ROOT / "AGENTS.md").read_text().split())
            self.assertIn(f"`{role}` ({model})", instructions)
            guide = (ROOT / "docs/agent-workflow.md").read_text()
            self.assertIn(f"| `{role}` | `{model}`", guide)
            if role != "researcher":
                self.assertEqual(policy[role + "_model"], model)
                self.assertEqual(example[role + "_model"], model)
        self.assertNotEqual(policy["coder_model"], policy["reviewer_model"])
        config = (ROOT / ".codex/config.toml").read_text()
        self.assertEqual(re.search(r'^model = "([^"]+)"$', config, re.M).group(1), policy["coder_model"])

    def setUp(self):
        self.policy = {
            "repository": "trentderosa/Personal-Portfolio", "base_branch": "main",
            "coder_model": "gpt-6.3-astra", "reviewer_model": "gpt-6.2-sol",
            "required_checks": [JOB], "require_github_approval": True,
        }
        self.review = dict(
            repository=self.policy["repository"], base_branch="main", pr_number=1,
            head_sha=HEAD, base_sha=BASE, coder_model="gpt-6.3-astra",
            reviewer_model="gpt-6.2-sol", verdict="APPROVE", findings=[],
            summary="Independent review completed.",
        )
        self.pr = {
            "number": 1, "url": "https://github.com/trentderosa/Personal-Portfolio/pull/1",
            "baseRepository": {"nameWithOwner": self.policy["repository"]},
            "state": "OPEN", "isDraft": False, "headRefOid": HEAD, "baseRefOid": BASE,
            "headRefName": "feature/example", "baseRefName": "main",
            "mergeable": "MERGEABLE", "mergeStateStatus": "CLEAN", "author": {"login": "coder"},
            "latestOpinionatedReviews": {"pageInfo": {"hasNextPage": False}, "nodes": [
                {"author": {"login": "other"}, "state": "APPROVED", "commit": {"oid": HEAD}}
            ]},
            "reviewThreads": {"pageInfo": {"hasNextPage": False}, "nodes": []},
            "commits": {"nodes": [{"commit": {"oid": HEAD, "statusCheckRollup": None}}]},
            "potentialMergeCommit": {
                "oid": MERGE,
                "parents": {"pageInfo": {"hasNextPage": False},
                            "nodes": [{"oid": BASE}, {"oid": HEAD}]},
                "statusCheckRollup": {
                    "contexts": {"pageInfo": {"hasNextPage": False}, "nodes": [
                        {"__typename": "CheckRun", "name": JOB,
                         "checkSuite": {
                             "app": {"slug": "github-actions"},
                             "commit": {"oid": MERGE},
                             "repository": {"nameWithOwner": self.policy["repository"]},
                             "workflowRun": {
                                 "event": "pull_request",
                                 "workflow": {"name": "PR readiness"},
                                 "file": {"path": ".github/workflows/readiness.yml"},
                             },
                         },
                         "status": "COMPLETED", "conclusion": "SUCCESS"}
                    ]}
                },
            },
        }

    def blocked(self):
        self.assertTrue(gate.evaluate(self.policy, self.review, self.pr))

    def contexts(self):
        return self.pr["potentialMergeCommit"]["statusCheckRollup"]["contexts"]

    def test_complete_evidence_is_eligible(self):
        self.assertEqual(gate.evaluate(self.policy, self.review, self.pr), [])

    def test_missing_or_negative_review_blocks(self):
        for review in (None, {}, dict(self.review, verdict="BLOCKED"),
                       dict(self.review, verdict="REQUEST_CHANGES"),
                       dict(self.review, findings=["bug"])):
            with self.subTest(review=review):
                self.assertTrue(gate.evaluate(self.policy, review, self.pr))

    def test_stale_or_wrong_identity_review_blocks(self):
        for key, value in (("head_sha", "d" * 40), ("base_sha", "d" * 40),
                           ("reviewer_model", "gpt-6.3-astra"),
                           ("coder_model", "gpt-6.2-sol"), ("pr_number", 2),
                           ("repository", "other/repo")):
            with self.subTest(key=key):
                self.assertTrue(gate.evaluate(self.policy, dict(self.review, **{key: value}), self.pr))

    def test_same_model_policy_blocks(self):
        self.policy["reviewer_model"] = self.policy["coder_model"]
        self.blocked()

    def test_empty_required_checks_blocks(self):
        self.policy["required_checks"] = []
        self.blocked()

    def test_missing_checks_block(self):
        self.contexts()["nodes"] = []
        self.blocked()
        self.pr["potentialMergeCommit"]["statusCheckRollup"] = None
        self.blocked()

    def test_non_success_checks_block(self):
        for conclusion in (None, "FAILURE", "SKIPPED", "NEUTRAL", "CANCELLED", "TIMED_OUT", "ACTION_REQUIRED"):
            with self.subTest(conclusion=conclusion):
                self.contexts()["nodes"][0]["conclusion"] = conclusion
                self.blocked()

    def test_pending_or_missing_required_check_blocks(self):
        self.contexts()["nodes"][0]["status"] = "IN_PROGRESS"
        self.blocked()
        self.contexts()["nodes"][0]["status"] = "COMPLETED"
        self.policy["required_checks"] = ["build"]
        self.blocked()

    def test_failed_extra_check_blocks(self):
        self.contexts()["nodes"].append({"__typename": "StatusContext", "context": "extra", "state": "FAILURE"})
        self.blocked()

    def test_absent_stale_self_or_negative_github_approval_blocks(self):
        approval = copy.deepcopy(self.pr["latestOpinionatedReviews"]["nodes"][0])
        for nodes in ([], [dict(approval, commit={"oid": "d" * 40})],
                      [dict(approval, author={"login": "coder"})],
                      [approval, dict(approval, author={"login": "second"}, state="CHANGES_REQUESTED")],
                      [dict(approval, state="DISMISSED")]):
            with self.subTest(nodes=nodes):
                self.pr["latestOpinionatedReviews"]["nodes"] = nodes
                self.blocked()

    def test_unresolved_thread_or_incomplete_pagination_blocks(self):
        self.pr["reviewThreads"]["nodes"] = [{"isResolved": False}]
        self.blocked()
        self.pr["reviewThreads"]["nodes"] = []
        for connection in (self.pr["latestOpinionatedReviews"], self.pr["reviewThreads"], self.contexts()):
            connection["pageInfo"]["hasNextPage"] = True
            self.blocked()
            connection["pageInfo"]["hasNextPage"] = False

    def test_base_change_requires_new_merge_checks_even_after_review(self):
        self.pr["baseRefOid"] = self.review["base_sha"] = "d" * 40
        self.blocked()

    def test_head_checks_cannot_replace_merge_checks(self):
        head = self.pr["commits"]["nodes"][0]["commit"]
        head["statusCheckRollup"] = self.pr["potentialMergeCommit"]["statusCheckRollup"]
        self.pr["potentialMergeCommit"] = None
        self.blocked()

    def test_wrong_head_or_failed_head_check_blocks(self):
        head = self.pr["commits"]["nodes"][0]["commit"]
        head["oid"] = "d" * 40
        self.blocked()
        head["oid"] = HEAD
        head["statusCheckRollup"] = copy.deepcopy(self.pr["potentialMergeCommit"]["statusCheckRollup"])
        head["statusCheckRollup"]["contexts"]["nodes"][0]["conclusion"] = "FAILURE"
        self.blocked()

    def test_invalid_merge_parents_block(self):
        for parents in ([BASE], [BASE, "d" * 40], [HEAD, BASE], [BASE, HEAD, HEAD]):
            with self.subTest(parents=parents):
                self.pr["potentialMergeCommit"]["parents"]["nodes"] = [{"oid": oid} for oid in parents]
                self.blocked()

    def test_model_identity_cannot_be_omitted_or_redefined(self):
        for field in ("reviewer_model", "coder_model"):
            for value in (None, "", "  ", "unassigned", 123):
                policy = dict(self.policy, **{field: value})
                review = dict(self.review, **{field: value})
                with self.subTest(field=field, value=value):
                    self.assertTrue(gate.evaluate(policy, review, self.pr))
                    del review[field]
                    self.assertTrue(gate.evaluate(policy, review, self.pr))

    def test_unknown_authors_and_states_block(self):
        for login in (None, "", " ", "OTHER"):
            self.pr["author"]["login"] = login
            self.blocked()
        self.pr["author"]["login"] = "coder"
        nodes = self.pr["latestOpinionatedReviews"]["nodes"]
        nodes.append(dict(nodes[0], author={"login": "second"}, state="UNKNOWN"))
        self.blocked()

    def test_conflicting_opinions_block_in_either_order(self):
        nodes = self.pr["latestOpinionatedReviews"]["nodes"]
        nodes.append(dict(nodes[0], state="CHANGES_REQUESTED"))
        self.blocked()
        nodes.reverse()
        self.blocked()

    def test_unknown_pagination_blocks(self):
        for connection in (self.pr["latestOpinionatedReviews"], self.pr["reviewThreads"],
                           self.contexts(), self.pr["potentialMergeCommit"]["parents"]):
            for flag in (None, 0, ""):
                connection["pageInfo"]["hasNextPage"] = flag
                self.blocked()
            connection["pageInfo"]["hasNextPage"] = False

    def test_missing_or_invalid_revision_blocks_even_if_review_matches(self):
        for key, field in (("baseRefOid", "base_sha"), ("headRefOid", "head_sha")):
            for value in (None, "", "abcdef", "z" * 40):
                pr = dict(self.pr, **{key: value})
                review = dict(self.review, **{field: value})
                self.assertTrue(gate.evaluate(self.policy, review, pr))
            pr = self.pr.copy()
            del pr[key]
            self.assertTrue(gate.evaluate(self.policy, self.review, pr))

    def test_only_main_is_allowed_even_if_policy_and_review_change(self):
        self.policy["base_branch"] = self.pr["baseRefName"] = "other"
        self.blocked()
        self.review["base_branch"] = "other"
        self.blocked()

    def test_review_must_name_target_branch(self):
        for branch in ("other", "", None):
            self.review["base_branch"] = branch
            self.blocked()
        del self.review["base_branch"]
        self.blocked()

    def test_pr_url_must_match_repository_host_and_number(self):
        for url in ("https://github.com/example/repo/pull/1",
                    self.pr["url"].replace("github.com", "github.com.invalid"),
                    self.pr["url"] + "0", self.pr["url"] + "?other"):
            with self.subTest(url=url):
                self.assertTrue(gate.evaluate(self.policy, self.review, dict(self.pr, url=url)))

    def test_configured_job_is_required_on_the_merge_commit(self):
        policy = json.loads((ROOT / ".codex/workflow-policy.json").read_text())
        workflow = (ROOT / ".github/workflows/readiness.yml").read_text()
        self.assertIn("    name: Readiness helper tests\n", workflow)
        self.contexts()["nodes"][0]["name"] = "other"
        self.assertTrue(gate.evaluate(policy, self.review, self.pr))
        self.contexts()["nodes"][0]["name"] = JOB
        self.assertEqual(gate.evaluate(policy, self.review, self.pr), [])

    def test_status_or_ambiguous_job_cannot_establish_actions_success(self):
        nodes = self.contexts()["nodes"]
        job = nodes[0]
        status = {"__typename": "StatusContext", "context": JOB, "state": "SUCCESS"}
        for candidates in ([status], [job, status], [job, job]):
            nodes[:] = candidates
            self.blocked()

    def test_missing_or_mismatched_actions_evidence_blocks(self):
        job = self.contexts()["nodes"][0]
        suite = job["checkSuite"]
        run = suite["workflowRun"]
        for obj, key, wrong in (
            (job, "checkSuite", {}), (suite, "app", {}),
            (suite["app"], "slug", "another-app"),
            (suite["repository"], "nameWithOwner", "other/repo"),
            (suite["commit"], "oid", HEAD), (suite, "workflowRun", {}),
            (run, "event", "push"), (run["workflow"], "name", "Other"),
            (run["file"], "path", ".github/workflows/other.yml"),
        ):
            with self.subTest(key=key):
                original = obj.pop(key)
                self.blocked()
                obj[key] = None
                self.blocked()
                obj[key] = wrong
                self.blocked()
                obj[key] = original

    def test_label_refresh_after_base_change_requires_new_suite_and_review(self):
        workflow = (ROOT / ".github/workflows/readiness.yml").read_text()
        self.assertIn("types: [opened, synchronize, reopened, labeled]", workflow)
        merge = self.pr["potentialMergeCommit"]
        self.pr["baseRefOid"] = merge["parents"]["nodes"][0]["oid"] = "d" * 40
        merge["oid"] = "e" * 40
        self.review["base_sha"] = self.pr["baseRefOid"]
        self.blocked()  # Old suite attached to the new snapshot.
        job = self.contexts()["nodes"][0]
        job["checkSuite"]["commit"]["oid"] = merge["oid"]
        job["status"] = "IN_PROGRESS"
        self.blocked()
        job["status"] = "COMPLETED"
        self.review["base_sha"] = BASE
        self.blocked()
        self.review["base_sha"] = self.pr["baseRefOid"]
        self.assertEqual(gate.evaluate(self.policy, self.review, self.pr), [])

    def test_cli_with_mocked_github(self):
        repository = {"nameWithOwner": self.policy["repository"], "pullRequest": self.pr}
        payload = {"data": {"repository": repository}}
        with TemporaryDirectory() as folder, patch.object(gate, "ROOT", Path(folder)), \
                patch.object(gate.sys, "argv", ["pr_readiness.py", "1"]), \
                patch.object(gate.subprocess, "run") as run, redirect_stdout(StringIO()):
            (gate.ROOT / ".codex").mkdir()
            (gate.ROOT / ".codex/workflow-policy.json").write_text(json.dumps(self.policy))
            self.assertEqual(gate.main(), 2)
            run.assert_not_called()
            (gate.ROOT / ".workflow").mkdir()
            (gate.ROOT / ".workflow/review.json").write_text(json.dumps(self.review))
            run.return_value = SimpleNamespace(stdout=json.dumps(payload))
            self.assertEqual(gate.main(), 0)
            query = next(arg for arg in run.call_args.args[0] if arg.startswith("query="))
            self.assertIn("latestOpinionatedReviews", query)
            self.assertIn("potentialMergeCommit", query)
            self.assertIn("baseRepository", query)
            for field in ("checkSuite", "slug", "workflowRun", "event", "file", "path"):
                self.assertIn(field, query)
            nodes = self.contexts()["nodes"]
            job = nodes[0]
            nodes[0] = {"__typename": "StatusContext", "context": JOB, "state": "SUCCESS"}
            run.return_value = SimpleNamespace(stdout=json.dumps(payload))
            self.assertEqual(gate.main(), 2)
            nodes[0] = job
            for obj, key, value in (
                (repository, "nameWithOwner", "example/repo"),
                (repository, "nameWithOwner", None),
                (self.pr["baseRepository"], "nameWithOwner", "example/repo"),
                (self.pr, "baseRepository", None),
                (self.pr, "url", "https://github.com/example/repo/pull/1"),
            ):
                with self.subTest(field=key, value=value):
                    original = obj[key]
                    obj[key] = value
                    run.return_value = SimpleNamespace(stdout=json.dumps(payload))
                    self.assertEqual(gate.main(), 2)
                    obj[key] = original
            payload["errors"] = [{"message": "partial response"}]
            run.return_value = SimpleNamespace(stdout=json.dumps(payload))
            self.assertEqual(gate.main(), 2)

    def test_unknown_merge_state_blocks(self):
        self.pr["mergeable"] = "UNKNOWN"
        self.blocked()


if __name__ == "__main__":
    unittest.main()
