import { getCollection, type CollectionEntry } from 'astro:content';
import { siteConfig } from '@/config';

export type PostEntry = CollectionEntry<'posts'>;
export type ProjectEntry = CollectionEntry<'projects'>;

export function isDraftsIncluded(): boolean {
  return process.env.INCLUDE_DRAFTS === 'true' || import.meta.env.INCLUDE_DRAFTS === 'true';
}

export function isEntryUnpublished(entry: { data: { published: boolean; date: Date } }): boolean {
  return entry.data.published === false || entry.data.date.getTime() > Date.now();
}

export function entrySlug(entry: { id: string }): string {
  return entry.id.replace(/\/index$/, '').replace(/^\/+|\/+$/g, '');
}

export async function getVisiblePosts(): Promise<PostEntry[]> {
  const all = await getCollection('posts');
  const includeDrafts = isDraftsIncluded();
  return all
    .filter((entry) => includeDrafts || !isEntryUnpublished(entry))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getVisibleProjects(): Promise<ProjectEntry[]> {
  const all = await getCollection('projects');
  const includeDrafts = isDraftsIncluded();
  return all
    .filter((entry) => includeDrafts || !isEntryUnpublished(entry))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function getReadingTimeMinutes(body?: string): number {
  if (!body) return 0;
  // Strip MDX imports/JSX tags crudely to approximate Jekyll's number_of_words
  const stripped = body
    .replace(/^import\s.+$/gm, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/```[\s\S]*?```/g, (m) => m);
  const words = stripped.trim().split(/\s+/).filter(Boolean).length;
  return Math.floor(words / siteConfig.wpm);
}

export function slugifyTag(tag: string): string {
  return tag
    .toLowerCase()
    .trim()
    .replace(/&/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatNumericDate(date: Date): string {
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const yyyy = date.getUTCFullYear();
  return `${mm}-${dd}-${yyyy}`;
}
