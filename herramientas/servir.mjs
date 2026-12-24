// Muestra la app en esta computadora: node herramientas/servir.mjs [carpeta] [puerto]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };
export function servir(carpeta, puerto = 0) {
  return new Promise(ok => {
    const s = http.createServer((q, r) => {
      // Se publica dentro de una subcarpeta, igual que en GitHub Pages.
      let u = decodeURIComponent(q.url.split('?')[0]);
      if (!u.startsWith('/app/')) { r.writeHead(302, { Location: '/app/' }); return r.end(); }
      const p = path.join(s.carpeta, u.slice(5) || 'index.html');
      if (!p.startsWith(s.carpeta) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': T[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
    });
    s.carpeta = path.resolve(carpeta);
    s.listen(puerto, () => ok(s));
  });
}
if (process.argv[1].endsWith('servir.mjs')) { const s = await servir(process.argv[2] || 'docs', +(process.argv[3] || 8080)); console.log('http://localhost:' + s.address().port + '/app/'); }
