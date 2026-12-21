#!/usr/bin/env node
/**
 * Fetches HTML for public routes and asserts core SEO tags are present.
 * Usage: BASE_URL=http://localhost:3000 node apps/web/scripts/verify-rendered-seo.mjs
 */
const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");

const ROUTES = [
  "/",
  "/why-galaxia",
  "/generations",
  "/meet-vela",
  "/for-work",
  "/press",
  "/security",
  "/pricing",
  "/chart",
  "/chart/compare",
  "/sign-pairs/aries-taurus",
  "/blog",
  "/glossary",
  "/learn",
  "/methodology",
  "/method",
  "/download",
  "/privacy",
  "/terms",
  "/how-it-works",
];

function extractTag(html, pattern) {
  const m = html.match(pattern);
  return m?.[1]?.trim() ?? null;
}

async function checkRoute(path) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, { redirect: "follow" });
  const finalPath = new URL(res.url).pathname;

  if (path === "/how-it-works") {
    if (finalPath !== "/why-galaxia") {
      throw new Error(`${path}: expected redirect to /why-galaxia, got ${finalPath} (${res.status})`);
    }
    return { path, status: res.status, redirectedTo: finalPath };
  }

  if (!res.ok) {
    throw new Error(`${path}: HTTP ${res.status}`);
  }
  const html = await res.text();
  const title = extractTag(html, /<title[^>]*>([^<]+)<\/title>/i);
  const description = extractTag(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)
    ?? extractTag(html, /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
  const canonical = extractTag(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)
    ?? extractTag(html, /<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i);
  const jsonLdCount = (html.match(/type=["']application\/ld\+json["']/gi) ?? []).length;

  const issues = [];
  if (!title) issues.push("missing <title>");
  if (!description) issues.push("missing meta description");
  if (!canonical) issues.push("missing canonical");
  if (jsonLdCount < 1) issues.push("missing JSON-LD script");

  if (issues.length) {
    throw new Error(`${path}: ${issues.join(", ")}`);
  }

  return { path, title, descriptionLength: description.length, canonical, jsonLdCount };
}

async function main() {
  const results = [];
  for (const route of ROUTES) {
    results.push(await checkRoute(route));
  }
  console.log(JSON.stringify({ base: BASE, ok: true, pages: results }, null, 2));
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});