import { createNavigation } from 'next-intl/navigation';
import { defineRouting } from 'next-intl/routing';

/*
 * Pathnames are kept identical for every locale: the app is exported as static HTML, so there is
 * no middleware to rewrite localized URLs (e.g. `/fr/connexion`) to their route folders.
 */
export const routing = defineRouting({
    locales: ['fr', 'de', 'en', 'it'],
    defaultLocale: 'fr',
    localePrefix: 'always',
    pathnames: {
        '/': '/',
        '/profile': '/profile',
        '/login': '/login',
        '/register': '/register',
        '/password-reset': '/password-reset',
        '/shops': '/shops',
        '/shops/add': '/shops/add',
        '/shops/[[...slug]]': '/shops/[[...slug]]',
        '/charter': '/charter',
        '/faq': '/faq',
        '/privacy-policy': '/privacy-policy',
        '/about': '/about'
    }
});

export const { Link, redirect, usePathname, useRouter } =
    createNavigation(routing);
