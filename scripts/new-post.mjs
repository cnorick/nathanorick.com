import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
let publishDay = 'Monday';
const titleParts = [];

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--publish-day' && args[i + 1]) {
    publishDay = args[++i];
  } else {
    titleParts.push(args[i]);
  }
}

const title = titleParts.join(' ').trim();
if (!title) {
  console.error('Usage: pnpm new-post "Post Title" [--publish-day Monday]');
  process.exit(1);
}

const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const targetDayIdx = dayNames.indexOf(publishDay.toLowerCase());
const now = new Date();
let delta = 0;
if (targetDayIdx >= 0) {
  delta = (targetDayIdx - now.getDay() + 7) % 7;
  if (delta === 0) delta = 7;
}
const publishDate = new Date(now);
publishDate.setDate(now.getDate() + delta);
const dateStr = [
  publishDate.getFullYear(),
  String(publishDate.getMonth() + 1).padStart(2, '0'),
  String(publishDate.getDate()).padStart(2, '0'),
].join('-');

const slug = title
  .toLowerCase()
  .replace(/&/g, 'and')
  .replace(/[^a-z0-9\s-]/g, '')
  .trim()
  .replace(/\s+/g, '-')
  .replace(/-+/g, '-');

const postDir = path.join('src', 'content', 'posts', slug);
const postFile = path.join(postDir, 'index.mdx');

if (fs.existsSync(postFile)) {
  console.error(`${postFile} already exists!`);
  process.exit(1);
}

fs.mkdirSync(postDir, { recursive: true });
fs.writeFileSync(
  postFile,
  `---
title: "${title.replace(/"/g, '\\"')}"
date: ${dateStr}
tags: []
description: ""
published: false
---

`
);

console.log(`Created new post: ${postFile}`);
