# copyparty

## Documentation

- [copyparty README](https://github.com/9001/copyparty#readme) — the full upstream manual, including every configuration option.
- [Accounts and volumes](https://github.com/9001/copyparty#accounts-and-volumes) — how copyparty's permission model works, if you want to add more users.

## What you get on StartOS

One address, the **Web UI**, serves both the browser interface and WebDAV, so anything that can mount a network drive reaches the same files as your browser does.

Everything you upload lands in one folder on your server, and StartOS backs it up along with copyparty's search index and the salts that keep your password and any links you have shared working after a restore. Because that folder is the backup, it is as large as what you store — plan the drive you back up to accordingly.

Three settings are yours to make: the admin password, whether visitors can browse and download without signing in, and whether you can create share links. Everything else copyparty can be told to do is configured for you.

## Getting set up

1. StartOS shows a task asking you to set an admin password. copyparty will not start until you do.
2. Run the **Set Admin Password** action. It generates a strong password and shows it to you once. **Copy it into your password manager now.** You can re-run the action later if you lose it, but that replaces the old password.
3. Start copyparty, then open the **Web UI** and sign in. The Web UI asks only for the password.

## Using copyparty

### Web interface

Drag files onto the page to upload them. Large uploads show per-chunk progress and survive a closed laptop lid or a dropped connection — reopen the page and they continue.

The magnifying glass searches by name, and also by media tag once copyparty has finished indexing. A first index of a large folder takes a while; it runs in the background and search improves as it goes.

### Connecting as a network drive

copyparty serves WebDAV on the same address as the web interface, so you can mount it as a drive:

- **Windows** — File Explorer, right-click _This PC_ → _Map network drive_, and enter your copyparty address.
- **macOS** — Finder, _Go_ → _Connect to Server_, and enter your copyparty address.
- **Linux** — in most file managers, _Other Locations_ → _Connect to Server_, prefixing the address with `davs://`.

Sign in with `admin` and your admin password.

### Actions

**Set Admin Password** — generates a new random password. Use it the first time, and any time you want to rotate the credential. Once a password exists, StartOS asks you to confirm before replacing it. The old password stops working after copyparty restarts. Existing signed-in browser sessions remain active.

**Public Access** — off by default. Turn it on to let anyone who can reach your copyparty address browse and download files from its own storage without signing in. This setting does not apply to shared volumes.

**Share Links** — off by default. Turn it on to share particular files or folders without opening up everything: in the web interface, select what you want (or open a folder) and click **share** at the bottom right. Each link can have a password, an expiry, and permission for visitors to upload, and anyone with the link can open it without signing in. Turning the action off disables every link; turning it back on restores them.

If you previously enabled sharing in a custom `.conf` file, remove its `shr:` option before using **Share Links**. Otherwise sharing stays enabled even when the action is off, and the form does not show that custom setting.

### Shared volumes

StartOS shared volumes let copyparty work with files that live outside it — a folder other services also use, an external drive, or a network share. Give copyparty access to a volume under **Shared Volumes** in StartOS, choosing read-only or read/write, and copyparty restarts with the volume as a folder of the same name at the top of its file list. (Some names, including those starting with `.` or exactly `shares`, use a cleaned-up name with the volume's ID added.)

- **Read-only** lets you browse, search, stream and download the files.
- **Read/write** also lets you upload new files, from the web interface or a network drive. They go into the volume itself, so every other service with access to it sees them. Uploading a file with the same name as one already there keeps both: the new one gets a different name.

copyparty can't delete, rename, move or edit anything in a shared volume, or undo an upload there. Other services can write to a shared volume, and these limits keep copyparty from wiping a volume or exposing files outside it. Manage those files from another service or device with access to the volume.

Only the admin account can open shared volumes. **Public Access** does not apply to them, and **Share Links** can't share anything inside them.

A shared volume is not shown if its folder name conflicts with a file or folder you already have, or with the folder copyparty uses for share links. Change one of the names and restart copyparty. The **Shared Volumes** health check lists those conflicts and offline volumes. If it says a volume name is too long, shorten the name in StartOS.

When you rename a volume in StartOS, its folder in copyparty is renamed too. To resume an unfinished upload after a rename, open the new folder and select the same file again.

**Backups of copyparty do not include shared volumes.** Back them up separately in StartOS.

Avoid defining a folder in a custom `.conf` file with the same name as a shared volume: copyparty refuses to start when two folders share a name.

On shared volumes, copyparty opens HTML, SVG and Markdown as files instead of rendering them as pages. Open README files directly; folder listings do not embed them.

The first time you add a large volume, copyparty indexes every file in it. On a big network share this can take a long time, and uploads to that volume wait until it finishes.

### Custom settings and more accounts

The package sets up one `admin` account and a handful of settings, and those are all it manages. Anything else copyparty can do is possible but manual: put another file ending in `.conf` next to the one StartOS writes, in copyparty's config folder on the server, which you reach over SSH rather than from the StartOS interface. Name it so it sorts after `00-startos.conf` — `99-custom.conf`, say — and copyparty loads it alongside. Leave `00-startos.conf` itself alone; StartOS rewrites it.

Your file can add folders, but it can't redefine a folder the package already declares. In particular, don't copy `00-startos.conf` as a starting point: copyparty refuses to start when two files both define the `[/]` folder. That also means an account you add can't be given access to your main files — give it a folder of its own instead, such as `[/bob]` stored at `/w/bob`. Options in a `[global]` section merge with the package's settings.

The [upstream accounts documentation](https://github.com/9001/copyparty#accounts-and-volumes) covers the syntax. If copyparty won't start after a change, its log names the line it rejected.
