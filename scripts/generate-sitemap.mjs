/* Build a sitemap from the static URLs that are actually served by this project.
   Usage: PARAZIT_SITE_ORIGIN=https://verified.example node scripts/generate-sitemap.mjs
   The origin is never inferred from the GitHub repository address. */
import { writeFile } from "node:fs/promises";

const origin = String(process.env.PARAZIT_SITE_ORIGIN || "").replace(/\/$/, "");
if (!/^https:\/\//i.test(origin)) {
  throw new Error(
    "Set PARAZIT_SITE_ORIGIN to the confirmed HTTPS production origin.",
  );
}
const paths = ["/", "/materials.html"];
const escapeXml = (value) =>
  String(value).replace(
    /[<>&'"]/g,
    (char) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        "'": "&apos;",
        '"': "&quot;",
      })[char],
  );
const body = paths
  .map((path) => "  <url><loc>" + escapeXml(origin + path) + "</loc></url>")
  .join("\n");
const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  body +
  "\n</urlset>\n";
await writeFile("sitemap.xml", xml, "utf8");
console.log(
  "Wrote sitemap.xml with " + paths.length + " verified static routes.",
);
