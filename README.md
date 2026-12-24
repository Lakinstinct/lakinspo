# Lakinspo

A catalogue of design inspiration, design tools, design skills and design vocabulary, curated by Lakshan.
Live at https://lakinspo.pages.dev.

This repository holds the **built site**, not the application source. It is what Cloudflare Pages serves.

## What is in here

| Path | What it is |
| --- | --- |
| `index.html` | the home view: the inspiration feed, filter tabs, sidebar shell |
| `posts/` | 562 prerendered post pages, one per item in the feed (`/posts/<creator>-<slug>`) |
| `skills.html`, `tools.html`, `vocabulary.html`, `og-images.html` | the Skills, Tools, Vocabulary and OG Images views |
| `media/` | 954 images and poster frames, content-hashed names (`<hash>.webp`) |
| `assets/` | the JS and CSS bundles, content-hashed names (`index-<hash>.js`) |
| `fonts/` | the two variable fonts the shell uses |
| `tool-icons/`, `skill-authors/`, `og-assets/` | small fixed-size artwork |
| `_headers` | the cache rules (see the note below) |
| `robots.txt`, `manifest.webmanifest`, `brand-*`, `favicon.ico`, `lakinspo-share.jpg` | metadata, icons, share card |

## Where it came from

It is a replica of [topinspo.design](https://topinspo.design), built from a full scrape of that site on
24 Dec 2026: 574 rendered views, an offline copy, JSON data for 562 posts, 88 skills, 80 tools and 105
vocabulary terms, and 1,975 assets at their original paths.

The shell was then rebranded to Lakshan's: his wordmark, his bio, his X (x.com/irlakshan) and GitHub
(github.com/lakshanir8) in place of the original author's, the follower counts, promo card and newsletter box
removed. Everything below the shell - the feed, the post dialogs, the skills, tools and vocabulary views, the OG
images - is the original site's design and content. Every item links back to the post, repo or site it came
from, and those links are the point of the catalogue.

The images and text therefore belong to the people who made them, not to this repository. Treat it as an
archive with attribution links, not as original work.

## How the build is produced

Outside this repository. The site is prerendered: every route is a static HTML file (the home view, each post,
each browse view) that already contains its content, plus content-hashed JS and CSS bundles that hydrate it.
The HTML carries the router manifest and per-route module preloads the prerenderer writes, so the page is
readable and crawlable before any script runs.

A build arrives as a zip of the output directory - this one was `lakinspo-build-v2-rebranded-20261224.zip`
(20,867,253 bytes, sha256 `4e0e64b1a25324766076a955bd12654f29d1a727c81ca24ee6279120b9523361`) - and is committed
here as the files Pages serves. The application source that produced it is not in this archive.

## How to deploy

Cloudflare Pages, project `lakinspo`, production branch `main`. There is no build command and no output
directory: the repository root is the site.

    npx wrangler pages deploy . --project-name lakinspo

Pushing to `main` with the project connected deploys the same way. To look at it locally, serve the directory
as plain files (`npx wrangler pages dev .` or any static server); nothing here needs a runtime.

## The one operational note: `/assets/*` is immutable

`_headers` sets `Cache-Control: public, max-age=31536000, immutable` on `/assets/*`, `/media/*` and `/fonts/*`,
and a week on `/og-assets/*`, `/tool-icons/*` and `/skill-authors/*`.

Immutable means a browser that has fetched a file will never ask for it again. So **never overwrite a file in
those directories.** A style or script change has to arrive under a new filename - which the hashed bundle
names (`styles-DvrZDW-4.css`, `index-BjKVIC7v.js`) do automatically on every build, and which a hand edit must
do deliberately. Overwriting a hashed file in place leaves every returning visitor on the old copy with no way
to tell. New filenames, always.

## Not public

Private repository. Nothing about this project goes public without Lakshan's word, per project.
