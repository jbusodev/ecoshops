import { routing } from 'i18n/routing';
import { BASE_PATH } from '@/lib/basePath';

/**
 * Exported as `404.html`, which GitHub Pages serves for any unknown URL.
 *
 * Shop pages for shops created in the browser (`/{locale}/shops/{id}/...`) are not pre-rendered,
 * so those URLs are forwarded to the shops page, which restores the original path client-side
 * (see `components/shared/SpaPathRestore.tsx`).
 */
export default function NotFoundRoot() {
  const locales = routing.locales.join('|');
  const script = `(function(){var b='${BASE_PATH}';var p=location.pathname.slice(b.length);var m=p.match(new RegExp('^/(${locales})/shops/.+'));if(m){location.replace(b+'/'+m[1]+'/shops?__path='+encodeURIComponent(p+location.search)+location.hash);}})();`;
  return (
    <html lang={routing.defaultLocale}>
      <head>
        <title>404 - EcoShops</title>
        <script dangerouslySetInnerHTML={{ __html: script }} />
      </head>
      <body style={{ fontFamily: 'system-ui, sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', margin: 0, color: '#292929' }}>
        <h1 style={{ fontSize: '6rem', color: '#00AE65', margin: 0 }}>404</h1>
        <p>Page not found · Page introuvable · Seite nicht gefunden · Pagina non trovata</p>
        <a href={`${BASE_PATH}/`} style={{ marginTop: '1rem', padding: '0.75rem 1.5rem', background: '#16a34a', color: 'white', borderRadius: '0.5rem', textDecoration: 'none' }}>EcoShops</a>
      </body>
    </html>
  );
}
