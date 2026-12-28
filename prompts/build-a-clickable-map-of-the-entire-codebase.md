---
title: "Build a clickable map of the entire codebase"
url: https://x.com/Voxyz_ai/status/2091603028734279760
---

/goal Analyze the current codebase and generate an interactive code map that opens directly in a browser.

The map should include:

→ Major modules, services, databases, and external dependencies
→ Calls and data flows between modules
→ The 3–5 most important end-to-end flows
→ The tests and source evidence behind each module

Clicking any module should show its role, upstream callers, dependencies, downstream impact, and related tests.

Keep the first screen to no more than 20 primary nodes. Group lower-level files under their parent modules so the map doesn’t turn into a tangled mess.

Output:

→ docs/codemap/codemap.html
→ docs/codemap/codemap.json
→ docs/codemap/codemap.lock

When finished, open the map and verify that every path, node, and flow matches the current codebase.
