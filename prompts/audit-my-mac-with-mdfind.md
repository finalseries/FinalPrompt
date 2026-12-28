---
title: "Audit my Mac with `mdfind`"
url: https://x.com/NicolasZu/status/2131267717785153752
---

Audit my Mac with `mdfind` to find which code/repo folders, worktrees, and AI coding app folders (Claude, Codex, T3 Code, Cursor, Antigravity, etc. — including heavy ones in ~/Library/Application Support) are actively being indexed by Spotlight. Skip hidden dotfiles already at 0, and show me the indexed file counts.

Then exclude the noisy folders via System Settings → Spotlight → Search Privacy (use Computer Use to do it if available; otherwise give me the exact paths to add). Do not rename folders to `.noindex` or use `.metadata_never_index`.

Finally, verify with `mdfind` that all excluded folders drop to 0 indexed files while `/Applications` stays searchable.
