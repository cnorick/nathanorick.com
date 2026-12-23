import type { ImageMetadata } from 'astro';

const postImageModules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/content/posts/**/*.{jpg,JPG,jpeg,JPEG,png,PNG,webp,WEBP}',
  { eager: true }
);

const postVideoModules = import.meta.glob<string>(
  '/src/content/posts/**/*.{mp4,MP4}',
  { eager: true, query: '?url', import: 'default' }
);

const globalImageModules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/img/**/*.{jpg,JPG,jpeg,JPEG,png,PNG,webp,WEBP}',
  { eager: true }
);

function normalizeRel(p: string): string {
  return p.replace(/^\.?\//, '');
}

export function resolveImage(src: string, post?: string): ImageMetadata {
  if (src.startsWith('/assets/img/') || src.startsWith('assets/img/')) {
    const rel = src.replace(/^\/?assets\/img\//, '');
    const key = `/src/assets/img/${rel}`;
    const mod = globalImageModules[key];
    if (!mod) {
      throw new Error(`Global image not found: ${key} (requested as "${src}")`);
    }
    return mod.default;
  }

  const rel = normalizeRel(src);
  const key = post ? `/src/content/posts/${post}/${rel}` : `/src/content/posts/${rel}`;
  const mod = postImageModules[key];
  if (!mod) {
    throw new Error(`Post image not found: ${key} (post="${post}", src="${src}")`);
  }
  return mod.default;
}

export function resolveVideo(src: string, post?: string): { videoUrl: string; poster: ImageMetadata } {
  const rel = normalizeRel(src);
  const key = post ? `/src/content/posts/${post}/${rel}` : `/src/content/posts/${rel}`;
  const videoUrl = postVideoModules[key];
  if (!videoUrl) {
    throw new Error(`Post video not found: ${key} (post="${post}", src="${src}")`);
  }

  const posterKey = key.replace(/\.mp4$/i, '.poster.jpg');
  const posterMod = postImageModules[posterKey];
  if (!posterMod) {
    throw new Error(`Video poster not found: ${posterKey} (for video "${key}")`);
  }

  return { videoUrl, poster: posterMod.default };
}

export interface GalleryItem {
  kind: 'image' | 'video';
  src: string; // relative path inside post folder
}

export function getGalleryItems(post: string, folder: string = 'gallery'): GalleryItem[] {
  const prefix = `/src/content/posts/${post}/${normalizeRel(folder)}/`;
  const items: { filename: string; item: GalleryItem }[] = [];

  for (const key of Object.keys(postImageModules)) {
    if (!key.startsWith(prefix)) continue;
    const filename = key.slice(prefix.length);
    if (filename.includes('/')) continue;
    if (/\.poster\.jpg$/i.test(filename)) continue;
    items.push({
      filename,
      item: {
        kind: 'image',
        src: `${normalizeRel(folder)}/${filename}`,
      },
    });
  }

  for (const key of Object.keys(postVideoModules)) {
    if (!key.startsWith(prefix)) continue;
    const filename = key.slice(prefix.length);
    if (filename.includes('/')) continue;
    items.push({
      filename,
      item: {
        kind: 'video',
        src: `${normalizeRel(folder)}/${filename}`,
      },
    });
  }

  items.sort((a, b) => a.filename.localeCompare(b.filename, undefined, { numeric: true, sensitivity: 'base' }));
  return items.map((x) => x.item);
}
