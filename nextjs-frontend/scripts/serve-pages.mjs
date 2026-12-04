// Serves ./out like GitHub Pages serves a project site: /<base>/path → path, path.html,
// path/index.html, else 404.html. Usage: node scripts/serve-pages.mjs [port] [base]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const port = Number(process.env.PORT || process.argv[2] || 4173);
const base = process.argv[3] ?? '/ecoshops';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'out');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.woff': 'font/woff', '.woff2': 'font/woff2', '.webm': 'video/webm', '.ico': 'image/x-icon' };

const isFile = async (p) => (await stat(p).catch(() => null))?.isFile();

createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    let path = decodeURIComponent(url.pathname);
    if (base && path === '/') { res.writeHead(302, { Location: `${base}/` }); return res.end(); }
    if (base && !path.startsWith(base)) { res.writeHead(404); return res.end('Not found'); }
    path = normalize(path.slice(base.length) || '/').split('\\').join('/');
    const candidates = [path, `${path}.html`, join(path, 'index.html')].map((p) => join(root, p));
    for (const file of candidates) {
        if (await isFile(file)) {
            res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
            return res.end(await readFile(file));
        }
    }
    res.writeHead(404, { 'Content-Type': types['.html'] });
    res.end(await readFile(join(root, '404.html')));
}).listen(port, () => console.log(`Serving out/ at http://localhost:${port}${base}/`));
