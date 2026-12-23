# AGENTS.md

## Repository Overview
Personal technical blog and portfolio for Nathan Orick ([nathanorick.com](https://nathanorick.com)). Built with Astro 5 using a customized Klisé-inspired theme, focusing on web development, IoT/Home Assistant, and interactive hardware projects.

## Tech Stack & Dependencies
- **Engine**: Astro 5, TypeScript, Node 22, pnpm
- **Media Optimization**: `sharp` (via `astro:assets`) for WebP responsive images; H.264 `.mp4` + `.poster.jpg` for animated clips (replacing legacy GIFs)
- **Styling & Highlighting**: Sass (`src/styles/`), Shiki syntax highlighter (`github-dark`)
- **Integrations**: `@astrojs/mdx`, `@astrojs/rss`, `@astrojs/sitemap`, `rehype-slug`, `rehype-autolink-headings`

## Common Commands
- **Local Dev Server (with drafts/future posts)**: `pnpm dev`
- **Local Production Dev Server**: `pnpm dev:prod`
- **Production Build**: `pnpm build` (outputs to `dist/`)
- **Drafts Staging Build**: `pnpm build:drafts` (sets `SITE_URL=https://content.nathanorick.com`, `SITE_BASE=/drafts`, `INCLUDE_DRAFTS=true`)
- **Type Check**: `pnpm check`
- **Preview Built Site**: `pnpm preview`
- **Create Post**: `pnpm new-post "Post Title"` (scaffolds `src/content/posts/<slug>/index.mdx`)
- **Install Dependencies**: `pnpm install`

## Content Architecture & Conventions
- **Posts (`src/content/posts/`)**: Each post lives in its own directory named after its exact URL slug: `src/content/posts/<slug>/index.mdx` (outputs to `/:slug/`). Co-locate post-specific images, `.mp4` videos, `.poster.jpg` thumbnails, and `gallery/` subfolders inside that same directory.
- **Standard Markdown Headings**: Top-level sections in posts use `## Heading` (not `# Heading`, since the post title renders as `<h1>`).
- **Front Matter**:
  ```yaml
  ---
  title: "Title Here"
  date: 2026-12-23
  tags: [tag1, tag2]
  description: "Short description"
  image: "./relative-image.jpg" # optional; relative path resolved by Astro
  published: true # set false for draft; future date schedules publishing
  ---
  ```
- **MDX Components (`src/components/mdx/`)**:
  - Responsive image or click-to-play MP4 video:
    ```mdx
    import Picture from '@/components/mdx/Picture.astro';
    <Picture post="post-slug" src="image.jpg" alt="..." />
    <Picture post="post-slug" src="demo.mp4" alt="..." />
    ```
  - Note: For `.mp4` clips, co-locate a matching `<stem>.poster.jpg` frame-0 poster image in the same folder. Never name a video poster `<stem>.jpg` inside `gallery/` if a photo with that basename already exists.
  - Responsive YouTube embed: `<Video src="https://www.youtube.com/embed/..." />` (`@/components/mdx/Video.astro`)
  - Internal post link with hover preview card: `<PostLink postId="/slug" anchor="optional-heading" />` (`@/components/mdx/PostLink.astro`)
  - Masonry gallery: place `## Gallery` directly in MDX above `<Gallery post="post-slug" />` (`@/components/mdx/Gallery.astro`, reads `gallery/` subfolder) so the heading is indexed in the TOC and gets an anchor permalink
  - Base-aware internal link: `<BaseLink href="/slug/">Text</BaseLink>` (`@/components/mdx/BaseLink.astro`)
- **Projects (`src/content/projects/`)**: Collection pages output to `/projects/:slug/` (e.g. `src/content/projects/<slug>/index.mdx`).
- **Interactive Posts**: Custom dashboards/apps live in `src/components/interactive/` and are mounted inside a thin `src/content/posts/<slug>/index.mdx` entry with `custom_layout: default`, `full_width: true`, and `force_theme: dark`.
- **Static Pages & Endpoints (`src/pages/`)**: `index.astro`, `about.mdx`, `contact.astro`, `presentations.mdx`, `projects/`, `archive.astro`, `tags.astro`, `terms.astro`, `404.astro`, `feed.xml.ts`, `search.json.ts`, `sitemap.xml.ts`.
- **Shared Images & Public Files**: Shared images live in `src/assets/img/` (optimized via `astro:assets`); `public/` holds `ads.txt`, `content.sitemap.xml`, `assets/favicons/`, and `halloween-2026-recap/` static data/scripts.

## Analytics (GA4)
- Production builds inject GA4 `gtag.js` only when `PUBLIC_GA_MEASUREMENT_ID` matches `G-...` (set via GitHub Actions repository variable `vars.PUBLIC_GA_MEASUREMENT_ID` or local env).

## Deployment & CI/CD
- **Production (`.github/workflows/main.yml`)**: On push to `main`, builds `dist/` with Node 22 + pnpm, syncs to AWS S3, and invalidates AWS CloudFront.
- **Drafts (`.github/workflows/publish-drafts.yml`)**: Runs `pnpm build:drafts` to staging S3 bucket (`https://content.nathanorick.com/drafts/`). Supports `workflow_dispatch` to preview any branch (`gh workflow run publish-drafts.yml --ref <branch>`).
- **Scheduled Posts (`.github/workflows/schedule-posts.yml`)**: Daily cron at 06:00 UTC rebuilds and publishes scheduled posts once their `date` is reached.

## Critical Rules for Agents
- **Always Preview Before Publishing**: Never push site changes directly to `main` without Nathan's approval. Push changes to a feature branch, run `gh workflow run publish-drafts.yml --ref <branch>`, wait for it to finish, and send Nathan the preview link (`https://content.nathanorick.com/drafts/`) before merging/pushing to `main`.
- **Preserve Trailing Slashes & URL Slugs**: Keep `trailingSlash: 'always'` and exact post slugs—Utterances comments and Google Apps Script reaction counts key off page URLs.
- **Use `withBase()` for Internal Links**: Wrap internal URLs with `withBase()` from `@/utils/url` (or `<BaseLink>` in MDX) so `/drafts/` staging builds work cleanly.
- **Do Not Edit `dist/` or `.astro/` Directly**: Both are generated output.
