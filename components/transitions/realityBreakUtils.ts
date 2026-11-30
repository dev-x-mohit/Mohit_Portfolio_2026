export type RealityRouteProfile = 'home' | 'projects' | 'project-detail' | 'about' | 'contact' | 'default';

export interface ParsedNavTarget {
  isInternal: boolean;
  isSamePageHash: boolean;
  isSameRoute: boolean;
  href: string;
  pathname: string;
  search: string;
  hash: string;
  routeKey: string;
  profile: RealityRouteProfile;
  label: string;
}

const FILE_DOWNLOAD_EXT_RE =
  /\.(pdf|zip|tar|gz|dmg|exe|apk|csv|json|xml|txt|doc|docx|xls|xlsx|ppt|pptx|png|jpe?g|webp|svg|mp4|mp3)$/i;

export function getRouteProfile(pathname: string): RealityRouteProfile {
  if (!pathname || pathname === '/') return 'home';
  if (pathname === '/projects') return 'projects';
  if (pathname.startsWith('/projects/')) return 'project-detail';
  if (pathname === '/about' || pathname.startsWith('/about/')) return 'about';
  if (pathname === '/contact' || pathname.startsWith('/contact/')) return 'contact';
  return 'default';
}

export function formatRouteCoordLabel(pathname: string): string {
  if (!pathname || pathname === '/') return 'SHIFT // 00_HOME';
  const clean = pathname.replace(/^\/+|\/+$/g, '').toUpperCase().replace(/\//g, ' · ');
  return `SHIFT // ${clean}`;
}

export function parseNavigationTarget(
  rawHref: string,
  currentPathname: string,
  currentSearch = '',
  anchor?: HTMLAnchorElement | null
): ParsedNavTarget {
  const trimmed = rawHref.trim();
  const emptyResult: ParsedNavTarget = {
    isInternal: false,
    isSamePageHash: false,
    isSameRoute: false,
    href: trimmed,
    pathname: currentPathname,
    search: currentSearch,
    hash: '',
    routeKey: `${currentPathname}${currentSearch}`,
    profile: getRouteProfile(currentPathname),
    label: '',
  };

  if (!trimmed) return emptyResult;

  if (/^(mailto:|tel:|javascript:|blob:|data:)/i.test(trimmed)) {
    return emptyResult;
  }

  if (anchor) {
    if (anchor.hasAttribute('download')) return emptyResult;
    const target = anchor.getAttribute('target');
    if (target && target !== '_self') return emptyResult;
    if (anchor.dataset.realityBreak === 'false') return emptyResult;
  }

  if (trimmed.startsWith('#')) {
    return {
      ...emptyResult,
      isInternal: true,
      isSamePageHash: true,
      isSameRoute: true,
      hash: trimmed,
    };
  }

  try {
    const base =
      typeof window !== 'undefined' ? window.location.origin : 'https://localhost';
    const url = new URL(trimmed, base);

    if (typeof window !== 'undefined' && url.origin !== window.location.origin) {
      return emptyResult;
    }

    if (FILE_DOWNLOAD_EXT_RE.test(url.pathname)) {
      return emptyResult;
    }

    const normalizedCurrentSearch = currentSearch
      ? currentSearch.startsWith('?')
        ? currentSearch
        : `?${currentSearch}`
      : '';

    const isSamePath = url.pathname === currentPathname;
    const isSameSearch = url.search === normalizedCurrentSearch;
    const isSameRoute = isSamePath && isSameSearch;
    const isSamePageHash = isSameRoute && Boolean(url.hash);

    return {
      isInternal: true,
      isSamePageHash,
      isSameRoute,
      href: `${url.pathname}${url.search}${url.hash}`,
      pathname: url.pathname,
      search: url.search,
      hash: url.hash,
      routeKey: `${url.pathname}${url.search}`,
      profile: getRouteProfile(url.pathname),
      label: formatRouteCoordLabel(url.pathname),
    };
  } catch {
    return emptyResult;
  }
}

export function isModifiedClick(e: MouseEvent | React.MouseEvent): boolean {
  return (
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey ||
    ('button' in e && e.button !== 0)
  );
}
