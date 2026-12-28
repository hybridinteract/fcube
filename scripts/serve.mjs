// Serves a folder the way GitHub Pages does: gzip, index.html for folders, 301 to a trailing slash, 404.html.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { createGzip } from 'node:zlib';

const [dir = 'dist', port = '4402'] = process.argv.slice(2);
const root = path.resolve(dir);
const types = {
	'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
	'.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.xml': 'application/xml', '.png': 'image/png',
	'.webp': 'image/webp', '.txt': 'text/plain', '.md': 'text/markdown', '.wasm': 'application/wasm',
};

createServer((req, res) => {
	const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
	let file = path.join(root, url);
	if (!file.startsWith(root)) return res.writeHead(403).end();
	if (existsSync(file) && statSync(file).isDirectory()) {
		if (!url.endsWith('/')) return res.writeHead(301, { location: `${url}/` }).end();
		file = path.join(file, 'index.html');
	}
	const found = existsSync(file);
	if (!found) file = path.join(root, '404.html');
	const type = types[path.extname(file)] ?? 'application/octet-stream';
	const zip = /text|javascript|json|xml|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '');
	res.writeHead(found ? 200 : 404, {
		'content-type': /^text|javascript|json|xml/.test(type) ? `${type}; charset=utf-8` : type,
		...(zip && { 'content-encoding': 'gzip' }),
	});
	const body = createReadStream(file);
	(zip ? body.pipe(createGzip()) : body).pipe(res);
}).listen(Number(port), '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
