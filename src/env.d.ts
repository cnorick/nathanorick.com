/// <reference types="astro/client" />

declare module 'virtual:site-media' {
  import type { ImageMetadata } from 'astro';
  export const postImages: Record<string, ImageMetadata>;
  export const postVideos: Record<string, string>;
  export const globalImages: Record<string, ImageMetadata>;
}
