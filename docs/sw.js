/* Sirve la app sin conexión.
   - 'ntic-archivos' guarda cada archivo con su huella (?v=...). Dos versiones pueden convivir.
   - 'ntic-estado' guarda qué versión está activa. Solo cambia cuando la descarga nueva está completa. */
const ARCHIVOS = 'ntic-archivos', ESTADO = 'ntic-estado';
const raiz = new URL('./', self.location).href;

async function leer(nombre) {
  const c = await caches.open(ESTADO);
  const r = await c.match(raiz + '__' + nombre);
  return r ? r.json() : null;
}

self.addEventListener('install', e => {
  // Guarda lo mínimo para que la app abra aunque todavía no se haya descargado el material.
  e.waitUntil((async () => {
    const r = await fetch(raiz + 'descarga.json?t=' + Date.now(), { cache: 'no-store' });
    const m = await r.json();
    const c = await caches.open(ARCHIVOS);
    for (const a of m.archivos.filter(x => x.n)) {
      const k = raiz + a.u + '?v=' + a.h;
      if (await c.match(k)) continue;
      const x = await fetch(k, { cache: 'no-store' });
      if (!x.ok) throw new Error('No se pudo guardar ' + a.u);
      await c.put(k, x);
    }
    const est = await caches.open(ESTADO);
    await est.put(raiz + '__base', new Response(JSON.stringify(m)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(raiz)) return;
  if (u.search) return; // descargas y control de versión: siempre a la red
  let ruta = decodeURIComponent(u.href.split('#')[0].slice(raiz.length));
  if (ruta === '') ruta = 'index.html';
  e.respondWith(responder(e.request, ruta));
});

async function guardado(m, ruta) {
  if (!m) return null;
  const a = m.archivos.find(x => x.u === ruta);
  if (!a) return null;
  const c = await caches.open(ARCHIVOS);
  return c.match(raiz + a.u + '?v=' + a.h);
}

async function responder(pedido, ruta) {
  const activo = await leer('activo');
  const listo = await guardado(activo, ruta);
  if (listo) return listo;
  try {
    // Siempre pregunta si hay algo más nuevo, para no mostrar una copia vieja del navegador.
    return await fetch(pedido.url, { cache: 'no-cache' });
  } catch (err) {
    const base = await guardado(await leer('base'), ruta);
    if (base) return base;
    throw err;
  }
}
