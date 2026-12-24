import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';

const siteUrl = process.env.SITE_URL || 'https://nathanorick.com';
const siteBase = process.env.SITE_BASE || '/';
const SITE_TIMEZONE = 'America/New_York';

const IMAGE_EXT_RE = /\.(jpe?g|png|webp)$/i;
const VIDEO_EXT_RE = /\.mp4$/i;

function getTodayInTimezone(tz) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function isPostDirVisible(postDir, includeDrafts, todayStr) {
  if (includeDrafts) return true;
  const mdxPath = path.join(postDir, 'index.mdx');
  const mdPath = path.join(postDir, 'index.md');
  const entryPath = fs.existsSync(mdxPath) ? mdxPath : fs.existsSync(mdPath) ? mdPath : null;
  if (!entryPath) return false;
  const raw = fs.readFileSync(entryPath, 'utf8');
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) return false;
  const fm = fmMatch[1];
  if (/^\s*published\s*:\s*false\b/m.test(fm)) return false;
  const dateMatch = fm.match(/^\s*date\s*:\s*["']?(\d{4}-\d{2}-\d{2})/m);
  if (dateMatch && dateMatch[1] > todayStr) return false;
  return true;
}

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out.sort();
}

function siteMediaPlugin() {
  const virtualId = 'virtual:site-media';
  const resolvedId = '\0' + virtualId;

  return {
    name: 'site-media-manifest',
    resolveId(id) {
      if (id === virtualId) return resolvedId;
    },
    configureServer(server) {
      const root = process.cwd();
      const postsRoot = path.join(root, 'src/content/posts');
      const globalRoot = path.join(root, 'src/assets/img');

      const isWatchedMedia = (filePath) =>
        (filePath.startsWith(postsRoot) || filePath.startsWith(globalRoot)) &&
        (IMAGE_EXT_RE.test(filePath) || VIDEO_EXT_RE.test(filePath));

      const isPostEntry = (filePath) =>
        filePath.startsWith(postsRoot) && /\/index\.mdx?$/i.test(filePath);

      const invalidate = () => {
        let invalidated = false;
        if (server.environments) {
          for (const env of Object.values(server.environments)) {
            const mod = env.moduleGraph.getModuleById(resolvedId);
            if (mod) {
              env.moduleGraph.invalidateModule(mod);
              invalidated = true;
            }
          }
        } else {
          const mod = server.moduleGraph.getModuleById(resolvedId);
          if (mod) {
            server.moduleGraph.invalidateModule(mod);
            invalidated = true;
          }
        }
        if (invalidated) {
          server.ws.send({ type: 'full-reload' });
        }
      };

      server.watcher.on('add', (filePath) => {
        if (isWatchedMedia(filePath) || isPostEntry(filePath)) invalidate();
      });
      server.watcher.on('unlink', (filePath) => {
        if (isWatchedMedia(filePath) || isPostEntry(filePath)) invalidate();
      });
      server.watcher.on('change', (filePath) => {
        if (isPostEntry(filePath)) invalidate();
      });
    },
    load(id) {
      if (id !== resolvedId) return;
      const root = process.cwd();
      const includeDrafts = process.env.INCLUDE_DRAFTS === 'true';
      const todayStr = getTodayInTimezone(SITE_TIMEZONE);

      const imports = [];
      const postImageEntries = [];
      const postVideoEntries = [];
      const globalImageEntries = [];
      let idx = 0;

      // Visible posts only -> unpublished/future draft media never enters production dist/
      const postsRoot = path.join(root, 'src/content/posts');
      if (fs.existsSync(postsRoot)) {
        for (const entry of fs.readdirSync(postsRoot, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
          if (!entry.isDirectory()) continue;
          const postDir = path.join(postsRoot, entry.name);
          if (!isPostDirVisible(postDir, includeDrafts, todayStr)) continue;

          for (const file of walkFiles(postDir)) {
            const relFromRoot = '/' + path.relative(root, file).split(path.sep).join('/');
            if (IMAGE_EXT_RE.test(file)) {
              const varName = `pi_${idx++}`;
              imports.push(`import ${varName} from ${JSON.stringify(relFromRoot)};`);
              postImageEntries.push(`  ${JSON.stringify(relFromRoot)}: ${varName},`);
            } else if (VIDEO_EXT_RE.test(file)) {
              const varName = `pv_${idx++}`;
              imports.push(`import ${varName} from ${JSON.stringify(`${relFromRoot}?url`)};`);
              postVideoEntries.push(`  ${JSON.stringify(relFromRoot)}: ${varName},`);
            }
          }
        }
      }

      // Global images under src/assets/img
      const globalRoot = path.join(root, 'src/assets/img');
      for (const file of walkFiles(globalRoot)) {
        if (!IMAGE_EXT_RE.test(file)) continue;
        const relFromRoot = '/' + path.relative(root, file).split(path.sep).join('/');
        const varName = `gi_${idx++}`;
        imports.push(`import ${varName} from ${JSON.stringify(relFromRoot)};`);
        globalImageEntries.push(`  ${JSON.stringify(relFromRoot)}: ${varName},`);
      }

      return [
        ...imports,
        `export const postImages = {\n${postImageEntries.join('\n')}\n};`,
        `export const postVideos = {\n${postVideoEntries.join('\n')}\n};`,
        `export const globalImages = {\n${globalImageEntries.join('\n')}\n};`,
      ].join('\n');
    },
  };
}

export default defineConfig({
  site: siteUrl,
  base: siteBase,
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    format: 'directory',
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
  ],
  markdown: {
    processor: unified({
      rehypePlugins: [
        rehypeSlug,
        [
          rehypeAutolinkHeadings,
          {
            behavior: 'prepend',
            properties: {
              className: ['anchor-head'],
              ariaHidden: true,
              tabIndex: -1,
            },
            content: [],
          },
        ],
      ],
    }),
    shikiConfig: {
      theme: 'github-dark',
    },
  },
  vite: {
    plugins: [siteMediaPlugin()],
    build: {
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    },
    css: {
      preprocessorOptions: {
        scss: {
          silenceDeprecations: ['import', 'legacy-js-api'],
        },
      },
    },
  },
});
