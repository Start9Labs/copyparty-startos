"""Repoints copyparty share links when shared-volume folders move.

argv[1] is JSON: {"db": path, "moves": {old folder: new folder}, "served": [folder]}.
A link under an old folder moves to its new one. A link under a served folder
that no old folder owns predates that volume and is detached, so it never
opens the volume's files.
"""

import json
import os
import sqlite3
import sys

DETACHED = ".startos-detached/"

args = json.loads(sys.argv[1])
moves = args["moves"]
served = set(args["served"])

if not os.path.exists(args["db"]):
    sys.exit(0)


def owner(vp):
    for old in moves:
        if vp == old or vp.startswith(old + "/"):
            return old
    return None


db = sqlite3.connect(args["db"])
with db:
    for key, vp in db.execute("select k, vp from sh").fetchall():
        old = owner(vp)
        if old is not None:
            new = moves[old] + vp[len(old) :]
        elif vp.split("/", 1)[0] in served:
            new = DETACHED + vp
        else:
            continue
        if new != vp:
            db.execute("update sh set vp = ? where k = ?", (new, key))
            print("share link %s: %r -> %r" % (key, vp, new))
db.close()
