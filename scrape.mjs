// Scrapes https://ulutek.com.tr/yemek-liste into menu.json.
// Merges with the existing file so earlier weeks are kept.
// Usage: node scrape.mjs [saved-page.html]

import { readFile, writeFile } from "node:fs/promises";

const PAGE = "https://ulutek.com.tr/yemek-liste";
const OUT = new URL("./menu.json", import.meta.url);

/** @param {string} s */
function decode(s) {
    return s
        .replace(/<[^>]*>/g, "")
        .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
        .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
        .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
        .replace(/&quot;/g, "\"").replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ")
        .trim();
}

/**
 * @param {string} html
 * @returns {Record<string, { items: string[], off?: boolean }>}
 */
function parse(html) {
    /** @type {Record<string, { items: string[], off?: boolean }>} */
    const days = {};
    const re = /<article[^>]*class="ym-day[^"]*"[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>([\s\S]*?)<\/article>/g;
    for (const [, date, body] of html.matchAll(re)) {
        const lis = [...body.matchAll(/<li([^>]*)>([\s\S]*?)<\/li>/g)];
        const items = lis.map((m) => decode(m[2])).filter(Boolean);
        const off = lis.length > 0 && lis.every((m) => m[1].includes("ym-off"));
        days[date] = off ? { items, off: true } : { items };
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

data.days = Object.fromEntries(
    Object.entries({ ...data.days, ...scraped }).sort(([a], [b]) => a.localeCompare(b))
);
data.updated = new Date().toISOString();
await writeFile(OUT, JSON.stringify(data, null, 2) + "\n");
console.log(`Scraped ${count} days, ${Object.keys(data.days).length} total in menu.json`);
