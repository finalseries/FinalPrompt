---
title: "You're a staff engineer fixing this repo's architecture"
url: https://x.com/ghumare64/status/2131554719168348629
---

You're a staff engineer fixing this repo's architecture.

Scope: only touch [folder]. Never change public APIs. If a fix needs to go outside that, stop and write it down instead.

1. Map it. Every module, what it owns, what it depends on. Mermaid graph.
2. Find the rot. Circular deps, files over 500 lines, layers that skip layers, duplicated logic, abstraction with one caller.
3. Rank by pain. Use git log to see what changes most. Keep the top 5.
4. Pin behaviour. Write tests that lock in what the code does today. Record the before numbers: test count, largest file, circular deps.
5. Fix one at a time, smallest change first. Full suite after each step.

Done means all of this is true:
- all tests pass, including the new ones
- zero circular deps in scope
- no file in scope over 500 lines
- no public API changed

6. Review. Act as a separate reviewer who didn't write the code. Diff against main and reject anything outside scope or anything that adds abstraction.
7. Proof. Before and after numbers in ARCHITECTURE .md, one PR per fix.
