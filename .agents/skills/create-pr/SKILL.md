---
name: create-pr
description: Create a GitHub pull request for the current project by delegating PR preparation and creation to a sub-agent, using an English or Korean template selected from repository context.
---

# Create PR

Create a pull request for the current repository when the user explicitly requests a PR or invokes `$create-pr`.

## Execution boundary

The **sub-agent must create the PR**. The parent agent may inspect the repository, gather context, run validation, and provide the sub-agent with a precise handoff, but must not call `gh pr create` itself.

Do not merge the PR, approve it, close it, or rewrite unrelated changes. Do not push to the default branch as part of PR creation. If the current changes are on the default branch, the sub-agent must create or use a feature branch before pushing.

## Workflow

1. Inspect the current branch, worktree, remote, base branch, commit range, and available validation commands. Identify the exact change scope and any user changes that must be preserved.
2. Run the relevant tests, build, and lint checks when available. Report failures accurately; do not claim a check passed without running it.
3. Classify the repository language using evidence such as `README.md`, `CONTRIBUTING.md`, existing PR/issue templates, and recent repository conventions:
   - Use the **English template** for an overseas or international open-source project.
   - Use the **Korean template** for a Korean project.
   - Prefer repository-local convention over assumptions based only on the implementation language or the author's name.
   - If the evidence is genuinely mixed and the choice would materially affect the PR, ask the user before delegating.
4. Read only the selected template: [English template](references/pr-template-en.md) or [Korean template](references/pr-template-ko.md). Fill every relevant section with facts from the diff and validation results; remove instructions and unused placeholders.
5. Delegate to a sub-agent with the repository path, base branch, selected template path, change summary, validation results, and explicit instruction to create the PR. The sub-agent may create a feature branch and push it, then must use `gh pr create` (or the repository's configured GitHub CLI path) to open the PR against the correct base branch.
6. Have the sub-agent return the PR URL, source and base branches, commit/validation summary, and any blocker. The parent agent reports that result without inventing missing details.

## PR content requirements

- Title is concise and follows the repository's existing convention when one is discoverable.
- Body explains the problem, the implemented change, scope/impact, and validation.
- Mention breaking changes, migration needs, screenshots, or follow-up work only when applicable.
- Never include secrets, tokens, `.env` contents, or fabricated issue numbers.

## References

Read only one template for each PR:

- International or overseas open-source repository: [references/pr-template-en.md](references/pr-template-en.md)
- Korean repository: [references/pr-template-ko.md](references/pr-template-ko.md)
