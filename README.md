<p align="center">
  <img src="icon.svg" alt="copyparty Logo" width="21%">
</p>

# copyparty on StartOS

> Everything not listed in this document should behave the same as upstream
> copyparty. If a feature, setting, or behavior is not mentioned here, the
> upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

[copyparty](https://github.com/9001/copyparty) is a file server with a browser UI, resumable chunked uploads, a media indexer, thumbnails and WebDAV, all from a single process. On StartOS its files and its server state live on separate volumes, the whole configuration is generated from three package-owned settings, and the single `admin` account is created by an action rather than by editing a config file.

- **Upstream repo:** <https://github.com/9001/copyparty>
- **Wrapper repo:** <https://github.com/Start9Labs/copyparty-startos>

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [Shared Volumes](#shared-volumes)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The upstream image is used unmodified, with its own entrypoint, and one subcontainer runs the service.

| Property      | Value                                                              |
| ------------- | ------------------------------------------------------------------ |
| Image         | `copyparty/ac`                                                     |
| Architectures | x86_64, aarch64                                                    |
| Entrypoint    | Upstream default                                                   |
| Runs as       | root — the image declares no `USER`                                |
| Subcontainer  | `copyparty-sub` — the `primary` daemon, and the one to `attach` to |

The `ac` edition bundles FFmpeg and Pillow, which is what makes image, video and audio thumbnails, audio transcoding and media-tag indexing work. The image ships no Mutagen despite upstream's edition table listing it, so tag reading falls back to FFprobe.

The entrypoint applies a bootstrap config baked into the image — `chdir: /w` and `no-crt` — and ends with `% /cfg`, which includes every `*.conf` file in that directory in alphabetical order. That include is what loads the package's own config, and it is also the escape hatch described under [File Models](#file-models).

The container runs as root and needs no ownership fixup for its mounts. `PYTHONUNBUFFERED=1` sends copyparty's log to the service log as it is written.

## Volume and Data Layout

Two volumes, split so the user's files stay separate from server state.

| Volume   | Mount Point | Purpose                                                            |
| -------- | ----------- | ------------------------------------------------------------------ |
| `data`   | `/w`        | The user's files — the single tree copyparty serves                |
| `config` | `/cfg`      | Generated config, salts, sessions, the search index and thumbnails |

`/cfg` is also `XDG_CONFIG_HOME` in the image, so copyparty's own runtime state lands under `/cfg/copyparty/` — the session database and the `ah-salt.txt`, `fk-salt.txt` and `dk-salt.txt` files that make stored passwords and shared file links reproducible across restarts.

The config sets `hist: /cfg/hists/`, which moves the search index and the thumbnail and transcode caches off the data volume. Upstream's default puts them in a `.hist` directory at the root of each volume, which here would mean server state sitting in among the user's own files.

The config also sets `df: 4`, reserving 4 GiB on the data volume; uploads are refused below that. Upstream reserves nothing.

## Shared Volumes

copyparty declares `sharedVolumes: true`, so the user can grant it StartOS shared volumes — internal folders, attached drives or network shares — read-only or read/write. Requires StartOS 0.4.3 or later.

- **Mount.** Copyparty mounts granted volumes read-only or writable as granted at `/mnt/volumes/<volume name>`. `main` reads the grants with `.const()`, so granting, revoking, renaming or changing access restarts copyparty. The package skips an offline volume or one whose name is too long for the mountpoint rather than failing startup.
- **Folder.** Each served volume appears at `/<volume name>`, beside the top-level folders of the `data` volume. Names containing a control character, `$`, `\`, two spaces before a `#`, leading or trailing whitespace, a leading `.`, or exactly `shares` use a cleaned-up name with the volume ID appended. If that alias collides with another grant's folder, it also gets a number.
- **Shadowing.** A volume is not shown if its folder would hide a `data` entry or coincide with a custom share-link root. The `Shared Volumes` health check names it. Change one of the names and restart copyparty.
- **Access.** Only `admin` gains access: `rw.a` (read, upload, see dotfiles, admin views) on a read/write grant, `r.a` on a read-only one. No grant includes delete or move. Public Access's anonymous read covers only the `data` volume. Every shared-volume section sets `shr_who: no`, so no share link can be created into a shared volume, and a share of a `data` folder never reaches one. Custom accounts get no access by default; giving one access requires a separate volume definition with its own source and permissions.
- **Why delete, move and share links are off.** copyparty can empty a volume before the kernel refuses to remove its mountpoint. Other services can also place symlinks in a shared volume; limiting access to the admin keeps unauthenticated readers out. The shared-volume sections keep `xvol` and `xdev` as filesystem guards, not a symlink boundary. `no_readme` and `no_logues` disable automatic embedding, which bypasses those guards.
- **Document serving.** `nohtml` serves HTML and SVG as text and disables Markdown previews on shared volumes. It implies `noscript` for file responses.
- **What read/write allows.** Admin can upload new files over the Web UI or WebDAV. Uploading a file that already exists saves the upload under a new name and leaves the original in place. Deleting, renaming, moving, editing a text file in the browser (`rw_edit` empty), appending (`apnd_who: no`) and undoing a finished upload (`no_db_ip` stores a placeholder uploader address, so unpost never matches) through copyparty are refused. One exception remains, kept for WebDAV clients that create an empty file before writing it: copyparty's `blank-wt` grace lets an upload replace a file that is empty and was modified in the last five minutes, so no content is lost; other services and devices with access to the volume can still do them. Other services granted the same volume see uploads immediately.
- **Config.** The `shared-volume-state` oneshot writes `/etc/startos-shared-volumes.conf` in the container. The volume sections use `/run/copyparty-shared-volumes/<volume id>` symlinks to the canonical mounts. The filesystem paths in the config need no environment expansion.
- **Index and unfinished uploads.** Both `hist` and `dbpath` are set to `/cfg/hists/shared-volumes/<volume id>`. The index, thumbnails and upload snapshot stay with the volume ID. At startup, the oneshot updates saved upload URLs in `up2k.snap` to the folder being served. `e2dsa` indexes and hashes every file on a newly granted volume; uploads to that volume wait until the scan finishes.
- **Stored share links.** Before serving share links, the oneshot records each shared volume's folder against its ID in copyparty's configured share database and, in the same transaction, moves any stored link into a shared volume to `.startos-unmounted\0/<id>/…`, which copyparty refuses. Such links exist only if created by an earlier build or a custom config. A link to deleted `data` files is moved to `.startos-detached\0/…` if a new shared volume takes the old folder name.

## File Models

One model, bound to `/cfg/00-startos.conf`, and every value in it except three is fixed.

| File              | Format                               | Modelled               | Written by                |
| ----------------- | ------------------------------------ | ---------------------- | ------------------------- |
| `00-startos.conf` | copyparty's own indented text format | Yes — `FileHelper.raw` | Install, and every action |

copyparty's config is a bespoke format, not YAML, despite the modeline upstream puts in its examples — so the model is a `FileHelper.raw` with a hand-written renderer and parser rather than a schema over a standard encoding.

**Enforced** — rewritten whenever the package writes the file: the global block (`http-only`, `xff-src`, `rproxy`, `xf-proto-fb`, `e2dsa`, `e2ts`, `ansi`, `name`, `hist`, `df`) and the single `/` volume pointing at `/w`, with `xvol` enabled. A hand edit to any of them is discarded on the next action.

**Yours:** the admin password, through Set Admin Password, anonymous read, through Public Access, and share links (`shr`), through Share Links. The password is stored in this file in cleartext — copyparty hashes account passwords only when `--ah-alg` is set, and the package leaves it unset — so the file is as sensitive as the credential, and rotating it means re-running the action rather than editing the file.

The `00-` prefix is load-bearing. Because the image's bootstrap includes every `*.conf` in `/cfg` alphabetically, a later filename such as `99-custom.conf` is loaded after this one and is never overwritten, which is how a user adds settings the package does not expose. Volumes can only be added: copyparty rejects a volume mounted twice (`multiple filesystem-paths mounted at [/]`, and the service won't start), so a custom file can't redeclare `[/]` or widen its `accs:`. An extra account gets access only through a volume of its own, while `[global]` options merge across files. Two properties of the format bite there and are both reported in the service log at startup: an inline comment needs _two_ spaces before its `#`, and an account with no matching entry in an `accs:` block silently has guest-level access rather than none.

## Dependencies

None.

## Network Access and Interfaces

One interface. copyparty serves its web UI and WebDAV from the same port, so both reach the user over the one address StartOS assigns.

| Interface | Id   | Type | Port | Description                                      |
| --------- | ---- | ---- | ---- | ------------------------------------------------ |
| Web UI    | `ui` | ui   | 3923 | The copyparty web interface, also serving WebDAV |

The port is bound on the `main` MultiHost and is not masked. The config sets `http-only`: TLS termination is StartOS's job, and leaving it on would make copyparty generate and serve its own self-signed certificate.

StartOS adds forwarded host, protocol and client-address headers when it proxies the interface. The generated config trusts those headers only from loopback and the StartOS bridge gateway, so copyparty recognizes the browser-facing HTTPS origin when checking login requests without trusting headers supplied by arbitrary LAN clients. The StartOS proxy replaces any client-supplied `X-Forwarded-For` with the single address it received the connection from, so `rproxy: -1` takes that entry as the client: access logs, rate limits and bans apply per client rather than to the proxy's address. Over plain HTTP the proxy sends no `X-Forwarded-Proto`, and `xf-proto-fb: http` supplies it.

## Installation and First-Run Flow

There is no first-run screen, and no account exists until you create one.

1. Install writes `/cfg/00-startos.conf` with an empty `[accounts]` block.
2. A `critical` task is raised pointing at Set Admin Password.
3. Running that action generates the credential, writes it into the config, and clears the task.

`critical` blocks the service from starting, so the window in which copyparty has no account is one in which it is not serving either. It is fail-closed in any case: with a config present and no accounts defined, nobody — including anonymous visitors — has any permission.

`main.ts` reads the config reactively, so every action takes effect on its own. Writing any value restarts the service; there is nothing to apply by hand.

## Actions

Three actions, all user-facing, matching the three decisions the package leaves open.

### Set Admin Password

Generates a new random password for the `admin` account. Run it when the install task prompts, and any time you need to rotate the credential.

- **What it changes:** the `[accounts]` block of `/cfg/00-startos.conf`.
- **Availability:** any status.
- **Confirmation:** none on the first run; once a password exists, StartOS asks for confirmation before replacing it.
- **Cost:** seconds, then a restart.
- **Repeat safety:** safe to re-run; the previous password stops working after copyparty restarts. Existing signed-in browser sessions remain active.
- **Outputs:** the new password, masked, copyable and shown once. The same password works for the Web UI and WebDAV; WebDAV's fixed `admin` username is documented in `instructions.md`.

### Public Access

Turns anonymous read on or off for copyparty's own storage. When on, anyone who can reach the address may browse and download those files without signing in.

- **What it changes:** the `accs:` block of the `/` volume — `A: admin` alone when off, plus `r: *` when on. This action never changes access to shared volumes.
- **Availability:** any status.
- **Cost:** seconds, then a restart.
- **Repeat safety:** idempotent and reversible; the form is pre-filled with the current value.

copyparty has no global public switch, so this one boolean is the package's own mapping onto its per-volume ACL model.

### Share Links

Turns copyparty's share links on or off. On, a signed-in user can create a link to chosen files or folders from the web UI's **share** button, with an optional password, expiry and upload permission; anyone with the link opens it without signing in. Off, the button is gone and existing links stop resolving.

- **What it changes:** `shr: /shares` in the `[global]` block, present when on. copyparty serves every share under that virtual folder and keeps them in `/cfg/copyparty/shares.db`, on the backed-up config volume, so links survive turning the action off and on again and a restore.
- **Custom config:** remove any `shr:` option from other `.conf` files before using this action. It manages only `00-startos.conf`; a `shr:` option in a custom file keeps sharing enabled when the action is off and is not reflected in the form.
- **Who can share:** copyparty's default `shr-who: auth`, any signed-in account — in practice `admin`, plus any account a custom config adds with access to a volume of its own. Never from a shared volume: those sections set `shr_who: no`.
- **Availability:** any status.
- **Cost:** seconds, then a restart.
- **Repeat safety:** idempotent and reversible; the form is pre-filled with the current value. A hand-added `shr:` line in `00-startos.conf` reads as on.

## Tasks

One task, raised at install, and it blocks the service until you clear it.

| Task               | Severity   | Raised when                          | Cleared when    |
| ------------------ | ---------- | ------------------------------------ | --------------- |
| Set Admin Password | `critical` | The config defines no admin password | The action runs |

The condition is re-evaluated on every init, so the task returns if the password is ever removed from the config by hand.

## Health Checks

The daemon's check, plus one for shared volumes.

| Check            | Displayed        | Method                                                      |
| ---------------- | ---------------- | ----------------------------------------------------------- |
| `primary`        | "Web Interface"  | `GET /` on the local port, 2xx required                     |
| `shared-volumes` | "Shared Volumes" | Present while any volume is granted; set once at each start |

Once the Web Interface is ready, `shared-volumes` lists the folders selected for serving and fails if a grant is offline, its name is too long to mount, or its folder name conflicts with an existing entry.

The status code carries the diagnosis, which is why the check asserts one rather than merely reaching the port. copyparty answers `/` with a login splash at 200 whether or not the caller is authenticated and whether or not public access is on, but returns **500** when it finds no `.conf` file in `/cfg` at all and trips its failsafe, denying every request rather than defaulting to open. A failing check therefore means the process is down, or up and refusing to serve — and the second case is recoverable by re-running Set Admin Password, which rewrites the config.

`/?h` and `/?hc` are deliberately not used: both answer 200 even with the failsafe tripped, so a check against either reports healthy on a service that is serving nothing.

## Backups and Restore

Both volumes are copied wholesale — there is no database to dump, since copyparty's state is plain files.

- **Included:** every file on `data`, the generated config, the salts and session database under `/cfg/copyparty/`, and the search index under `/cfg/hists/*/up2k.db`.
- **Excluded:** `hists/*/th` and `hists/*/ac` (and the same under `hists/shared-volumes/`), the thumbnail and audio-transcode caches, both regenerated on demand. The search index beside them is kept, because rebuilding it means a full rescan of the data volume.
- **Restore:** complete. The salts matter more than their size suggests — `ah-salt.txt` is what keeps stored passwords valid and `fk-salt.txt` what keeps previously shared file links resolving, so a restore without them would invalidate both.

Note the size implication: `data` is the whole file tree, so the backup is as large as what you have stored.

**Shared volumes are not in copyparty's backup.** Back them up separately in StartOS. The service backup keeps their search index and the default share database. Restoring a shared volume creates a new volume ID.

## Limitations and Differences

1. **Only the HTTP interface is published.** copyparty can also speak FTP, SFTP, TFTP and SMB. The package declares no interface for any of them, so enabling one in a custom config yields a port nothing routes to.
2. **Zeroconf discovery cannot work here.** mDNS and SSDP depend on LAN multicast, which does not usefully cross the StartOS container bridge.
3. **Uploads are refused when the data volume has less than 4 GiB free**, and are briefly refused at every startup while the index scan runs. Both come from settings the package turns on (`df`, `-e2dsa`/`-e2ts`) that upstream leaves off.
4. **The `admin` account is the only one the package manages.** Accounts added through a custom config are outside its reach: it will not create, rotate or report on them, and they can't be granted access to `[/]`, which only `00-startos.conf` declares.
5. **No riscv64 build.** x86_64 and aarch64 only.
6. **Shared volumes are admin-only, with no delete, move or share links.** Public Access and custom accounts don't reach them, and copyparty can only add files to them; see [Shared Volumes](#shared-volumes).

---

## Quick Reference for AI Consumers

```yaml
package_id: copyparty
image: copyparty/ac
architectures:
  - x86_64
  - aarch64
subcontainers:
  - copyparty-sub # the running daemon
volumes:
  data: /w
  config: /cfg
shared_volumes: /mnt/volumes/<name> # admin-only direct access
file_models:
  - /cfg/00-startos.conf
startos_managed_env_vars:
  - PYTHONUNBUFFERED
dependencies: []
interfaces:
  ui: { type: ui, port: 3923 } # web UI and WebDAV on the same port
actions:
  - set-admin-password
  - set-public-access
  - set-sharing
tasks:
  - { action: set-admin-password, severity: critical }
oneshots:
  - shared-volume-state # reconciles share links and unfinished uploads before startup
health_checks:
  - primary # the daemon's ready check, displayed "Web Interface"
  - shared-volumes # while any volume is granted
```
