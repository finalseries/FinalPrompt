---
title: "Create a pre-commit hook that prevents files over 5,000 tokens"
url: https://x.com/mattpocockuk/status/2111708560715292675
---

Create a pre-commit hook that prevents files over 5,000 tokens. Tokens = bytes/4.

Run only on staged files. Ignore files which are not authored by agents, like lockfiles or codegen.

Provide explicit instructions on how to split files in the error message.
