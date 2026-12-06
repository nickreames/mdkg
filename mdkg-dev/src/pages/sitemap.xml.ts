export const prerender = true;

// The home page and the release announcements; everything else is on the
// docs site.
export function GET() {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://mdkg.dev/</loc></url>
  <url><loc>https://mdkg.dev/announcements/0-7-7/</loc></url>
  <url><loc>https://mdkg.dev/announcements/0-7-6/</loc></url>
  <url><loc>https://mdkg.dev/announcements/0-7-5/</loc></url>
</urlset>
`;

  return new Response(body, {
    headers: {
      "content-type": "application/xml; charset=utf-8"
    }
  });
}
