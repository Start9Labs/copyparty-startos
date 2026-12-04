import argparse
import json
import os
import sqlite3
import sys
from contextlib import closing, redirect_stdout
from types import SimpleNamespace

from copyparty.__main__ import CFG_DEF, E, add_share, expand_cfg, init_E
from copyparty.util import absreal, relchk, undot

# copyparty rejects NUL before falling back to the root volume.
PARKED = ".startos-unmounted\0/"
DETACHED = ".startos-detached\0/"


def share_settings():
    init_E(E)
    if CFG_DEF:
        CFG_DEF[0] = absreal(CFG_DEF[0])
    argv = expand_cfg(["copyparty", "-c", "/z/initcfg"])
    parser = argparse.ArgumentParser(add_help=False)
    add_share(parser)
    parser.add_argument("--chdir")
    args, _ = parser.parse_known_args(argv[1:])
    if args.chdir:
        os.chdir(args.chdir)
    return args


def target(vpath, owners, folders, served):
    if vpath.startswith(PARKED):
        volume_id, sep, rest = vpath[len(PARKED) :].partition("/")
        return folders[volume_id] + sep + rest if volume_id in folders else vpath
    if relchk(vpath):
        return vpath

    normalized = undot(vpath)
    first, sep, rest = normalized.partition("/")
    owner = owners.get(first)
    if owner is None:
        return DETACHED + normalized if first in served else vpath
    folder = folders.get(owner, PARKED + owner)
    return folder + sep + rest if folder != first else vpath


def reconcile(db_path, folders):
    with closing(sqlite3.connect(db_path)) as db, db:
        db.execute("begin immediate")
        db.execute(
            "create table if not exists startos_share_folders "
            "(id text primary key, folder text not null unique)"
        )
        previous = dict(db.execute("select id, folder from startos_share_folders"))
        if previous == folders:
            return

        owners = {folder: volume_id for volume_id, folder in previous.items()}
        served = set(folders.values())
        for rowid, vpath in db.execute("select rowid, vp from sh").fetchall():
            new = target(vpath, owners, folders, served)
            if new != vpath:
                db.execute("update sh set vp = ? where rowid = ?", (new, rowid))

        # Share paths and their volume IDs survive a restart as one transaction.
        db.execute("delete from startos_share_folders")
        db.executemany("insert into startos_share_folders values (?, ?)", folders.items())


def sync(args, folders):
    try:
        size = os.path.getsize(args.shr_db)
    except FileNotFoundError:
        size = 0
    if not size:
        if not args.shr or not folders:
            return
        from copyparty.svchub import SvcHub

        SvcHub.setup_share_db(SimpleNamespace(args=args, log=print))
    reconcile(args.shr_db, folders)


def main():
    mounted = json.load(sys.stdin)
    with redirect_stdout(sys.stderr):
        args = share_settings()
        share_root = args.shr.strip("/")
        folders = {
            volume_id: name
            for volume_id, name in mounted.items()
            if name != share_root
        }
        sync(args, folders)
    print(json.dumps(list(folders)))


if __name__ == "__main__":
    main()
