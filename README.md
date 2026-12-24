# Lakinspo

A catalogue of design inspiration, design tools, design skills and design vocabulary, curated by Lakshan.
Live at https://lakinspo.pages.dev.

This repository holds the **built site**, not the application source. It is what Cloudflare Pages serves, plus
the scripts that generate two of its routes and the scraped data those scripts read.

## What is in here

| Path | What it is |
| --- | --- |
| `index.html` | the home view: the inspiration feed, filter tabs, sidebar shell |
| `posts/` | 562 prerendered post pages, one per item in the feed (`/posts/<creator>-<slug>`) |
| `skills.html`, `tools.html`, `vocabulary.html`, `og-images.html` | the four catalogue views |
| `workspace/` | the ianneo.xyz replica: home, ib, portfolio, ux-case and a showcase of 11 prototypes |
| `pretty/` | the prettydmg.com replica: the gallery, 87 window pages and the agents page |
| `media/` | 954 images and poster frames, content-hashed names (`<hash>.webp`) |
| `assets/` | the JS and CSS bundles, content-hashed names (`index-<hash>.js`) |
| `fonts/` | the two variable fonts the shell uses |
| `tool-icons/`, `skill-authors/`, `og-assets/` | small fixed-size artwork |
| `_worker.js` | the Pages worker the prerendered app is served through |
| `_headers` | the cache rules (see the note below) |
| `build/` | the scripts that build `workspace/` and `pretty/`, with their own README |
| `ianneo/`, `pretty/raw/` | the scraped source data those scripts read |
| `robots.txt`, `manifest.webmanifest`, `brand-*`, `favicon.ico`, `lakinspo-share.jpg` | metadata, icons, share card |

## The two pages added on 24 Dec 2026

Both are working replicas, built to be read and linked rather than copied into the React app.

- `/workspace/` reproduces ianneo.xyz: the home page, `ib`, `portfolio`, `ux-case`, and a `showcase` holding 11
  interactive prototypes. The build translates it to English, strips the original theme toggle and Cloudflare
  email links, scopes its CSS under `.ian-root`, self-hosts the fonts the prototypes ask for, and wraps each
  page in the Lakinspo shell.
- `/pretty/` reproduces prettydmg.com: the gallery, 87 window pages and an agents page, rendered from
  prettydmg's own collection data.

`lk-nav-c1.js` and `lk-pages.css` are written into the site by the build. The first injects the two nav links
into the React app pages after hydration; the second carries the shell layout for the new static pages.

## Where it came from

The main site is a replica of [topinspo.design](https://topinspo.design), built from a full scrape of that site on
24 Dec 2026: 574 rendered views, an offline copy, JSON data for 562 posts, 88 skills, 80 tools and 105
vocabulary terms, and 1,975 assets at their original paths.

The shell was then rebranded to Lakshan's: his wordmark, his bio, his X (x.com/irlakshan) and GitHub
(github.com/lakshanir8) in place of the original author's, the follower counts, promo card and newsletter box
removed. Everything below the shell - the feed, the post dialogs, the skills, tools and vocabulary views, the OG
images - is the original site's design and content. Every item links back to the post, repo or site it came
from, and those links are the point of the catalogue.

`/workspace/` and `/pretty/` are the same idea applied to two more sites: ianneo.xyz and prettydmg.com.

So the images, the text and the designs belong to the people who made them, not to this repository. Treat it as
an archive with attribution links, not as original work.

## The scraped source data

`ianneo/site/` is the scraped ianneo.xyz tree with its paths preserved - 98 files, plus the 11 showcase
prototypes, 109 in all - and `pretty/raw/dmgs.json` is prettydmg's own collection data for its 87 windows.

Both are someone else's work, kept here as reference input for the build. **Neither tree carries a licence file**
- I checked every file name for LICENSE, COPYING or TERMS and found none - so nothing in them is licensed for
reuse, redistribution or a public deploy. They are in this private repository for that reason, and the repo stays
private. If either site's author asks for them to go, they go.

## How the build is produced

The main site is prerendered outside this repository: every route is a static HTML file that already contains its
content, plus content-hashed JS and CSS bundles that hydrate it. A build arrives as a zip of the output directory
- this one was `lakinspo-build-v3-workspace-pretty-20261224.zip`, 25,463,895 bytes, md5
`701988c842619faf41e251dac7a9fd64` - and is committed here as the files Pages serves. The application source that
produces the React app is not in this archive.

`workspace/` and `pretty/` can be rebuilt from what is here:

    bash build/build_all.sh

That needs both zips: this one, for the site and the two route sources, and the source-data zip that carries
`ianneo/site` and `pretty/raw/dmgs.json`. Output goes to `/workspace/lakinspo/public/{workspace,pretty}`, so the
script expects a working tree laid out as `lakinspo/public` with the two input trees beside it. `build/README.md`
has the pipeline step by step.

## How to deploy

Cloudflare Pages, project `lakinspo`, production branch `main`. There is no build command and no output
directory: the repository root is the site. The branch `v20261224-production` holds the build that is live in
deployment `c1c30462`; it is not merged into `main`, and merging waits for Lakshan's word.

    npx wrangler pages deploy . --project-name lakinspo

To look at it locally, serve the directory as plain files (`npx wrangler pages dev .` or any static server);
nothing here needs a runtime beyond the Pages worker.

## The one operational note: `/assets/*` is immutable

`_headers` sets `Cache-Control: public, max-age=31536000, immutable` on `/assets/*`, `/media/*` and `/fonts/*`,
and a week on `/og-assets/*`, `/tool-icons/*` and `/skill-authors/*`.

Immutable means a browser that has fetched a file will never ask for it again. So **never overwrite a file in
those directories.** A style or script change has to arrive under a new filename - which the hashed bundle names
(`styles-DvrZDW-4.css`, `index-BjKVIC7v.js`) do automatically on every build, and which a hand edit must do
deliberately. Overwriting a hashed file in place leaves every returning visitor on the old copy with no way to
tell. New filenames, always.

## Not public

Private repository. Nothing about this project goes public without Lakshan's word, per project.
