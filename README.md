# Ulutek Menu

The [Ulutek Teknopark lunch menu](https://ulutek.com.tr/yemek-liste), easier to read: a whole month at a glance, with a photo of each dish.

**[Open it →](https://nurullahakin.github.io/ulutek-menu/)**

- Month view, weekdays side by side; opens on today's menu
- Dish photos; click one to enlarge, or a dish name to search for it
- Click a day's number to see that day's menu up close
- Rate each dish and each day's menu, 1 to 5 stars; see the averages (kept in your browser for now)
- Past weeks are kept, so you can look back
- Light and dark mode; photos can be hidden
- Works on phones, and installs as an app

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

Dishes with a photo are listed in `dishes.json`; the photo is `img/<key>.jpg`.

To add or replace a dish's photo:

1. Find its key: the name lowercased, `ç ğ ı ö ş ü` → `c g i o s u`, spaces → `-`.
   `Kıymalı Bamya` → `kiymali-bamya`
2. Save the photo as `img/kiymali-bamya.jpg`, about 1000px wide.
3. Add the dish to `dishes.json`. Without this the photo won't show.
   ```json
   "kiymali-bamya": { "author": "ChatGPT" },
   ```
   Every field is optional (`{}` is fine). The photo popup shows `author`, `license` and a `source` link when given.
4. Reload the page with Ctrl+F5.

## Screenshot

![Screenshot](screenshot.png)
