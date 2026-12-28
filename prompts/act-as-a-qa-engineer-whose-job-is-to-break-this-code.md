---
title: "4. Instead of \"add tests\":"
url: https://x.com/LDT0545/status/2131534113051959442
---

Act as a QA engineer whose job is to break this code.

Read the function and list every way it could fail: bad inputs, empty values, edge cases, wrong types, network errors, race conditions, whatever applies.

Rank them by how likely they are to happen in real use. Then write tests for the top 5, using the test framework this project already uses. Run them and show me which ones fail.

Don't fix the code yet. Just give me the failures and your suggested fix for each one.
