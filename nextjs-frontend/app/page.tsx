import { routing } from 'i18n/routing';
import { BASE_PATH } from '@/lib/basePath';

/** `/` → `/{locale}`: picks the visitor's language on the client (no middleware in a static export). */
export default function RootPage() {
  const locales = JSON.stringify(routing.locales);
  const script = `(function(){var l=${locales};var p=(navigator.languages||[navigator.language||'']).map(function(x){return x.slice(0,2).toLowerCase()}).find(function(x){return l.indexOf(x)>-1})||'${routing.defaultLocale}';location.replace('${BASE_PATH}/'+p+location.search+location.hash);})();`;
  return (
    <html lang={routing.defaultLocale}>
      <head>
        <title>EcoShops</title>
        <meta name="robots" content="noindex" />
        <noscript>
          <meta httpEquiv="refresh" content={`0; url=${BASE_PATH}/${routing.defaultLocale}`} />
        </noscript>
        <script dangerouslySetInnerHTML={{ __html: script }} />
      </head>
      <body />
    </html>
  );
}
