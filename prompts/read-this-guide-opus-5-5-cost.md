---
title: "Read this guide: https://claude.dev/blog/what-a-task-costs-on-opus-5-5/"
url: https://x.com/Voxyz_ai/status/2103552376380457454
---

Read this guide: https://claude.dev/blog/what-a-task-costs-on-opus-5-5/

Then review my Claude Code setup against it: my user and project settings, the subagents in ~/.claude/agents and .claude/agents, CLAUDE.md, and the MCP servers I have connected. Find three kinds of problems:
1. A default effort that doesn't fit the work. Use the guide's ladder: low for mechanical edits, medium for well-scoped daily work, high when medium stalls, and xhigh or max only for work where a gain was measured. Flag a default of xhigh or max, or a level I picked for Opus 5. Then look at this project's code and recent commits and tell me which kinds of work here fit which level.
2. Subagents that only search, read logs or run tests but set no model, so they run on my main model.
3. Setup that makes every turn cost more: MCP servers I don't use, or a CLAUDE.md well over 200 lines.

For each issue, quote the setting or line, explain what it costs, and suggest the smallest change. Also tell me which three things to check in /usage at the end of a task.

Show me the recommendations first. Don't change anything yet.
