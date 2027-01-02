# Ulutek Menu

The [Ulutek Teknopark lunch menu](https://ulutek.com.tr/yemek-liste), easier to read: a whole month at a glance, with a photo of each dish.

**[Open it →](https://nurullahakin.github.io/ulutek-menu/)**

- Month view, weekdays side by side; opens on today's menu, or the next one on weekends and holidays
- Dish photos; click one to enlarge it, step through the day's dishes with the arrows or a swipe, or search for the dish
- Click a day's top row to see that day's menu up close
- Rate each dish and each day's menu, 1 to 5 stars, and see everyone's averages. No login.
  Open for today's menu and the previous one (Friday's on a Monday); after that, ratings are final.
- Past weeks are kept, so you can look back
- Stats at the bottom: how often each dish was served in the shown month, per course (soup, main, side, dessert)
- Light and dark mode; photos can be hidden in the month view
- Works on phones, and installs as an app

## Setup

Requires Node 18+. No dependencies.

```sh
node scrape.mjs        # fetch the site, update menu.json
```

New days are merged into `menu.json`, so past weeks stay. The site only shows the rest of the current month. A day the site drops (say, a half day) is kept but marked `hidden`, and shows again if the site lists it again. Typos in dish names on the site are corrected through `FIXES` in `scrape.mjs`.

A GitHub Action ([scrape.yml](.github/workflows/scrape.yml)) runs it every morning and commits `menu.json` when the menu changed; the Pages site redeploys from that push. Run it by hand from the Actions tab (Scrape → Run workflow).

To parse a saved copy of the page instead: `node scrape.mjs path/to/page.html`.

## View

`index.html` loads `menu.json`, so serve the folder rather than opening the file directly:

```sh
npx http-server .
```

`ref/` holds a saved copy of the source page and a screenshot of it, in case the site changes.

## Ratings

Ratings are stored in [Supabase](https://supabase.com) (free plan). Each browser gets an anonymous session, so nobody logs in. Your ratings are also kept in your browser, so the page works without the backend.

A menu you didn't rate yourself counts as the average of your ratings for its dishes.

Only today's menu and the previous one can be rated or changed. The database itself refuses changes older than 10 days, as a safety net; it doesn't know which days had a menu.

Each rating row also records the device it came from: IP address, browser (user agent), platform, phone or not, installed app or not, screen size, language, time zone, CPU cores and memory. It's there to spot duplicate votes and to compare ratings by device. Everything is in the one `ratings` table, so a CSV export takes it all.

To use your own Supabase project:

1. Create a project, and turn on **Anonymous sign-ins** under Authentication.
2. Run [`supabase.sql`](supabase.sql) in the SQL editor.
3. Put the project URL and publishable key in `index.html` (`SUPABASE_URL`, `SUPABASE_KEY`). Both are public by design.

## Photos

A dish's photo is `img/dishes/<key>.jpg`; dishes without one show an empty plate.

To add or replace a dish's photo:

1. Find its key: the name lowercased, `ç ğ ı ö ş ü` → `c g i o s u`, spaces → `-`.
   `Kıymalı Bamya` → `kiymali-bamya`
2. Save the photo as `img/dishes/kiymali-bamya.jpg`, about 1000px wide.
3. Reload the page with Ctrl+F5.

## Screenshot

![Screenshot](screenshot.png)
