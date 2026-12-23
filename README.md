# nathanorick.com

Personal technical blog and portfolio for Nathan Orick, built with [Astro 5](https://astro.build), TypeScript, Sass, and MDX.

## Features

- Light & dark mode toggle with flash-free initialization and per-page `force_theme`
- Responsive WebP images (`astro:assets` + Sharp) and click-to-play H.264 `.mp4` clips with static posters
- Masonry post galleries (`<Gallery />`)
- Internal post hover preview cards (`<PostLink />`)
- Collapsible table of contents and heading anchor links
- Shiki syntax highlighting with copy-to-clipboard button
- Client-side archive search (`/archive/` + `/search.json`)
- RSS feed (`/feed.xml`) and sitemap (`/sitemap-index.xml`)
- Utterances comments, Google Apps Script reactions + confetti, and Formspree contact form
- Interactive telemetry dashboard support (`halloween-2026-recap`)
- Optional GA4 analytics via `PUBLIC_GA_MEASUREMENT_ID` in production builds

## Local Development

```bash
pnpm install
pnpm dev          # includes drafts & future-dated posts
pnpm dev:prod     # production visibility rules
pnpm check        # Astro + TypeScript check
pnpm build        # production build -> dist/
pnpm build:drafts # staging preview build (base /drafts/) -> dist/
pnpm preview      # preview built dist/ locally
```

## Create a New Post

```bash
pnpm new-post "Title of the New Post"
```

This creates `src/content/posts/<slug>/index.mdx` scheduled for the next Monday with `published: false`.

## Converting GIFs or Raw Videos to Web MP4 + Poster

```bash
# Convert GIF/video to web-friendly H.264 MP4
ffmpeg -y -i input.gif -movflags +faststart -pix_fmt yuv420p \
  -vf "scale='min(1080,iw)':-2,scale=trunc(iw/2)*2:trunc(ih/2)*2" \
  -c:v libx264 -crf 24 -preset medium -an output.mp4

# Extract frame-0 poster image (named <stem>.poster.jpg)
ffmpeg -y -i output.mp4 -vframes 1 -q:v 2 output.poster.jpg
```

## License

This project is open source and available under the [MIT License](LICENSE).
