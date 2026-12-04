/** Base path the static site is served from (e.g. `/ecoshops` on GitHub Pages). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

/**
 * Prefixes an absolute, site-relative path with the base path.
 * Leaves external URLs, data URLs and already-prefixed paths untouched.
 */
export function withBasePath(path: string): string {
    if (!BASE_PATH || !path.startsWith('/') || path.startsWith('//')) return path;
    if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`) || path.startsWith(`${BASE_PATH}?`)) return path;
    return `${BASE_PATH}${path}`;
}

/** `history.pushState` with a site-relative URL, keeping the base path. */
export function pushUrl(url: string) {
    window.history.pushState(null, '', withBasePath(url));
}
