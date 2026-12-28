---
title: "Audit all agent-facing text and docs in this repo"
url: https://x.com/Voxyz_ai/status/2131373441362067825
---

Audit all agent-facing text and docs in this repo (AGENTS.md, CLAUDE.md, skills, cursor/editor rules, plans, archives, and markdown docs). Replace as much prose as possible with executable code, types, lints, and tests, then prove empirically what text actually earns its context window.

1. Inventory and classify every markdown/rule/skill file (file count, LOC, bytes, last-modified date, and incoming references) into four buckets:
 - Dead plans, archives, and committed PR screenshots: verify no unshipped work is missing from the issue tracker, then delete (git history is the archive).
 - Restates code, types, schemas, or how a feature works: delete. Code and tests own feature behavior.
 - Mechanically enforceable: convert into a type, linter, AST rule (ESLint / ast-grep / Biome), or CI test first, then delete the prose.
 - Irreducible keep candidates: only (a) unlintable taste/design/copy rules, (b) non-obvious traps or "why" decisions (ADRs), and (c) external ops/infra boundaries outside the repo.

2. Enforce first, then prune and stop future bloat:
 - Ship the new lints/AST rules/tests first so rules stay enforced deterministically.
 - Delete dead plans, archives, and superseded prose.
 - Shrink the root instruction file into a thin router using concrete high-trigger pointers (name exact rules, helper names, and pitfalls; avoid vague generic labels, which waste tokens and lower accuracy). Ensure every surviving vocabulary/rule doc is actually linked.
 - Remove any agent instructions that tell models to write living plan files in git or append per-PR feature summaries to docs. Add a CI check blocking new tracked plan/archive folders.

3. Run a blinded context ablation on the remaining instructions:
 - Pick 1 to 2 representative real tasks from this repo with automated checks and an objective rubric.
 - Pre-register a prune rule before running (e.g., drop the larger text set unless its median beats the smaller set by at least 2 points).
 - Export clean, zero-history snapshots (strip .git, branch names, and SHAs) that differ ONLY in the text under test:
 - A: full current instructions/docs
 - B: pruned/domain-only instructions
 - C: minimal root instructions only
 - Run 3 fresh isolated replicates per condition.
 - Grade using automated repo probes (lints, types, policy checks) + a separate-family blinded judge that sees only neutrally labeled diffs/artifacts.
 - Audit transcripts to verify which files were actually opened vs sitting unused in context.

4. Deliver a before/after report (LOC, files, bytes, scorecard, unopened docs, token impact). Delete anything that fails the prune rule, and turn recurring failure modes into tests or lints, never new prose.
