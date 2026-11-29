import { defineConfig } from "astro/config";

// mdkg.dev is one page. The old pages moved to the docs; vercel.json has
// the same redirects as permanent ones, and these make the static build
// emit redirect pages for them too.
const docsUrl = String(process.env.PUBLIC_MDKG_DOCS_URL || "https://docs.mdkg.dev").replace(/\/$/, "");
const to = (destination) => ({ status: 308, destination });

export default defineConfig({
  site: "https://mdkg.dev",
  output: "static",
  redirects: {
    "/docs": to(`${docsUrl}/`),
    "/quickstart": to(`${docsUrl}/start-here/quickstart/`),
    "/trust": to(`${docsUrl}/start-here/security/`),
    "/alpha": to(`${docsUrl}/start-here/release-status/`),
    "/upgrade": to(`${docsUrl}/upgrade/from-0-6/`),
    "/demos": to("/"),
    // The three 0.6-era demo records and their output pages. vercel.json
    // catches every other /demo/ path.
    "/demo/1": to("/"),
    "/demo/1/output": to("/"),
    "/demo/2": to("/"),
    "/demo/2/output": to("/"),
    "/demo/3": to("/"),
    "/demo/3/output": to("/")
  }
});
