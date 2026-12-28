---
title: "trace what happens in this app the second a deploy sends SIGTERM"
url: https://x.com/MohakBajaj5/status/2136382024520966239
---

trace what happens in this app the second a deploy sends SIGTERM. check every http server, worker and open connection: do new requests stop, do in-flight requests finish, do running jobs checkpoint or requeue, and do db pools flush before exit? wire up graceful shutdown with a hard drain timeout, then add a test that sends SIGTERM mid-request and checks the response finishes with no partial state.
