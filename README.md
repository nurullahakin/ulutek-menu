# Ulutek Menu

The [Ulutek Teknopark lunch menu](https://ulutek.com.tr/yemek-liste) as a whole-month view.

## Setup

Requires Node 18+. No dependencies.

```sh
node scrape.mjs        # fetch the site, update menu.json
```

New days are merged into `menu.json`, so past weeks stay. Run it now and then; the site only shows ~4 weeks ahead.

To parse a saved copy of the page instead: `node scrape.mjs path/to/page.html`.

## View

`index.html` loads `menu.json`, so serve the folder rather than opening the file directly:

```sh
npx http-server .
```

`ref/` holds a saved copy of the source page and a screenshot of it, in case the site changes.

## Photos

Most dish photos come from [Wikimedia Commons](https://commons.wikimedia.org); searching with the Turkish and English name together works best (`okra stew bamya`).

To add or replace a dish's photo:

1. Name it after the dish: lowercase, `ç ğ ı ö ş ü` → `c g i o s u`, spaces → `-`, ending in `.jpg`.
   `Kıymalı Bamya` → `kiymali-bamya.jpg`
2. Resize it to about 240px wide and put it in `img/`.
3. Add it to `img/credits.json`. Without this it won't show. Fill in what you know; every field can be left out.
   ```json
   "kiymali-bamya.jpg": {
       "source": "https://commons.wikimedia.org/wiki/File:...",
       "author": "Name",
       "license": "CC BY-SA 4.0"
   },
   ```
   For a photo with no credit at all: `"kiymali-bamya.jpg": {},`
4. Reload the page with Ctrl+F5.

## Screenshot

![Screenshot](screenshot.png)
