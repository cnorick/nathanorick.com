import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { siteConfig } from '@/config';
import { entrySlug, getVisiblePosts } from '@/utils/content';
import { withBase } from '@/utils/url';

export async function GET(context: APIContext) {
  const posts = await getVisiblePosts();
  return rss({
    title: siteConfig.title,
    description: siteConfig.plainDescription,
    site: context.site ?? new URL('https://nathanorick.com'),
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description || '',
      link: withBase(`/${entrySlug(post)}/`),
      categories: post.data.tags,
    })),
  });
}
