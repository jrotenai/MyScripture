"""Parse the World English Bible USFX into per-book JSON.

Output
  app/data/text/<BOOK>.json  {"id":..,"ch":[ [block,...], ... ]}
     block = [kind, item, item, ...]; kind in p q1 q2 q3 d ms b
     item  = int (verse number starts here) | str (text) | {"f": footnote}
  app/data/verses.json  one array, a record per line: ["GEN.1.1","plain text"]
  app/data/books.json   metadata + verse counts + canon profiles
"""
import json, re, os, sys, html
sys.path.insert(0, os.path.dirname(__file__))
from content_books import B, CANONS

SRC = os.path.join(os.path.dirname(__file__), "src/open-bibles/eng-web.usfx.xml")
OUT = os.path.join(os.path.dirname(__file__), "../app/data")
s = open(SRC, encoding="utf-8").read()

TOK = re.compile(r"<(/?)([a-zA-Z0-9]+)((?:\s+[a-z]+=\"[^\"]*\")*)\s*(/?)>|([^<]+)", re.S)

def attrs(a):
    return dict(re.findall(r'([a-z]+)="([^"]*)"', a or ""))

books_meta = {b["id"]: b for b in B}
all_verses = []
counts = {}

for m in re.finditer(r'<book id="([A-Z0-9]+)">(.*?)</book>', s, re.S):
    bid, body = m.group(1), m.group(2)
    if bid not in books_meta:
        continue
    chapters = []          # list of block lists
    block = None
    cur_ch = None
    cur_v = None
    vtext = {}             # (c,v) -> text
    skip = 0               # depth inside ignored elements
    foot = None            # collecting footnote text
    stack = []

    def add_text(t):
        global block
        if block is None:
            return
        if block and isinstance(block[-1], str) and len(block) > 1:
            block[-1] += t
        else:
            block.append(t)

    for tm in TOK.finditer(body):
        close, tag, a, selfclose, text = tm.groups()
        if text is not None:
            if skip:
                continue
            t = html.unescape(text)
            if foot is not None:
                foot.append(t); continue
            if block is None or cur_ch is None:
                continue
            t = re.sub(r"\s+", " ", t)
            if block[-1:] and isinstance(block[-1], str) and len(block) > 1:
                block[-1] += t
            else:
                block.append(t)
            if cur_v is not None and block[0] not in ("d", "ms"):
                vtext[(cur_ch, cur_v)] = vtext.get((cur_ch, cur_v), "") + t
            continue
        at = attrs(a)
        if tag in ("id", "h", "toc", "ide", "cl", "languageCode", "x", "fr", "cp", "vp"):
            if tag in ("x",) or (not selfclose and tag in ("id","h","toc","cl","fr","cp","vp")):
                if close: skip -= 1
                elif not selfclose: skip += 1
            continue
        if tag == "f":
            if close:
                note = re.sub(r"\s+", " ", "".join(foot)).strip()
                if block is not None and note:
                    block.append({"f": note})
                foot = None
            elif not selfclose:
                foot = []
            continue
        if foot is not None:
            continue
        if tag == "c" and selfclose:
            cur_ch = int(at["id"]); cur_v = None
            chapters.append([])
            block = None
            continue
        if cur_ch is None:
            continue  # book title material before chapter 1
        if tag in ("p", "q", "d", "b") and not close:
            kind = tag
            if tag == "q": kind = "q" + at.get("level", "1")
            if tag == "p":
                sfm = at.get("sfm", "")
                if sfm in ("ms", "s", "mr", "s1", "s2"): kind = "ms"
                elif sfm in ("mt",): kind = "ms"
            block = [kind]
            chapters[-1].append(block)
            if selfclose or tag == "b":
                block = None
            continue
        if tag in ("p", "q", "d") and close:
            block = None
            continue
        if tag == "v" and selfclose:
            vid = at["id"]
            try:
                cur_v = int(re.match(r"\d+", vid).group())
            except Exception:
                continue
            if block is None:
                block = ["p"]; chapters[-1].append(block)
            block.append(cur_v)
            continue
        if tag == "ve":
            continue
        # inline tags (wj, add, qs, k, it, bk, ...) -> keep their text, ignore markup
    # tidy: strip whitespace at block edges, drop empty blocks
    for ch in chapters:
        for bl in ch:
            for i in range(1, len(bl)):
                if isinstance(bl[i], str):
                    bl[i] = re.sub(r"\s+", " ", bl[i])
            if len(bl) > 1 and isinstance(bl[1], str): bl[1] = bl[1].lstrip()
            if len(bl) > 1 and isinstance(bl[-1], str): bl[-1] = bl[-1].rstrip()
        ch[:] = [bl for bl in ch if len(bl) > 1 and not (len(bl) == 2 and bl[1] == "") or bl[0] == "b"]
    json.dump({"id": bid, "ch": chapters}, open(f"{OUT}/text/{bid}.json", "w", encoding="utf-8"),
              ensure_ascii=False, separators=(",", ":"))
    vc = []
    for (c, v), t in sorted(vtext.items()):
        all_verses.append([f"{bid}.{c}.{v}", re.sub(r"\s+", " ", t).strip()])
    for ci in range(len(chapters)):
        vs = [v for (c, v) in vtext if c == ci + 1]
        vc.append(max(vs) if vs else 0)
    counts[bid] = vc

with open(f"{OUT}/verses.json", "w", encoding="utf-8") as f:
    f.write("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in all_verses) + "\n]\n")

books = []
for b in B:
    d = dict(b); d["vc"] = counts.get(b["id"], [])
    books.append(d)
missing = [b["id"] for b in B if b["id"] not in counts]
json.dump({"translation": {
              "id": "WEB", "name": "World English Bible", "license": "Public domain",
              "source": "eBible.org USFX via github.com/seven1m/open-bibles",
              "note": "The World English Bible (WEB) is a modern English translation in the public domain, updated from the American Standard Version of 1901. Its New Testament follows the Majority (Byzantine) Greek text, and it writes God's name in the Old Testament as 'Yahweh' where many Bibles print 'the LORD'. The text is stored separately from all notes and AI content, so other translations can be added alongside it."},
           "books": books, "canons": CANONS},
          open(f"{OUT}/books.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("books", len(counts), "verses", len(all_verses), "missing", missing)
