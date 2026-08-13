# AGENTS.md

Flask + MongoDB Chinese dictionary app (Python 3.12, `pip install -r requirements.txt`). No tests, linter, or CI exist — verify changes by running the scripts / app manually.

## Data pipeline (order matters, all from repo root)

1. Raw data is NOT in the repo. Clone `git clone --depth 1 https://github.com/mapull/chinese-dictionary` and copy exactly these four files flat into `dictionary/chinese/` (placeholder file `put-raw-dictionary-files-here` marks the spot):
   - `character/char_base.json` → `char_base.json`
   - `character/char_detail.json` → `char_detail.json` (underscore — upstream matches `prepare.py`'s `DICTIONARY_PATH`; do NOT rename to hyphen)
   - `character/related.json` → `related.json`
   - `word/word.json` → `word.json`
   - Gotcha: upstream `char_base.json`/`char_detail.json` are comma-joined objects with no `[...]` wrapper, so `ijson.items(f, 'item')` fails with "trailing garbage". Wrap each in `[` + `]` (cat the file) to make a valid array before running `prepare.py process`. `related.json`/`word.json` are already valid arrays.
2. `python prepare.py process` — streams raw JSON with ijson, writes `processed/chinese/{char,word}.json` (generated dir, gitignored).
3. `python prepare.py setupdb` — reads `processed/` files (crash if missing), creates a Mongo user when user+password are set, and imports docs into `char`/`word` collections with indexes. Idempotent: it clears both collections before inserting, so re-runs are safe.
4. `python app.py` — dev server on `http://127.0.0.1:5000`.

## MongoDB gotchas

- `dictionary.py` hardcodes the database name via `DATABASE_NAME = 'dictionary_chinese'`. The `MONGODB_DATABASE` env var is only honored by `prepare.py` — changing it in `.env` breaks queries unless you also change `dictionary.py`.
- `prepare.py`'s `cmd_setupdb` builds the authenticated URI hardcoded to `mongodb://user:pwd@localhost:27017/...?authSource=admin` — remote/other `MONGODB_URI` values are ignored when user+password are set.
- `app.py` and `dictionary.py` read `MONGODB_URI` via `python-dotenv`; `.env` is gitignored.

## Lookup semantics

- `/lookup/<path:query>` (path converter, so slashes pass through): single character → `char` collection; multi-character → `word` collection. Returns JSON or `{'error': ...}`.
- `dictionary.py`'s `__main__` block is a smoke test that requires a populated MongoDB.

## Conventions

- Docstrings and code comments (Python/JS/CSS/HTML) are written in English — write comments based on what the code actually does, not literal translations. User-facing UI strings stay in Chinese.
- README.md is written in Chinese; mirror any change in README_EN.md. AGENTS.md is in English.
- Commit messages must be written in English with conventional-commit prefixes (e.g. `docs:`, `feat:`, `fix:`, `chore:`) — this matches the existing history.
- Workflow (from git history): feature work on `develop`, merged into `main` via PRs.
- API shape: char docs have `char`, `pinyin`, `radicals`, `pronunciations`, `related_char`; word docs have `word`, `pinyin`, `explanation`.
