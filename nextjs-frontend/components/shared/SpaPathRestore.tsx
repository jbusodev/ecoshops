'use client';
import { useEffect } from 'react';
import { withBasePath } from '@/lib/basePath';

/**
 * Counterpart of `app/not-found.tsx`: when a non pre-rendered shop URL was forwarded as
 * `?__path=/fr/shops/42/my-shop`, put the original URL back in the address bar.
 * Next.js syncs `usePathname()` with `history.replaceState`, so the shop then opens normally.
 */
export default function SpaPathRestore() {
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const path = params.get('__path');
        if (!path || !path.startsWith('/')) return;
        // Wait one tick: child effects run before the App Router's own effect, which is what
        // patches `history.replaceState` so that `usePathname()` follows the change.
        const timer = window.setTimeout(() => {
            window.history.replaceState(null, '', withBasePath(path) + window.location.hash);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);
    return null;
}
