import { getCollection, type CollectionEntry } from 'astro:content';
import { siteConfig } from '@/config';

export type PostEntry = CollectionEntry<'posts'>;
export type ProjectEntry = CollectionEntry<'projects'>;

export function isDraftsIncluded(): boolean {
  return process.env.INCLUDE_DRAFTS === 'true' || import.meta.env.INCLUDE_DRAFTS === 'true';
}

function getTodayInSiteTimezone(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: siteConfig.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function formatUtcDateKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isEntryUnpublished(entry: { data: { published: boolean; date: Date } }): boolean {
  if (entry.data.published === false) return true;
  return formatUtcDateKey(entry.data.date) > getTodayInSiteTimezone();
}

export function entrySlug(entry: { id: string }): string {
  return entry.id.replace(/\/index$/, '').replace(/^\/+|\/+$/g, '');
}

export async function getVisiblePosts(): Promise<PostEntry[]> {
  const all = await getCollection('posts');
  const includeDrafts = isDraftsIncluded();
  return all
    .filter((entry) => includeDrafts || !isEntryUnpublished(entry))
    .sort((a, b) => {
      const diff = b.data.date.getTime() - a.data.date.getTime();
      return diff !== 0 ? diff : entrySlug(a).localeCompare(entrySlug(b));
    });
}

export async function getVisibleProjects(): Promise<ProjectEntry[]> {
  const all = await getCollection('projects');
  const includeDrafts = isDraftsIncluded();
  return all
    .filter((entry) => includeDrafts || !isEntryUnpublished(entry))
    .sort((a, b) => {
      const diff = b.data.date.getTime() - a.data.date.getTime();
      return diff !== 0 ? diff : entrySlug(a).localeCompare(entrySlug(b));
    });
}

export function getReadingTimeMinutes(body?: string): number {
  if (!body) return 0;
  const stripped = body
    .replace(/^import\s.+$/gm, '')
    .replace(/<[^>]+>/g, ' ');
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
