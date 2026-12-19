"""STEPBible TAHOT/TAGNT/TBESH/TBESG (CC BY, STEPBible.org / Tyndale House) ->
  app/data/orig/<BOOK>.json  {"c.v": [[word, translit, gloss, strong, morph, flag], ...]}
     flag: "" normal | Hebrew: "Q" (qere read), "K" (ketiv)... | Greek: editions string when
           the word is NOT in every edition (e.g. "TR" for words only in the Textus Receptus)
  app/data/lex/H.json, G.json  {strong: [lemma, translit, morph, gloss, definition]}
  app/data/conc/<H|G><bucket>.json {strong: {"n":count, "r":[refs], "t":{gloss:count}}}
English versification is used (the TAHOT reference before any parenthesis).
"""
import os, re, json, glob, sys, html
sys.path.insert(0, os.path.dirname(__file__))
from content_books import B
HERE = os.path.dirname(__file__)
STEP = os.path.join(HERE, "src/step")
OUT = os.path.join(HERE, "../app/data")
step2id = {b["step"]: b["id"] for b in B}
ALL_ED = "NA28+NA27+Tyn+SBL+WH+Treg+TR+Byz"

orig = {}       # book -> {c.v: [...]}
conc = {}       # strong -> {"n", "r": set, "t": {}}

def addc(strong, ref, gloss):
    if not strong: return
    e = conc.setdefault(strong, {"n": 0, "r": [], "t": {}})
    e["n"] += 1
    if not e["r"] or e["r"][-1] != ref: e["r"].append(ref)
    g = re.sub(r"[\[\]<>\.,;:!?\"“”‘’]", "", gloss or "").strip().lower()
    if g: e["t"][g] = e["t"].get(g, 0) + 1

REF = re.compile(r"^([1-3]?[A-Z][a-z]{1,2})\.(\d+)\.(\d+)(?:\(\d+\.\d+\))?#\d+=(\S+)")
for f in sorted(glob.glob(os.path.join(STEP, "Translators Amalgamated OT+NT/TAHOT*.txt"))):
    for line in open(f, encoding="utf-8"):
        m = REF.match(line)
        if not m: continue
        bk, c, v, typ = m.groups()
        if bk not in step2id: continue
        col = line.rstrip("\n").split("\t")
        heb, tr, gl, ds, gram = col[1], col[2], col[3], col[4], col[5]
        main = re.search(r"\{(H\d+[A-Z]?)\}", ds)
        strong = main.group(1) if main else (re.findall(r"H\d+[A-Z]?", ds) or [""])[-1]
        if strong.startswith("H9"):  # STEP's 9000s are prefixes/particles; keep but fine
            pass
        flag = "" if typ.startswith("L") else typ
        bid = step2id[bk]; ref = f"{bid}.{c}.{v}"
        orig.setdefault(bid, {}).setdefault(f"{c}.{v}", []).append(
            [heb.replace("/", ""), tr, gl.replace("/", ""), strong, gram, flag])
        if not typ.startswith("K"):
            addc(strong, ref, gl.split("/")[-1])

for f in sorted(glob.glob(os.path.join(STEP, "Translators Amalgamated OT+NT/TAGNT*.txt"))):
    for line in open(f, encoding="utf-8"):
        m = REF.match(line)
        if not m: continue
        bk, c, v, typ = m.groups()
        if bk not in step2id: continue
        col = line.rstrip("\n").split("\t")
        gk = col[1]; mm = re.match(r"(.*?)\s*\((.*)\)\s*$", gk)
        word, tr = (mm.group(1), mm.group(2)) if mm else (gk, "")
        sg = col[3].split("=")
        strong, morph = sg[0], (sg[1] if len(sg) > 1 else "")
        ed = col[5].strip()
        flag = "" if ed == ALL_ED else ed
        bid = step2id[bk]; ref = f"{bid}.{c}.{v}"
        orig.setdefault(bid, {}).setdefault(f"{c}.{v}", []).append([word, tr, col[2], strong, morph, flag])
        if "NA28" in ed or "TR" in ed:
            addc(strong, ref, col[2])

os.makedirs(f"{OUT}/orig", exist_ok=True)
for bid, d in orig.items():
    json.dump(d, open(f"{OUT}/orig/{bid}.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

def clean(t):
    t = re.sub(r"<ref='[^']*'>", "", t).replace("</ref>", "")
    t = re.sub(r"<br\s*/?>", " ", t, flags=re.I)
    t = re.sub(r"<[^>]+>", "", t)
    t = html.unescape(t).replace("__", "")
    return re.sub(r"\s+", " ", t).strip()

for lang, pat in (("H", "TBESH"), ("G", "TBESG")):
    lex = {}
    for f in glob.glob(os.path.join(STEP, f"Lexicons/{pat}*.txt")):
        for line in open(f, encoding="utf-8"):
            col = line.rstrip("\n").split("\t")
            if len(col) < 8 or not re.match(rf"^{lang}\d", col[0]): continue
            ds = col[1].split("=")[0].strip()
            if not re.match(rf"^{lang}\d+[A-Za-z]?$", ds): continue
            d = clean(col[7])
            if len(d) > 1100: d = d[:1100].rsplit(" ", 1)[0] + " …"
            lex[ds] = [col[3], col[4], col[5], col[6], d]
    json.dump(lex, open(f"{OUT}/lex/{lang}.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(lang, "lexicon", len(lex))

buckets = {}
for s, e in conc.items():
    m = re.match(r"([HG])(\d+)", s)
    if not m: continue
    key = f"{m.group(1)}{int(m.group(2)) // 250}"
    t = dict(sorted(e["t"].items(), key=lambda x: -x[1])[:12])
    buckets.setdefault(key, {})[s] = {"n": e["n"], "r": e["r"], "t": t}
os.makedirs(f"{OUT}/conc", exist_ok=True)
for k, d in buckets.items():
    json.dump(d, open(f"{OUT}/conc/{k}.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
json.dump(sorted(buckets), open(f"{OUT}/conc/index.json", "w"))
print("books", len(orig), "strongs", len(conc), "buckets", len(buckets))
