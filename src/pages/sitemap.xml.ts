import type { APIRoute } from 'astro';
import { absoluteUrl } from '@/utils/url';

export const GET: APIRoute = ({ site }) => {
  const target = absoluteUrl('/sitemap-0.xml', site ?? new URL('https://nathanorick.com'));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>${target}</loc>\n  </sitemap>\n</sitemapindex>\n`;
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
