import { usePathname } from 'next/navigation';

/**
 * Segments after `/{locale}/shops/`, e.g. `['42', 'my-shop', 'products']`.
 *
 * Read from the URL rather than `useParams()`: shop pages are opened client-side with
 * `history.pushState`, which updates the pathname but not the route params of the static page.
 */
export function useSlug(): string[] {
    const pathname = usePathname();
    const segments = pathname.split('/').filter(Boolean); // [locale, 'shops', ...slug]
    return segments[1] === 'shops' ? segments.slice(2) : [];
}
