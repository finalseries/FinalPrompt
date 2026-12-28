---
title: "Diagnose and optimize my Mac within safe limits for an everyday user"
url: https://x.com/cyrilXBT/status/2130648932166566133
---

Diagnose and optimize my Mac within safe limits for an everyday user.

Start in READ ONLY mode. Do NOT change anything without my explicit approval.

First, tell me my Mac model, chip (Apple Silicon or Intel), RAM and macOS version, and tailor everything to that.

Analyze these 6 areas:

1. HARDWARE AND PERFORMANCE
Memory pressure (memory_pressure, vm_stat), swap usage, CPU and GPU heavy processes, thermal state, SSD health (diskutil info), and on laptops, battery health and cycle count (system_profiler SPPowerDataType).

2. NETWORK
Wi-Fi signal and link speed, responsiveness and bufferbloat (networkQuality), DNS latency, VPN or proxy slowdowns, and apps using bandwidth in the background.

3. SAFARI AND CHROME
Memory use per tab and extension, unused extensions, oversized caches, and helper processes running in the background.

4. LOGIN ITEMS AND BACKGROUND TASKS
Everything in Login Items and "Allow in the Background," plus LaunchAgents and LaunchDaemons. Classify each as keep, review or safe to disable. Tell me which app each one belongs to.

5. STORAGE
Large caches, old iOS backups, Downloads clutter, Time Machine local snapshots (tmutil listlocalsnapshots /) and anything taking unusual space.

6. SYSTEM SERVICES
Spotlight indexing loops, iCloud sync stuck in a loop, kernel_task spikes, and anything restarting over and over in the logs.

STRICT SAFETY RULES:

• Never disable System Integrity Protection, Gatekeeper, FileVault, XProtect or the firewall.
• Never turn off macOS security updates.
• Never delete personal files, photos, Keychain items, cookies or login sessions.
• Never run sudo commands without showing me the exact command and why.
• Confirm I have a recent Time Machine backup before making any change.
• Write down every change so it can be undone, with exact undo steps.
• Benchmark before and after under the same conditions.
• No risky tweaks: no terminal hacks that disable core macOS features.

First, give me a diagnostic report with recommendations sorted into:

1. Low risk changes
2. Changes that need my confirmation
3. Things I should do manually in System Settings

Then STOP and wait for my approval before doing anything.
