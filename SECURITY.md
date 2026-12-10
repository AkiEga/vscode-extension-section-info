# Security Policy

## Supported Versions

Use this section to tell people about which versions of your project are
currently being supported with security updates.

| Version | Supported          |
| ------- | ------------------ |
| 5.1.x   | :white_check_mark: |
| 5.0.x   | :x:                |
| 4.0.x   | :white_check_mark: |
| < 4.0   | :x:                |

## Reporting a Vulnerability

Use this section to tell people how to report a vulnerability.

Tell them where to go, how often they can expect to get an update on a
reported vulnerability, what to expect if the vulnerability is accepted or
declined, etc.

## Dependency updates

Dependabot monitors npm dependencies and opens version update pull requests.
Enable Dependabot security updates in repository settings to also receive
security update pull requests for alerts. The
Security auto-fix workflow also runs weekly or manually on the default branch.
It applies compatible lockfile fixes without `--force`, reports remaining npm
audit findings, and opens or updates a pull request only after the candidate
passes `npm ci` and the existing VS Code extension tests on Linux and Windows
with both the minimum supported and latest stable VS Code.
When no lockfile update is needed, it tests the unchanged base on both platforms
before closing an obsolete auto-fix pull request and deleting its branch.
Pull requests, including Dependabot updates, run the same tests. Nothing is
automatically merged.

The extension-host test exercises copying editor selections to the clipboard.
It does not cover every GUI interaction or guarantee extension functionality.
Reviewers should inspect the changes and remaining Dependabot alerts. GitHub
Actions must be allowed to create pull requests; a pull request created with
`GITHUB_TOKEN` does not automatically trigger another workflow run. The two
platform checks performed before creation are recorded in the originating
workflow run. If the default branch changes during validation, rerun the
workflow.

To verify an existing PR without running the audit or changing a PR, dispatch
the workflow from the default branch with `mode=verify-pr`, `pr_number`, and
the full current `head_sha`. The workflow checks the PR identity, tests that
head on Windows and Linux with both VS Code versions without persisted checkout
credentials, and fails if either test fails or the head or base changes before
the final check. The run
summary records both SHAs. Recheck them before relying on the result: the PR
may change after the run. This tests the PR head, not its merge commit, and a
manual run is not a PR status check or a replacement for required checks.

For local Linux testing, `scripts/security-auto-fix.sh` requires Node.js, npm
and `xvfb-run`. It updates the lockfile and propagates install and test failures.
