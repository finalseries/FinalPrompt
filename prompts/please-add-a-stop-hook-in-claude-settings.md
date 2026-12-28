---
title: "Please add a Stop hook in .claude/settings.json that runs our quick tests, types and lint checks whenever you attempt to complete."
url: https://x.com/addyosmani/status/2134453729986560380
---

Please add a Stop hook in .claude/settings.json that runs our quick tests, types and lint checks whenever you attempt to complete. Please output errors to stderr and return an exit code of 2 when they fail. The checks should run for under a minute, not be run if no code was changed and not be run more than three times in a row. Then, please intentionally break a test and show me that the hook sends you back to fix it.
