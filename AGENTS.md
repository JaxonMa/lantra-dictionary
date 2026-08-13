# AGENTS.md

Flask + MongoDB Chinese dictionary app (Python 3.12, `pip install -r requirements.txt`). No tests, linter, or CI exist — verify changes by running the scripts / app manually.

## Data pipeline (order matters, all from repo root)

1. Raw data is NOT in the repo. Clone `git clone --depth 1 https://github.com/mapull/chinese-dictionary` and copy exactly these four files flat into `dictionary/chinese/` (placeholder file `put-raw-dictionary-files-here` marks the spot):
   - `character/char_base.json` → `char_base.json`
   - `character/char_detail.json` → `char_detail.json` (underscore — upstream matches `process_data.py`'s `DICTIONARY_PATH`; do NOT rename to hyphen)
   - `character/related.json` → `related.json`
   - `word/word.json` → `word.json`
   - Gotcha: upstream `char_base.json`/`char_detail.json` are comma-joined objects with no `[...]` wrapper, so `ijson.items(f, 'item')` fails with "trailing garbage". Wrap each in `[` + `]` (cat the file) to make a valid array before running `process_data.py`. `related.json`/`word.json` are already valid arrays.
2. `python process_data.py` — streams raw JSON with ijson, writes `processed/chinese/{char,word}.json` (generated dir, gitignored).
3. `python setupdb.py` — reads `processed/` files (crash if missing), optionally creates a Mongo user, inserts docs into `char`/`word` collections with indexes.
4. `python app.py` — dev server on `http://127.0.0.1:5000`.

## MongoDB gotchas

- `dictionary.py` hardcodes the database name `dictionary_chinese` (dictionary.py:42,51). The `MONGODB_DATABASE` env var is only honored by `setupdb.py` — changing it in `.env` breaks queries unless you also change `dictionary.py`.
- `setupdb.py:88` builds the authenticated URI hardcoded to `mongodb://user:pwd@localhost:27017/...?authSource=admin` — remote/other `MONGODB_URI` values are ignored when user+password are set.
- `app.py` and `dictionary.py` read `MONGODB_URI` via `python-dotenv`; `.env` is gitignored.

## Lookup semantics

- `/lookup/<path:query>` (path converter, so slashes pass through): single character → `char` collection; multi-character → `word` collection. Returns JSON or `{'error': ...}`.
- `dictionary.py`'s `__main__` block is a smoke test that requires a populated MongoDB.

## Conventions

- Code comments, docstrings, and user-facing strings are in Chinese — keep that style.
- Commit messages must be written in English with conventional-commit prefixes (e.g. `docs:`, `feat:`, `fix:`, `chore:`) — this matches the existing history.
- Workflow (from git history): feature work on `develop`, merged into `main` via PRs.
- API shape: char docs have `char`, `pinyin`, `radicals`, `pronunciations`, `related_char`; word docs have `word`, `pinyin`, `explanation`.
