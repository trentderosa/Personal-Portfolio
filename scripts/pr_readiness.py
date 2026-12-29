#!/usr/bin/env python3
"""Read-only advisory gate. Never pushes, reviews, merges, or deletes anything."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
BASE_BRANCH = "main"
REQUIRED_JOB = "Readiness helper tests"
QUERY = """
query($owner:String!, $name:String!, $number:Int!) {
  repository(owner:$owner, name:$name) {
    nameWithOwner
    pullRequest(number:$number) {
      baseRepository { nameWithOwner }
      number url state isDraft headRefOid baseRefOid baseRefName headRefName
      mergeable mergeStateStatus author { login }
      latestOpinionatedReviews(first:100) {
        pageInfo { hasNextPage }
        nodes { author { login } state commit { oid } }
      }
      reviewThreads(first:100) {
        pageInfo { hasNextPage }
        nodes { isResolved }
      }
      commits(last:1) { nodes { commit { ...CheckedCommit } } }
      potentialMergeCommit {
        ...CheckedCommit
        parents(first:2) {
          pageInfo { hasNextPage }
          nodes { oid }
        }
      }
    }
  }
}
fragment CheckedCommit on Commit {
  oid
  statusCheckRollup {
    contexts(first:100) {
      pageInfo { hasNextPage }
      nodes {
        __typename
        ... on CheckRun {
          name status conclusion
          checkSuite {
            app { slug }
            commit { oid }
            repository { nameWithOwner }
            workflowRun {
              event
              workflow { name }
              file { path }
            }
          }
        }
        ... on StatusContext { context state }
      }
    }
  }
}
"""


def complete_nodes(connection):
    if connection["pageInfo"]["hasNextPage"] is not False:
        raise ValueError("Incomplete or unknown pagination.")
    nodes = connection["nodes"]
    if not isinstance(nodes, list):
        raise ValueError("Invalid connection nodes.")
    return nodes


def login(author):
    value = author["login"]
    if not isinstance(value, str) or not re.fullmatch(r"[A-Za-z0-9_-]+(?:\[bot\])?", value):
        raise ValueError("Invalid GitHub actor.")
    return value.casefold()


def valid_oid(value):
    return isinstance(value, str) and re.fullmatch("[0-9a-f]{40}", value) is not None


def evaluate(policy, review, pr):
    """Return blockers even for incomplete or malformed JSON evidence."""
    try:
        return _evaluate(policy, review, pr)
    except (KeyError, TypeError, ValueError, AttributeError, IndexError):
        return ["Evidence is missing, malformed, or incompletely paginated."]


def _evaluate(policy, review, pr):
    if type(pr["number"]) is not int or pr["number"] < 1 or type(review["pr_number"]) is not int:
        return ["Invalid PR number."]
    if any(not isinstance(v, str) or not v.strip() for v in (
        pr["url"], pr["headRefName"], policy["base_branch"], policy["repository"]
    )) or not re.fullmatch(r"[^/\s]+/[^/\s]+", policy["repository"]):
        return ["Invalid PR or repository metadata."]
    head, base = pr["headRefOid"], pr["baseRefOid"]
    if not valid_oid(head) or not valid_oid(base) or head == base:
        return ["Invalid head or base commit."]
    blockers = []
    required = policy["required_checks"]
    if not isinstance(required, list) or not required or any(
        not isinstance(name, str) or not name.strip() for name in required
    ):
        blockers.append("Required checks have not been configured.")
        required = []
    elif REQUIRED_JOB not in required or len(set(required)) != len(required):
        blockers.append("Required checks must include Readiness helper tests and be unique.")
    if policy["coder_model"] != "gpt-6.3-astra" or policy["reviewer_model"] != "gpt-6.2-sol":
        blockers.append("Unexpected coder or reviewer model.")
    if pr["state"] != "OPEN" or pr["isDraft"] is not False:
        blockers.append("PR must be open and ready for review.")
    if pr["baseRepository"]["nameWithOwner"] != policy["repository"]:
        blockers.append("Unexpected PR base repository.")
    if pr["url"] != f"https://github.com/{policy['repository']}/pull/{pr['number']}":
        blockers.append("Unexpected PR URL.")
    if policy["base_branch"] != BASE_BRANCH or pr["baseRefName"] != BASE_BRANCH:
        blockers.append("Unexpected target branch.")
    if pr["headRefName"] == BASE_BRANCH:
        blockers.append("A feature branch is required.")
    if pr["mergeable"] != "MERGEABLE" or pr["mergeStateStatus"] != "CLEAN":
        blockers.append("GitHub merge state is not clean and mergeable.")

    expected = {
        "repository": policy["repository"], "pr_number": pr["number"],
        "base_branch": BASE_BRANCH,
        "head_sha": pr["headRefOid"], "base_sha": pr["baseRefOid"],
        "coder_model": policy["coder_model"],
        "reviewer_model": policy["reviewer_model"],
        "verdict": "APPROVE", "findings": [],
    }
    if not isinstance(review, dict) or any(review.get(k) != v for k, v in expected.items()):
        blockers.append("Independent approval is missing, stale, has findings, or has wrong model identity.")
    if not isinstance(review, dict) or not isinstance(review.get("summary"), str) or not review["summary"].strip():
        blockers.append("Independent review summary is missing.")

    author = login(pr["author"])
    if any(t["isResolved"] is not True for t in complete_nodes(pr["reviewThreads"])):
        blockers.append("Unresolved GitHub review threads remain.")
    actors = set()
    approved = False
    for item in complete_nodes(pr["latestOpinionatedReviews"]):
        actor = login(item["author"])
        if actor in actors:
            blockers.append("Duplicate latest GitHub review actor.")
        actors.add(actor)
        oid = item["commit"]["oid"]
        if not valid_oid(oid):
            blockers.append("Invalid GitHub review commit.")
        if item["state"] == "CHANGES_REQUESTED":
            blockers.append("GitHub changes-requested review remains.")
        elif item["state"] == "APPROVED":
            if actor != author and oid == head:
                approved = True
        elif item["state"] != "DISMISSED":
            blockers.append("Unknown GitHub review state.")
    if policy["require_github_approval"] is not True:
        blockers.append("Policy must require independent GitHub approval.")
    if not approved:
        blockers.append("Current-head GitHub approval from a non-author is missing.")

    commits = pr["commits"]["nodes"]
    if not isinstance(commits, list) or len(commits) != 1 or commits[0]["commit"]["oid"] != head:
        return blockers + ["PR head commit is missing or stale."]
    head_rollup = commits[0]["commit"]["statusCheckRollup"]
    if head_rollup is not None:
        blockers.extend(check_blockers(head_rollup, [], head, policy["repository"]))

    merge = pr["potentialMergeCommit"]
    if not merge or not valid_oid(merge["oid"]) or merge["oid"] in (base, head):
        return blockers + ["Invalid or missing potential merge commit."]
    if [parent["oid"] for parent in complete_nodes(merge["parents"])] != [base, head]:
        return blockers + ["Potential merge parents do not match the current base and head."]
    blockers.extend(check_blockers(merge["statusCheckRollup"], required, merge["oid"], policy["repository"]))
    return blockers


def trusted_run(check, oid, repository):
    if check["__typename"] != "CheckRun":
        return False
    suite = check["checkSuite"]
    run = suite["workflowRun"]
    return (
        suite["app"]["slug"] == "github-actions"
        and suite["commit"]["oid"] == oid
        and suite["repository"]["nameWithOwner"] == repository
        and run["event"] == "pull_request"
        and run["workflow"]["name"] == "PR readiness"
        and run["file"]["path"] == ".github/workflows/readiness.yml"
    )


def check_blockers(rollup, required, oid, repository):
    blockers = []
    seen = set()
    for check in complete_nodes(rollup["contexts"]):
        if check["__typename"] == "CheckRun":
            name = check["name"]
            passed = check["status"] == "COMPLETED" and check["conclusion"] == "SUCCESS"
        elif check["__typename"] == "StatusContext":
            name = check["context"]
            passed = check["state"] == "SUCCESS"
        else:
            blockers.append("Unknown check type.")
            continue
        if not isinstance(name, str) or not name.strip():
            blockers.append("Invalid check name.")
            continue
        if not passed:
            blockers.append("Check is not successful: " + name)
        if name in required:
            if name in seen:
                blockers.append("Duplicate required check: " + name)
            seen.add(name)
            if not trusted_run(check, oid, repository):
                blockers.append("Unexpected required check source: " + name)
    for name in required:
        if name not in seen:
            blockers.append("Required successful check is missing: " + name)
    return blockers


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pr_number", type=int)
    parser.add_argument("--review", type=Path, default=ROOT / ".workflow/review.json")
    args = parser.parse_args()
    try:
        if args.pr_number < 1:
            raise ValueError("A positive PR number is required.")
        policy = json.loads((ROOT / ".codex/workflow-policy.json").read_text())
        review = json.loads(args.review.read_text())
        owner, name = policy["repository"].split("/")
        result = subprocess.run([
            "gh", "api", "graphql", "-f", "query=" + QUERY,
            "-f", "owner=" + owner, "-f", "name=" + name,
            "-F", "number=" + str(args.pr_number),
        ], capture_output=True, text=True, timeout=60, check=True)
        payload = json.loads(result.stdout)
        if payload.get("errors", []) != []:
            raise ValueError("GitHub returned GraphQL errors.")
        repository = payload["data"]["repository"]
        if repository["nameWithOwner"] != policy["repository"]:
            raise ValueError("GitHub returned a different repository.")
        pr = repository["pullRequest"]
        if pr["number"] != args.pr_number:
            raise ValueError("GitHub returned a different PR.")
        blockers = evaluate(policy, review, pr)
    except (OSError, AttributeError, ValueError, KeyError, TypeError, IndexError, subprocess.SubprocessError) as exc:
        print("BLOCKED: evidence unavailable or invalid (" + type(exc).__name__ + ").")
        return 2
    if blockers:
        print("BLOCKED:\n" + "\n".join("- " + b for b in blockers))
        return 2
    print("ELIGIBLE (advisory snapshot only): " + pr["url"])
    print("Recheck immediately before any separately authorized merge; no remote action performed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
