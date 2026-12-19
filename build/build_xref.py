"""OpenBible.info cross references (CC BY) -> per-book JSON.

These links are community-voted and derived largely from the Treasury of
Scripture Knowledge. They carry NO relationship type; the app labels them
"Cross-reference (unclassified)" and shows the vote count as a rough measure
of agreement, never as proof of a relationship.

Output app/data/xref/<BOOK>.json  {"c.v": [["TGT.c.v" | "TGT.c.v-v2", votes], ...]}
"""
import sqlite3, glob, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from content_books import B
HERE = os.path.dirname(__file__)
OUT = os.path.join(HERE, "../app/data/xref")
ob = {b["ob"]: b["id"] for b in B}
MIN_VOTES, MAX_PER_VERSE = 4, 40
seen = {}
for f in sorted(glob.glob(os.path.join(HERE, "src/sm/formats/sqlite/extras/*.db"))):
    for fb, fc, fv, tb, tc, ts, te, votes in sqlite3.connect(f).execute(
            "select from_book,from_chapter,from_verse,to_book,to_chapter,to_verse_start,to_verse_end,votes from cross_references"):
        if fb not in ob or tb not in ob: continue
        tgt = f"{ob[tb]}.{tc}.{ts}" + (f"-{te}" if te and te != ts else "")
        k = (ob[fb], fc, fv, tgt)
        seen[k] = max(seen.get(k, -999), votes)
per = {}
for (bk, c, v, tgt), votes in seen.items():
    if votes < MIN_VOTES: continue
    per.setdefault(bk, {}).setdefault(f"{c}.{v}", []).append([tgt, votes])
n = 0
for bk, d in per.items():
    for k in d:
        d[k].sort(key=lambda x: -x[1]); d[k] = d[k][:MAX_PER_VERSE]; n += len(d[k])
    json.dump(d, open(f"{OUT}/{bk}.json", "w"), separators=(",", ":"))
print("unique", len(seen), "kept", n)
