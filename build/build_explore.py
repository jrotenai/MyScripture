"""People, places and verse-entity index from Theographic Bible Metadata (CC BY-SA 4.0),
coordinates from OpenBible.info geocoding (via Theographic), descriptions from
Easton's Bible Dictionary (1897, public domain), basemap from Natural Earth (public domain).

Output
  app/data/people.json   [{id,name,g,aka,fa,mo,ch,sib,sp,n,refs,desc,amb}]
  app/data/places.json   [{id,name,lat,lon,type,note,n,refs,desc,amb,prec}]
  app/data/ents/<BOOK>.json {"c.v": [[people ids],[place ids]]}
  app/data/basemap.json  {"land":[[[lon,lat],...],...],"lakes":[...],"rivers":[...]}
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from content_books import B
HERE = os.path.dirname(__file__)
T = os.path.join(HERE, "src/theographic-bible-metadata/json")
OUT = os.path.join(HERE, "../app/data")
osis2id = {b["osis"]: b["id"] for b in B}
verses = {v["id"]: v["fields"] for v in json.load(open(f"{T}/verses.json"))}
def ref_of(rec):
    f = verses.get(rec)
    if not f: return None
    bk, c, v = f["osisRef"].split(".")
    return f"{osis2id.get(bk, bk)}.{c}.{v}"

people_raw = json.load(open(f"{T}/people.json"))
places_raw = json.load(open(f"{T}/places.json"))
pid = {p["id"]: p["fields"]["slug"] for p in people_raw}
lid = {p["id"]: p["fields"]["slug"] for p in places_raw}
def ids(lst, m): return [m[x] for x in (lst or []) if x in m]
def clean(t):
    if isinstance(t, list): t = " ".join(t)
    t = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", t or "")
    t = re.sub(r"\s+", " ", t.replace("\ufffd", " ")).strip()
    return (t[:900].rsplit(" ", 1)[0] + " …") if len(t) > 900 else t

order = {b["id"]: i for i, b in enumerate(B)}
def sortrefs(rs):
    def k(r):
        b, c, v = r.split("."); return (order.get(b, 999), int(c), int(v))
    return sorted(set(r for r in rs if r), key=k)

def bookcounts(refs):
    out = {}
    for r in refs: b = r.split(".")[0]; out[b] = out.get(b, 0) + 1
    return out

people = []
for p in people_raw:
    f = p["fields"]
    refs = sortrefs(ref_of(x) for x in f.get("verses", []))
    people.append(dict(id=f["slug"], name=f["name"], g=f.get("gender", "")[:1],
        aka=[a.strip() for a in re.split(r"[,;]", f["alsoCalled"])] if isinstance(f.get("alsoCalled"), str) else [pid.get(x, x) for x in (f.get("alsoCalled") or [])],
        fa=ids(f.get("father"), pid), mo=ids(f.get("mother"), pid), ch=ids(f.get("children"), pid),
        sib=ids(f.get("siblings"), pid), sp=ids(f.get("partners"), pid),
        n=len(refs), refs=refs[:2000], bc=bookcounts(refs), desc=clean(f.get("dictText") or f.get("dictionaryText") or ""),
        amb=bool(f.get("ambiguous"))))
people.sort(key=lambda x: -x["n"])

places = []
for p in places_raw:
    f = p["fields"]
    lat = f.get("openBibleLat") or f.get("latitude"); lon = f.get("openBibleLong") or f.get("longitude")
    refs = sortrefs(ref_of(x) for x in f.get("verses", []))
    places.append(dict(id=f["slug"], name=f.get("displayTitle") or f.get("kjvName"),
        lat=round(float(lat), 4) if lat else None, lon=round(float(lon), 4) if lon else None,
        type=f.get("featureType", "") or "", note=f.get("comment", "") or "",
        n=len(refs), refs=refs[:2000], bc=bookcounts(refs), desc=clean(f.get("dictText") or ""), amb=bool(f.get("ambiguous")),
        prec=f.get("precision", "") or ""))
places.sort(key=lambda x: -x["n"])

json.dump(people, open(f"{OUT}/people.json", "w"), ensure_ascii=False, separators=(",", ":"))
json.dump(places, open(f"{OUT}/places.json", "w"), ensure_ascii=False, separators=(",", ":"))

ents = {}
for rec, f in verses.items():
    r = ref_of(rec); bk, c, v = r.split(".")
    pp = ids(f.get("people"), pid); ll = ids(f.get("places"), lid)
    if pp or ll: ents.setdefault(bk, {})[f"{c}.{v}"] = [pp, ll]
os.makedirs(f"{OUT}/ents", exist_ok=True)
for bk, d in ents.items():
    json.dump(d, open(f"{OUT}/ents/{bk}.json", "w"), ensure_ascii=False, separators=(",", ":"))

# ---- basemap: clip to the biblical world
BB = (8, 14, 62, 46)  # lon0, lat0, lon1, lat1
def inside(pt): return BB[0]-6 <= pt[0] <= BB[2]+6 and BB[1]-6 <= pt[1] <= BB[3]+6
def simp(ring, step):
    out = []; last = None
    for x, y in ring:
        p = (round(x, 2), round(y, 2))
        if last is None or abs(p[0]-last[0]) + abs(p[1]-last[1]) >= step:
            out.append(list(p)); last = p
    return out
def rings(geo, step, poly=True):
    res = []
    for ft in geo["features"]:
        g = ft["geometry"]
        if not g: continue
        if g["type"] == "Polygon": parts = [g["coordinates"][0]]
        elif g["type"] == "MultiPolygon": parts = [pp[0] for pp in g["coordinates"]]
        elif g["type"] == "LineString": parts = [g["coordinates"]]
        elif g["type"] == "MultiLineString": parts = g["coordinates"]
        else: continue
        for r in parts:
            if any(inside(p) for p in r):
                s = simp(r, step)
                if len(s) > 2 or (not poly and len(s) > 1): res.append(s)
    return res
NE = os.path.join(HERE, "src/ne/geojson")
land = rings(json.load(open(f"{NE}/ne_50m_land.geojson")), 0.04)
lakes = [r for r in rings(json.load(open(f"{NE}/ne_10m_lakes.geojson")), 0.02) if len(r) > 4]
rivers = rings(json.load(open(f"{NE}/ne_50m_rivers_lake_centerlines.geojson")), 0.05, poly=False)
json.dump({"bbox": BB, "land": land, "lakes": lakes, "rivers": rivers,
           "source": "Natural Earth (public domain)"}, open(f"{OUT}/basemap.json", "w"), separators=(",", ":"))
print("people", len(people), "places", len(places), "with coords", sum(1 for p in places if p["lat"]),
      "ent books", len(ents), "land rings", len(land), "lakes", len(lakes), "rivers", len(rivers))
