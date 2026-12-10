# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

**Start every task at the recipe index** — `../start-technologies/projects/start-sdk/docs/src/recipes.md`
(or <https://docs.start9.com/packaging/recipes.html>). It maps an intent ("prompt the user to create
admin credentials", "expose a web UI") to the constructs, the reference pages, and a named production
package to copy. Find the recipe before you read this package's neighbours: a package you reach by
grepping may be non-conformant, and the recipe outranks it.

Freshly scaffolded? Work the
[New Package Checklist](../start-technologies/projects/start-sdk/docs/src/new-package-checklist.md)
(or <https://docs.start9.com/packaging/new-package-checklist.html>) from top to bottom. It is a
guide page, not a file in this repo — read it, don't copy it in.

Keep `README.md` (technical reference for an AI support or administering agent) and
`instructions.md` (end-user docs) in sync with your changes. This file restates neither:
whoever changes the package has both, so it carries only what they don't — repo mechanics,
a change that looks right and is not, where the next thing gets added, a naming trap, a
build or test invocation particular to this repo.

**Fix a defect you spot rather than reporting it** — you have the package open and the
context to be sure. File **a GitHub issue on this repo** only when the call isn't yours to
make: you can't pin the cause down, two defensible fixes exist, or it's too large to ride on
the work in hand. An open issue is a report, not a queue — implement one when you're asked
to or when it's labelled `Approved`, then close it with `Closes #<n>`.

Don't record work in the repo instead: no `TODO.md`, no `NOTES.md`, no `PLAN.md`. What you
verified, tried, and decided belongs in the commit message and the PR body.

## This repo

- **Keep the image running as root, or add a `chown` oneshot for the mounted volumes.** Under a non-root user copyparty does not fail: it writes its salts and filekeys to the ephemeral overlay, where they reset on every restart.
- **After changing the renderer in `startos/fileModels/copyparty.conf.ts`, read copyparty's startup log** — it prints the volume and permission table it parsed from the generated config.
- **When bumping the image, check `assets/sync-volume-state.py` against its config parser, shares schema and upload snapshot format.** Parked links depend on copyparty rejecting a NUL in `vp` before resolving the root volume.
- **Never give a shared-volume section delete (`d`), move (`m`) or share links (drop `shr_who: no`).** copyparty empties a folder before removing it and follows symlinks another service can plant, so either one lets a writer to the volume wipe it or reach `/cfg` and `/w`.
- **Keep volume source paths out of config lines.** The parser strips or expands characters that are legal in mount names.
- **Keep `no_readme` and `no_logues` on generated shared-volume sections.** Automatic embedding bypasses the filesystem guards.
