# Contributing to Lakinspo

This repository holds the **built site** that Cloudflare Pages serves at
lakinspo.pages.dev. It is not the application source.

## What that means for a change

- **Never hand-edit a generated file.** `posts/`, `media/`, `assets/` and the
  four view pages are output. A hand edit is lost the next time the site is
  regenerated.
- **A change that needs source belongs upstream**, in whatever generates the
  site, and arrives here as a fresh build.
- **Small shell fixes are fine here**: a line in `robots.txt`, a cache rule in
  `_headers`, the manifest, an icon. Say in the pull request that it is a shell
  fix so it is not overwritten by the next build.

## Before you open a pull request

```bash
python3 scripts/check-assets.py
```

That is the same check the `check` workflow runs: every local asset the home
page references has to exist in the tree, and the required root files have to be
there. It catches a build that was copied without its media.

## Branches

`main` is what Pages serves. Work on a topic branch and open a pull request; the
owner merges.

## Content and credit

The feed is a catalogue of other people's work: each post keeps its author and a
link to the original. Do not strip attribution, and do not add an item without
one.
