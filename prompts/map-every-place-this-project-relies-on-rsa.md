---
title: "Map every place this project relies on RSA, ECC or Diffie-Hellman"
url: https://x.com/Voxyz_ai/status/2128375843487408461
---

Read-only. Map every place this project relies on RSA, ECC or Diffie-Hellman: code, config, dependencies, key and cert files. Give each one a row: file:line, what it protects, post-quantum replacement (ML-KEM or ML-DSA), and 'swap now' or 'wait for library'. Put long-lived secrets first, since anything recorded today can be decrypted later. Flag SHA-1 and MD5 separately as old cleanup, and AES-128 as a move to AES-256. Last, list what lives outside the repo: CDN TLS, KMS, auth provider.
