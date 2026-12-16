import { readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  buildSitemapGroups,
  loadSitemapData,
  MAX_URLS_PER_SITEMAP,
  SITE_ORIGIN,
} from "./sitemap-data.mjs";

const publicDirectory = join(process.cwd(), "public");
const xmlEscape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

const data = await loadSitemapData();
const groups = buildSitemapGroups(data);

function decodeXml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'");
}

async function existingEntries(name) {
  const files = (await readdir(publicDirectory)).filter((file) =>
    new RegExp(`^sitemap-${name}(?:-\\d+)?\\.xml$`).test(file),
  );
  const entries = [];
  for (const file of files) {
    const xml = await readFile(join(publicDirectory, file), "utf8");
    for (const match of xml.matchAll(
      /<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?\s*<\/url>/g,
    )) {
      try {
        const url = new URL(decodeXml(match[1]));
        if (url.origin === SITE_ORIGIN && !url.search && !url.hash) {
          entries.push({ path: url.pathname, ...(match[2] ? { lastmod: match[2] } : {}) });
        }
      } catch {
        /* Ignore malformed entries; validation will report the source file. */
      }
    }
  }
  return entries;
}

const needsFallback = {
  "us-properties": !data.sourceAvailability?.mongo,
  rentals: !data.sourceAvailability?.rentalFeed,
  locations: !data.sourceAvailability?.mongo || !data.sourceAvailability?.rentalFeed,
};
for (const [name, needed] of Object.entries(needsFallback)) {
  if (!needed) continue;
  const previous = await existingEntries(name);
  if (!previous.length) continue;
  const current = groups.find((group) => group.name === name);
  const merged = new Map(previous.map((entry) => [entry.path, entry]));
  for (const entry of current?.entries ?? []) merged.set(entry.path, entry);
  if (current) current.entries = [...merged.values()];
  else groups.push({ name, entries: [...merged.values()] });
  console.warn(
    `Preserving ${previous.length} existing ${name} URLs because its source is unavailable.`,
  );
}

const sitemapFiles = [];

for (const group of groups) {
  const chunks = [];
  for (let offset = 0; offset < group.entries.length; offset += MAX_URLS_PER_SITEMAP) {
    chunks.push(group.entries.slice(offset, offset + MAX_URLS_PER_SITEMAP));
  }

  for (const [index, entries] of chunks.entries()) {
    const suffix = chunks.length > 1 ? `-${index + 1}` : "";
    const filename = `sitemap-${group.name}${suffix}.xml`;
    const body = entries
      .map(({ path, lastmod }) => {
        const url = `${SITE_ORIGIN}${path}`;
        const lastmodTag = lastmod ? `\n    <lastmod>${xmlEscape(lastmod)}</lastmod>` : "";
        return `  <url>\n    <loc>${xmlEscape(url)}</loc>${lastmodTag}\n  </url>`;
      })
      .join("\n");
    const xml =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;

    await writeFile(join(publicDirectory, filename), xml, "utf8");
    sitemapFiles.push({ filename, count: entries.length });
  }
}

const indexBody = sitemapFiles
  .map(({ filename }) => `  <sitemap>\n    <loc>${SITE_ORIGIN}/${filename}</loc>\n  </sitemap>`)
  .concat(`  <sitemap>\n    <loc>${SITE_ORIGIN}/sitemap-blogs.xml</loc>\n  </sitemap>`)
  .join("\n");
const indexXml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexBody}\n</sitemapindex>\n`;

await writeFile(join(publicDirectory, "sitemap.xml"), indexXml, "utf8");
await writeFile(
  join(publicDirectory, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`,
  "utf8",
);

const generatedNames = new Set(["sitemap.xml", ...sitemapFiles.map((file) => file.filename)]);
const staleSitemapPattern =
  /^sitemap-(?:pages|japan-properties|us-properties|japan-locations|us-locations|articles|locations|rentals|properties|static)(?:-\d+)?\.xml$/;
for (const filename of await readdir(publicDirectory)) {
  if (staleSitemapPattern.test(filename) && !generatedNames.has(filename)) {
    await rm(join(publicDirectory, filename));
  }
}

for (const file of sitemapFiles) {
  console.log(`${file.filename}: ${file.count} URLs`);
}
console.log(
  `sitemap.xml: ${sitemapFiles.length} sitemap files, ${sitemapFiles.reduce((sum, file) => sum + file.count, 0)} URLs total`,
);
