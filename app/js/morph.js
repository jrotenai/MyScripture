// Decode STEPBible morphology codes into plain English (best effort; raw code is
// always shown alongside). Greek: Robinson-style codes; Hebrew: OpenScriptures-style.
const G = {
  pos: { N: "noun", V: "verb", A: "adjective", T: "article", P: "personal pronoun", R: "relative pronoun", D: "demonstrative pronoun", I: "interrogative pronoun", X: "indefinite pronoun", F: "reflexive pronoun", S: "possessive pronoun", C: "reciprocal pronoun", K: "correlative pronoun", Q: "correlative/interrogative" },
  word: { CONJ: "conjunction", PREP: "preposition", ADV: "adverb", PRT: "particle", INJ: "interjection", HEB: "Hebrew word (indeclinable)", ARAM: "Aramaic word (indeclinable)", COND: "conditional particle" },
  cas: { N: "nominative", G: "genitive", D: "dative", A: "accusative", V: "vocative" },
  num: { S: "singular", P: "plural" }, gen: { M: "masculine", F: "feminine", N: "neuter" },
  tense: { P: "present", I: "imperfect", F: "future", A: "aorist", R: "perfect", L: "pluperfect", "2A": "second aorist", "2R": "second perfect", "2F": "second future", "2L": "second pluperfect" },
  voice: { A: "active", M: "middle", P: "passive", E: "middle or passive", D: "middle deponent", O: "passive deponent", N: "middle or passive deponent" },
  mood: { I: "indicative", S: "subjunctive", O: "optative", M: "imperative", N: "infinitive", P: "participle" },
};
function greek(code) {
  const c = code.replace(/^G:/, "");
  const head = c.split("-")[0];
  if (G.word[head]) return G.word[head] + (c.includes("-") ? ` (${c.split("-").slice(1).join(" ")})` : "");
  const parts = c.split("-"); const pos = parts[0];
  if (pos === "V") {
    const m = (parts[1] || "").match(/^(2?[PIFARL])([AMPEDON])([ISOMNP])$/);
    const out = ["verb"];
    if (m) out.push(G.tense[m[1]] || m[1], G.voice[m[2]] || m[2], G.mood[m[3]] || m[3]);
    const rest = parts[2] || "";
    const pn = rest.match(/^([123])([SP])/); const cng = rest.match(/^([NGDAV])([SP])([MFN])/);
    if (pn) out.push(["", "1st", "2nd", "3rd"][+pn[1]] + " person", G.num[pn[2]]);
    else if (cng) out.push(G.cas[cng[1]], G.num[cng[2]], G.gen[cng[3]]);
    return out.filter(Boolean).join(", ");
  }
  const out = [G.pos[pos] || pos];
  for (const p of parts.slice(1)) {
    const m = p.match(/^([123])?([NGDAV])([SP])([MFN])?$/);
    if (m) { if (m[1]) out.push(["", "1st", "2nd", "3rd"][+m[1]] + " person"); out.push(G.cas[m[2]], G.num[m[3]]); if (m[4]) out.push(G.gen[m[4]]); }
    else if (p === "P" || p === "L" || p === "T" || p === "G") out.push(p === "P" ? "proper name" : p === "L" ? "location" : p === "T" ? "title" : "gentilic");
    else if (p === "C" || p === "S") out.push(p === "C" ? "comparative" : "superlative");
  }
  return out.filter(Boolean).join(", ");
}
const H = {
  pos: { A: "adjective", C: "conjunction", D: "adverb", N: "noun", P: "pronoun", R: "preposition", S: "suffix", T: "particle", V: "verb" },
  stemH: { q: "qal", N: "niphal", p: "piel", P: "pual", h: "hiphil", H: "hophal", t: "hithpael", o: "polel", O: "polal", r: "hithpolel", m: "poel", M: "poal", k: "palel", K: "pulal", Q: "qal passive", l: "pilpel", L: "polpal", f: "hithpalpel", D: "nithpael", j: "pealal", i: "pilel", u: "hothpaal", c: "tiphil", v: "hishtaphel", w: "nithpalel", y: "nithpoel", z: "hithpoel" },
  stemA: { q: "peal", Q: "peil", u: "hithpeel", p: "pael", P: "ithpaal", M: "hithpaal", a: "aphel", h: "haphel", s: "saphel", e: "shaphel", H: "hophal", i: "ithpeel", t: "hishtaphel", v: "ishtaphel", w: "hithaphel", o: "polel", z: "ithpoel", r: "hithpolel", f: "hithpalpel", b: "hephal", c: "tiphel", m: "poel", l: "palpel", L: "ithpalpel", O: "ithpolel", G: "ittaphal" },
  vt: { p: "perfect", q: "sequential perfect", i: "imperfect", w: "sequential imperfect (wayyiqtol)", h: "cohortative", j: "jussive", v: "imperative", r: "participle (active)", s: "participle (passive)", a: "infinitive absolute", c: "infinitive construct" },
  g: { m: "masculine", f: "feminine", c: "common", b: "both" }, n: { s: "singular", p: "plural", d: "dual" }, st: { a: "absolute", c: "construct", d: "determined" },
  nt: { c: "common", g: "gentilic", p: "proper name" },
  part: { a: "affirmation", d: "definite article", e: "exhortation", i: "interrogative", j: "interjection", m: "demonstrative", n: "negative", o: "direct object marker", r: "relative" },
  pt: { d: "demonstrative", f: "indefinite", i: "interrogative", p: "personal", r: "relative" },
};
function hseg(s, aram) {
  const p = s[0], r = s.slice(1);
  if (p === "V") {
    const stem = (aram ? H.stemA : H.stemH)[r[0]] || r[0];
    const out = ["verb", stem, H.vt[r[1]] || r[1]];
    const rest = r.slice(2);
    const m = rest.match(/^([123])?([mfcb])?([spd])?([acd])?/);
    if (m) { if (m[1]) out.push(["", "1st", "2nd", "3rd"][+m[1]] + " person"); if (m[2]) out.push(H.g[m[2]]); if (m[3]) out.push(H.n[m[3]]); if (m[4]) out.push(H.st[m[4]]); }
    return out.filter(Boolean).join(" ");
  }
  if (p === "N" || p === "A") {
    const out = [H.pos[p]]; let i = 0;
    if (p === "N" && H.nt[r[0]]) { out.push(H.nt[r[0]]); i = 1; } else if (p === "A" && /[acgo]/.test(r[0])) { i = 1; }
    const m = r.slice(i).match(/^([mfcb])?([spd])?([acd])?/);
    if (m) { if (m[1]) out.push(H.g[m[1]]); if (m[2]) out.push(H.n[m[2]]); if (m[3]) out.push(H.st[m[3]]); }
    return out.join(" ");
  }
  if (p === "T") return "particle: " + (H.part[r[0]] || r);
  if (p === "P") return (H.pt[r[0]] || "") + " pronoun";
  if (p === "S") { const m = r.match(/^[pdh]?([123])?([mfcb])?([spd])?/); return "suffix" + (r[0] === "d" ? " (directional he)" : r[0] === "h" ? " (paragogic he)" : r[0] === "n" ? " (paragogic nun)" : m && m[1] ? `: ${["", "1st", "2nd", "3rd"][+m[1]]} ${H.g[m[2]] || ""} ${H.n[m[3]] || ""}` : ""); }
  return H.pos[p] || s;
}
function hebrew(code) {
  const lang = code[0]; const body = code.slice(1);
  return body.split("/").map((s) => hseg(s, lang === "A")).join(" + ") + (lang === "A" ? " (Aramaic)" : "");
}
export function decode(code, strong = "") {
  if (!code) return "";
  const heb = strong ? strong[0] === "H" : /^[HA][A-Z]/.test(code) && !code.includes("-") && !G.word[code];
  try { return heb ? hebrew(code) : greek(code); } catch { return ""; }
}
