export function normalizeBase(base: string = import.meta.env.BASE_URL): string {
  if (!base || base === '/') return '/';
  const withLeading = base.startsWith('/') ? base : `/${base}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function withBase(path: string, base: string = import.meta.env.BASE_URL): string {
  if (!path) return normalizeBase(base);
  if (/^(https?:)?\/\//.test(path) || path.startsWith('mailto:') || path.startsWith('#')) {
    return path;
  }
  const normalizedBase = normalizeBase(base);
  const cleanPath = path.replace(/^\/+/, '');
  if (!cleanPath) return normalizedBase;
  return `${normalizedBase}${cleanPath}`;
}

export function absoluteUrl(path: string, site: URL | string): string {
  const siteStr = typeof site === 'string' ? site : site.toString();
  const baseOrigin = siteStr.replace(/\/+$/, '');
  const withBasePath = withBase(path);
  if (/^https?:\/\//.test(withBasePath)) return withBasePath;
  return `${baseOrigin}${withBasePath.startsWith('/') ? '' : '/'}${withBasePath}`;
}

export function stripBase(pathname: string, base: string = import.meta.env.BASE_URL): string {
  const normalizedBase = normalizeBase(base);
  if (normalizedBase === '/') return pathname || '/';
  const baseNoTrailing = normalizedBase.slice(0, -1);
  if (pathname === baseNoTrailing || pathname === normalizedBase) return '/';
  if (pathname.startsWith(normalizedBase)) {
    return `/${pathname.slice(normalizedBase.length)}`;
  }
  return pathname || '/';
}
