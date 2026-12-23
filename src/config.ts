import { withBase } from './utils/url';

export interface MenuItem {
  title: string;
  path?: string;
  url?: string;
  external?: boolean;
}

export const siteConfig = {
  title: 'Nathan Orick',
  plainDescription: 'A blog mostly about web development and programming.',
  lang: 'en-US',
  timezone: 'America/New_York',
  image: '/assets/img/ogp.png',
  commentsRepo: 'cnorick/nathanorick.com',
  defaultMode: 'dark' as 'dark' | 'light',
  wpm: 200,
  numberOfHomePosts: 5,
  googleAnalyticsId:
    import.meta.env.PUBLIC_GA_MEASUREMENT_ID ||
    process.env.PUBLIC_GA_MEASUREMENT_ID ||
    '',
  author: {
    name: 'Nathan Orick',
    bioHtml: `I'm a software engineer, I'm passionate about building things for the web, and of course, I love coffee <a href="${withBase('/coffee/')}">☕</a>.`,
    username: 'norick',
    github: 'cnorick',
    showGithubFollowerCount: true,
    email: 'nathan@nathanorick.com',
    avatar: '/assets/img/avatar.jpg',
  },
  menus: [
    { title: 'home', path: '/', external: false },
    { title: 'projects', path: '/projects/', external: false },
    { title: 'posts', path: '/archive/', external: false },
    { title: 'workshop', url: 'https://static.nathanorick.com', external: false },
    { title: 'about', path: '/about/', external: false },
  ] satisfies MenuItem[],
};
