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

Dish photos are in `img/`, named after the dish (`Kıymalı Bamya` → `kiymali-bamya.jpg`, ~240px wide). A dish shows a photo only when it's listed in `img/credits.json` with its source, author and license. Photos come from [Wikimedia Commons](https://commons.wikimedia.org); searching with the Turkish and English name together works best (`okra stew bamya`).

## Screenshot

![Screenshot](screenshot.png)
