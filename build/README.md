# lakinspo: workspace and pretty pages

These scripts build two routes inside the lakinspo site:

- `/workspace/` - a working replica of ianneo.xyz (home, ib, portfolio, ux-case, showcase with 11 prototypes)
- `/pretty/` - a working replica of prettydmg.com (gallery, 87 window pages, agents)

Output goes to `/workspace/lakinspo/public/{workspace,pretty}`.

## Inputs (not in this zip)

- `ianneo/site/` - the scraped ianneo.xyz tree, paths preserved
- `pretty/raw/dmgs.json` - prettydmg's own collection data (87 windows)
- the lakinspo site source at `lakinspo/public` (shell CSS, assets, existing pages)

## The workspace route is hidden on purpose

`BUILD_WORKSPACE` is off by default. The ianneo.xyz replica (`/workspace/`) is
finished and working, but it is deliberately kept out of the live site: a plain
build removes `public/workspace` and nothing links to it (`lk-nav-c1.js` carries
only the Pretty DMG link). The code, the scraped tree and every build step stay
in the repo. To turn it back on:

    BUILD_WORKSPACE=1 bash build/build_all.sh

That rebuilds the route and its assets; add the nav entry back in
`lk-nav-c1.js` at the same time, or the page will work but stay unlinked.
(`emit_nav.py` now writes the nav as `lk-nav-c2.js` and points every page at it, because `/assets/*` is served
immutable and a changed nav has to arrive under a new name.)

The `/workspace/` tree committed on this branch predates `BUILD_WORKSPACE` and is not produced by the current
build. It stays as the record of what was deployed on 24 December; a build from this tree will not recreate it
unless `BUILD_WORKSPACE=1` is set.

## Pipeline

    bash build_all.sh

1. `build_ianneo.py` - copies the ianneo tree, translates it to English from
   `en_strings.py`, strips their theme toggle and Cloudflare email links, scopes
   their CSS under `.ian-root` (`cssscope.py`), and wraps every page in the
   lakinspo shell (`shell.py`).
2. `fonts.py` - fetches the Google Fonts the prototypes ask for, keeps the latin
   subset, self-hosts the woff2 files under `workspace/assets/fonts/gf`.
3. `finalize_ianneo.py` - points the prototypes at the local fonts, drops the
   unported originals.
4. `fix_punct.py` - removes the Chinese punctuation left between translated
   sentences.
5. `fix_content.py` - strips the payment block from the ib page.
6. `build_pretty.py` - renders the gallery, the 87 window pages and the agents
   page from dmgs.json.
7. `shrink.py` - re-encodes images (WebP, 760-1100px) and the base64 images
   inside the prototypes, to stay under the 25 MiB upload ceiling.

`lk-nav-c1.js` and `lk-pages.css` are written into the site by the build: the
first injects the two nav links into the React app pages after hydration, the
second carries the shell layout for the new static pages.
