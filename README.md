# Scripture

A Bible reading and research app: read any book with a study panel for each verse, search the text and research data, follow typed and sourced connections between passages, and explore people, places, a timeline, Hebrew and Greek words, manuscripts, canons and themes. It runs entirely in the browser as static files. There is no server and no build step at runtime.

> **Translation notice.** The Bible text is the **World English Bible** (public domain), used for development. It is **not** the NRSVue. The text is stored in per-book files (`app/data/text/`), so a licensed translation can replace it later.

## Running it

- **Hosted:** pushing to `main` deploys `app/` to GitHub Pages (see `.github/workflows/pages.yml`). Turn it on once under *Settings → Pages → Source: GitHub Actions*.
- **Locally:** `cd app && python3 -m http.server 8000`, then open http://localhost:8000.

### Outside claude.ai
- **AI features need Claude.** "Plain English" and "TL;DR" for chapters, study notes, "Ask anything", semantic search and AI concept tracing only work when the app is opened as a Claude artifact. Elsewhere they show a notice. Sample explanations for Genesis 1, Psalm 23 and John 1 are built in.
- **The library stays in this browser.** Bookmarks, highlights, notes, collections and plans are saved in `localStorage` and are not synced. Use *Library → Export* to keep a copy.
- **Everything else works as normal.**

## Content types
| Kind | Where | Status |
|---|---|---|
| Bible text | `app/data/text`, `verses.json` | World English Bible, public domain |
| Hebrew/Greek words, lexicon, concordance | `app/data/orig`, `lex`, `conc` | STEPBible data, CC BY 4.0 |
| Community cross-references | `app/data/xref` | OpenBible.info, CC BY; votes, not scholarly claims |
| People, places, coordinates | `people.json`, `places.json`, `ents/` | Theographic Bible Metadata, CC BY-SA 4.0; dictionary text from Easton's (1897, public domain) |
| Basemap | `basemap.json` | Natural Earth, public domain |
| Connections, themes, timeline, manuscripts, variants, book metadata | `build/content_*.py` → `app/data/*.json` | **Editorial, drafted with AI assistance, not yet reviewed by scholars** |
| Plain English / TL;DR samples | `build/content_explain.py` | AI-generated, labelled in the app, not a translation |

## Rebuilding the data
The `build/` scripts turn the source datasets into the JSON under `app/data/`. They expect the sources cloned into `build/src/` (not committed). The sources are seven1m/open-bibles (`eng-web.usfx.xml`), scrollmapper/bible_databases (cross-references), STEPBible-Data (TAHOT, TAGNT, TBESH, TBESG), robertrouse/theographic-bible-metadata and Natural Earth.

```
python3 build/build_text.py && python3 build/build_xref.py && python3 build/build_orig.py \
  && python3 build/build_explore.py && python3 build/build_content.py
```

## Licences
- **App code:** © the author.
- **Data derived from CC BY-SA sources** (people and places): CC BY-SA 4.0.
- **Other datasets:** keep the licences listed above. Attribution also appears in the app footer.
