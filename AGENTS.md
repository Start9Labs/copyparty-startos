# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **Keep the image running as root, or add a `chown` oneshot for the mounted volumes.** Under a non-root user copyparty does not fail: it writes its salts and filekeys to the ephemeral overlay, where they reset on every restart.
- **After changing the renderer in `startos/fileModels/copyparty.conf.ts`, read copyparty's startup log** — it prints the volume and permission table it parsed from the generated config.
- **When bumping the image, check `assets/sync-volume-state.py` against its config parser, shares schema and upload snapshot format.** Parked links depend on copyparty rejecting a NUL in `vp` before resolving the root volume.
- **Keep delete (`d`), move (`m`) and share links (`shr_who`) disabled on shared volumes.** copyparty has no volume-root deletion guard or enforced symlink boundary.
- **Keep the blocking `xbd` hook on shared volumes.** `no_db_ip` changes upload metadata, not Unpost authorization.
- **Keep volume source paths out of config lines.** The parser strips or expands characters that are legal in mount names.
- **Keep `no_readme` and `no_logues` even with `nohtml`.** Plain-text embedding still bypasses the filesystem guards.
