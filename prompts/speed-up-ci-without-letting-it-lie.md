---
title: "Speed up CI without letting it lie, then watch it with zero tokens"
url: https://x.com/Voxyz_ai/status/2131509333305483642
---

/persistent Make this repo's CI as fast as possible without letting it lie. Target: a PR gets its result in under 1 minute at the median and under 2 at p95.
→ Full suite still runs before main
→ Never hide failures: zero retries, wider timeouts or skipped tests
→ Never check less: lint and required checks stay or grow
Pull the last 150 runs and fix the biggest time bucket first. Then keep watching the next CI runs.
→ What to check: job times and pass or fail
→ What to do when something changes: fix the slowest or failing job
→ When to stop: the targets hold for 3 runs in a row
Finish with: p50 and p95 before and after, and every change you made.

While the app shows Resting, it uses zero model tokens. It spends tokens only when it wakes up to check and act.
