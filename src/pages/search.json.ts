import type { APIRoute } from 'astro';
import { entrySlug, getVisiblePosts } from '@/utils/content';
import { withBase } from '@/utils/url';

export const GET: APIRoute = async () => {
  const posts = await getVisiblePosts();
  const payload = posts.map((post) => ({
    title: post.data.title,
    tags: post.data.tags.join(', '),
    url: withBase(`/${entrySlug(post)}/`),
    date: post.data.date.toISOString(),
  }));

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
