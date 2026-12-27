// Scrapes https://ulutek.com.tr/tr/yemek-liste into menu.json.
// Merges with the existing file so earlier weeks are kept.
// Usage: node scrape.mjs [saved-page.html]

import { readFile, writeFile } from "node:fs/promises";

const PAGE = "https://ulutek.com.tr/tr/yemek-liste";
const OUT = new URL("./menu.json", import.meta.url);

/**
 * Typos on the site → the name we use (photo file, stats).
 * @type {Record<string, string>}
 */
const FIXES = {
    "Fırım Palamut": "Fırın Palamut",
};

/** @param {string} name */
function fix(name) {
    const trimmed = name.trim();
    return FIXES[trimmed] ?? trimmed;
}

/**
 * The page is a Next.js app: the menu sits as JSON in its `self.__next_f.push` payloads,
 * as `"haftalar": [{ gunler: [{ tarih, tatilMi, tatilNotu, kalemler: [{ tur, ad }] }] }]`.
 * @param {string} html
 * @returns {Record<string, { items: string[], off?: boolean, hidden?: boolean }>}
 */
function parse(html) {
    let payload = "";
    for (const m of html.matchAll(/self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g)) {
        payload += JSON.parse(`"${m[1]}"`);
    }
    const key = payload.indexOf("\"haftalar\"");
    if (key < 0) {
        return {};
    }
    // Cut out the array that follows the key: match brackets, skipping strings.
    const start = payload.indexOf("[", key);
    let depth = 0;
    let inString = false;
    let end = start;
    for (; end < payload.length; end++) {
        const c = payload[end];
        if (inString) {
            if (c === "\\") {
                end++;
            } else if (c === "\"") {
                inString = false;
            }
        } else if (c === "\"") {
            inString = true;
        } else if (c === "[" || c === "{") {
            depth++;
        } else if ((c === "]" || c === "}") && --depth === 0) {
            break;
        }
    }
    /** @type {{ gunler: { tarih: string, tatilMi: boolean, tatilNotu: string | null, kalemler: { ad: string }[] }[] }[]} */
    const weeks = JSON.parse(payload.slice(start, end + 1));

    /** @type {Record<string, { items: string[], off?: boolean }>} */
    const days = {};
    for (const day of weeks.flatMap((w) => w.gunler)) {
        days[day.tarih] = day.tatilMi
            ? { items: day.tatilNotu ? [day.tatilNotu.trim()] : [], off: true }
            : { items: day.kalemler.map((k) => fix(k.ad)).filter(Boolean) };
    }
    return days;
}

const src = process.argv[2];
const html = src
    ? await readFile(src, "utf8")
    : await (await fetch(PAGE, { headers: { "User-Agent": "Mozilla/5.0" } })).text();

const scraped = parse(html);
const count = Object.keys(scraped).length;
if (count === 0) {
    console.error("No days found; menu.json left untouched.");
    process.exit(1);
}

/** @type {{ updated?: string, days: Record<string, any> }} */
let data = { days: {} };
try {
    data = JSON.parse(await readFile(OUT, "utf8"));
} catch {
    // first run
}

// A day we have that the site dropped (same month, from its first listed day on) gets hidden, not deleted.
// It shows again if the site lists it again.
const dates = Object.keys(scraped).sort();
const months = new Set(dates.map((d) => d.slice(0, 7)));
for (const [date, day] of Object.entries(data.days)) {
    if (!scraped[date] && date >= dates[0] && months.has(date.slice(0, 7))) {
        day.hidden = true;
    }
}

data.days = Object.fromEntries(
    Object.entries({ ...data.days, ...scraped }).sort(([a], [b]) => a.localeCompare(b))
);
data.updated = new Date().toISOString();
await writeFile(OUT, JSON.stringify(data, null, 2) + "\n");
console.log(`Scraped ${count} days, ${Object.keys(data.days).length} total in menu.json`);
