// Pruebas de funcionamiento sin conexión. Uso: node herramientas/probar.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { servir } from './servir.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'ntic-'));
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const armar = (salida, contenido) => execFileSync('node', [path.join(raiz, 'herramientas/armar.mjs'), '--borrador'], { env: { ...process.env, SALIDA: salida, CONTENIDO: contenido } });
// Versión 1: el contenido actual. Versión 2: con cambios en las dos unidades.
const v1 = path.join(T, 'v1'), v2 = path.join(T, 'v2'), c2 = path.join(T, 'c2');
armar(v1, path.join(raiz, 'contenido')); fs.cpSync(path.join(raiz, 'contenido'), c2, { recursive: true });
for (const n of [1, 2]) fs.appendFileSync(`${c2}/unidad-${n}/explicacion.md`, '\n## Agregado de prueba\n\nTexto nuevo de la versión dos.\n');
const nov = JSON.parse(fs.readFileSync(c2 + '/novedades.json')); fs.writeFileSync(c2 + '/novedades.json', JSON.stringify([{ version: '9999.1', fecha: '2027-01-01', cambios: ['Cambio de prueba'] }, ...nov]));
armar(v2, c2);
const curso = JSON.parse(fs.readFileSync(v1 + '/datos/curso.json'));

const vp = { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true };
const ir = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(150); };
const abrirCon = async (perfil, U) => { const c = await chromium.launchPersistentContext(perfil, vp); const p = c.pages()[0] || await c.newPage(); p.errores = []; p.on('pageerror', e => p.errores.push(e.message)); await p.goto(U).catch(e => p.errores.push(e.message)); return { c, p }; };
const cerrar = s => new Promise(r => { s.closeAllConnections(); s.close(r); });
// Servidor que corta la conexión después de N archivos
const conCorte = async (carpeta, puerto) => {
  const s = await servir(carpeta, puerto); const [f] = s.listeners('request'); s.removeAllListeners('request'); s.pedidos = []; s.quedan = Infinity;
  s.on('request', (q, r) => { if (q.url.includes('?v=')) { if (s.quedan-- <= 0) return q.socket.destroy(); s.pedidos.push(q.url); } f(q, r); }); return s;
};
const rutas = ['#/', '#/fichas', '#/lecturas', '#/presentaciones', '#/actividades', '#/acerca', '#/buscar', '#/agenda', '#/ayuda', '#/ajustes', '#/instalar/android', '#/instalar/ios', ...curso.unidades.flatMap(u => [`#/unidad/${u.numero}`, ...(u.explicacion ? [`#/unidad/${u.numero}/explicacion`] : []), ...(u.presentacion ? [`#/presentacion/${u.numero}`] : []), ...u.fichas.filter(f => f.lista).map(f => `#/ficha/${f.numero}`), ...u.fichas.filter(f => f.lista).map(f => `#/actividad/${f.numero}`)])];
const recorrer = async p => { const f = []; for (const r of rutas) { await ir(p, r); const t = await p.textContent('main'); if (/todavía no está en tu celular|No pudimos|No encontramos esa/.test(t) || !(await p.$('main h1'))) f.push(r); } return f; };

async function sinConexion() {
  const s = await conCorte(v1), P = s.address().port, U = `http://localhost:${P}/app/`, perfil = path.join(T, 'p1'), afuera = [];
  let { c, p } = await abrirCon(perfil, U); p.on('request', q => { if (!q.url().startsWith(U) && !q.url().startsWith('data:')) afuera.push(q.url()); });
  await p.waitForSelector('h1'); ok((await p.textContent('h1')) === 'Instalá la app', 'La primera vez muestra cómo instalar');
  await ir(p, '#/descarga'); await p.click('[data-bajar]'); await p.waitForSelector('.listo');
  ok((await p.textContent('.listo')).includes(curso.version), 'Muestra «Listo para usar sin internet» con la versión');
  await c.close(); await cerrar(s); // Se cierra la app y se apaga el servidor: no hay conexión posible
  ({ c, p } = await abrirCon(perfil, U)); await p.waitForSelector('h1');
  let f = await recorrer(p); ok(!f.length, `Sin conexión y después de cerrarla, abren las ${rutas.length} pantallas ${f}`);
  await ir(p, '#/'); await p.waitForTimeout(400);
  ok(await p.evaluate(async () => { await document.fonts.ready; return document.fonts.check('16px Oxanium') && document.fonts.check('16px Lexend') && [...document.images].length > 7 && [...document.images].every(i => i.complete && i.naturalWidth > 0); }), 'Las ilustraciones y las letras cargan sin conexión');
  await ir(p, '#/buscar'); await p.fill('#q', 'memoria ram'); ok((await p.$$('#res .fila')).length > 0, 'El buscador funciona sin conexión'); 
  await p.fill('#q', 'periferico'); ok((await p.textContent('#res')).includes('Periférico'), 'El buscador encuentra aunque falten tildes');
  await c.close(); ({ c, p } = await abrirCon(perfil, U)); await ir(p, '#/descarga'); ok(!!(await p.$('.listo')), 'Al reabrirla otra vez sigue lista'); ok(!p.errores.length, 'Sin errores ' + p.errores);
  ok(!afuera.length, 'No se conecta con ningún otro sitio ' + afuera); await c.close();
}
async function corteYActualizacion() {
  let s = await conCorte(v1); const P = s.address().port, U = `http://localhost:${P}/app/`, perfil = path.join(T, 'p2');
  let { c, p } = await abrirCon(perfil, U); await p.waitForSelector('h1'); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(400);
  s.pedidos = []; s.quedan = 3; await ir(p, '#/descarga'); await p.click('[data-bajar]'); await p.waitForSelector('text=Se cortó la descarga');
  ok(!(await p.$('.listo')), 'Si la descarga se corta, no dice «Listo»'); const antes = new Set(s.pedidos); ok(antes.size === 3, `Se cortó con ${antes.size} archivos guardados`);
  await c.close(); s.pedidos = []; s.quedan = Infinity; ({ c, p } = await abrirCon(perfil, U)); await ir(p, '#/descarga'); await p.waitForSelector('[data-bajar]'); await p.click('[data-bajar]'); await p.waitForSelector('.listo');
  ok(s.pedidos.length > 0 && !s.pedidos.some(x => antes.has(x)), 'Al retomar baja solo lo que faltaba');
  // Avance del alumno
  await ir(p, '#/ajustes'); await p.check('input[value=oscuro]', { force: true }); await p.check('input[value=grande]', { force: true });
  await ir(p, '#/presentacion/2'); for (let i = 0; i < 4; i++) { await p.click('[data-ir="1"]'); await p.waitForTimeout(700); }
  await p.evaluate(() => localStorage.setItem('ntic:avance-de-prueba', 'ficha 1 leída'));
  const guardado = () => p.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(x => x[0].startsWith('ntic:')).sort())); const g1 = await guardado();
  ok(g1.includes('["ntic:diapo:2","4"]'), 'Recuerda en qué diapositiva quedó');
  await c.close(); s.carpeta = v2; ({ c, p } = await abrirCon(perfil, U)); await p.waitForSelector('#aviso p'); ok((await p.textContent('#aviso')).includes('material nuevo'), 'Avisa que hay material nuevo');
  await ir(p, '#/descarga'); const n = await p.textContent('.novedad'); ok(n.includes('Cambio de prueba') && /\d+ KB/.test(n), 'Dice qué cambió y cuánto pesa: ' + n.match(/Actualizar · [^L]+/)[0]);
  s.quedan = 1; await p.click('[data-bajar]'); await p.waitForSelector('text=Se cortó la descarga'); await c.close(); await cerrar(s);
  ({ c, p } = await abrirCon(perfil, U)); let f = await recorrer(p); await ir(p, '#/unidad/1/explicacion');
  ok(!f.length && !(await p.textContent('main')).includes('versión dos'), 'Con la actualización a medias, la versión anterior funciona completa sin conexión ' + f); await c.close();
  s = await conCorte(v2, P); ({ c, p } = await abrirCon(perfil, U)); await ir(p, '#/descarga'); await p.waitForSelector('[data-bajar]'); await p.click('[data-bajar]'); await p.waitForFunction(() => document.querySelector('.listo') && document.querySelector('.listo').textContent.includes('9999.1'));
  const g2 = new Map(JSON.parse(await guardado())); ok(JSON.parse(g1).every(([k, v]) => g2.get(k) === v), 'La actualización no borra el avance ni los ajustes');
  const viejos = await p.evaluate(async () => { const m = await (await (await caches.open('ntic-estado')).match(new URL('./__activo', location.href).href)).json(), h = {}; m.archivos.forEach(a => h[a.h] = 1); return (await (await caches.open('ntic-archivos')).keys()).filter(k => !h[k.url.split('v=')[1]] && /unidad/.test(k.url)).length; });
  ok(viejos === 0, 'Lo viejo se borra solo cuando lo nuevo está completo');
  await c.close(); await cerrar(s); ({ c, p } = await abrirCon(perfil, U)); await ir(p, '#/unidad/1/explicacion'); ok((await p.textContent('main')).includes('versión dos'), 'La versión nueva funciona sin conexión'); await c.close();
}
async function computadora() {
  const s = await servir(v1), b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  const U = `http://localhost:${s.address().port}/app/`; await p.goto(U + '#/fichas'); await p.waitForSelector('.tarjeta');
  await p.click('[data-filtro=lista]'); const listas = curso.unidades.flatMap(u => u.fichas).filter(f => f.lista).length; ok(await p.locator('.tarjeta:visible').count() === listas, `El filtro muestra las ${listas} fichas disponibles`);
  await ir(p, '#/presentaciones'); await p.locator('[data-proyectar]').first().click(); await p.waitForSelector('.viva'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.fullscreenElement), '«Proyectar» abre en pantalla completa');
  const n = () => p.evaluate(() => parseInt(document.querySelector('.cuenta').textContent, 10)); const a = [await n()];
  for (const k of ['ArrowRight', 'Space', 'PageDown', 'ArrowLeft', 'End', 'Home']) { await p.keyboard.press(k); await p.waitForTimeout(900); a.push(await n()); }
  const tot = curso.unidades[0].presentacion; ok(a.join() === [1, 2, 3, 4, 3, tot, 1].join(), 'El teclado pasa las diapositivas: ' + a);
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900); await p.keyboard.press('ArrowDown'); ok(await p.locator('.viva details[open]').count() === 1, 'La flecha abajo muestra una respuesta');
  const tema = () => p.evaluate(() => document.documentElement.getAttribute('data-tema')); const cl = await tema(); await p.keyboard.press('c'); ok(cl === 'claro' && await tema() === 'oscuro', 'Las presentaciones abren claras y C cambia los colores');
  await p.evaluate(() => document.exitFullscreen()); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok(await p.evaluate(() => location.hash) === '#/presentaciones', 'Escape vuelve a las presentaciones');
  ok(await tema() === 'claro', 'La app abre clara'); await p.click('[data-cambiar-tema]'); await ir(p, '#/presentacion/1'); const enDiapos = await tema(); await ir(p, '#/fichas'); ok(enDiapos === 'claro' && await tema() === 'oscuro', 'Quien elige el modo oscuro lo conserva, y las presentaciones siguen claras');
  await p.click('[data-cambiar-tema]'); await ir(p, '#/unidad/1/explicacion'); const t = () => p.evaluate(() => getComputedStyle(document.documentElement).fontSize); const t1 = await t(); await p.click('[data-letra-mas="1"]'); ok(parseFloat(await t()) > parseFloat(t1), 'A+ agranda la letra');
  const anchas = []; for (const w of [1024, 1366, 1920]) { await p.setViewportSize({ width: w, height: 768 }); for (const r of rutas) { await p.evaluate(x => { location.hash = x; }, r); await p.waitForTimeout(40); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) anchas.push(w + r); } } ok(!anchas.length, 'En computadora nada se sale de la pantalla ' + anchas);
  ok(!err.length, 'Computadora: sin errores ' + err); await b.close(); await cerrar(s);
}
// Las formas en que alguien puede quedar viendo una versión vieja.
async function versionVieja() {
  const s = await servir(v1), U = `http://localhost:${s.address().port}/app/`, tiene = p => p.evaluate(async () => { location.hash = '#/unidad/1/explicacion'; await new Promise(r => setTimeout(r, 500)); return document.body.textContent.includes('Agregado de prueba'); });
  const abrir = async (n, bajarTodo) => { s.carpeta = v1; const r = await abrirCon(path.join(T, 'viejo' + n), U + '#/fichas'); await r.p.waitForSelector('.tarjeta'); await r.p.evaluate(() => navigator.serviceWorker.ready); if (bajarTodo) { await ir(r.p, '#/descarga'); await r.p.click('[data-bajar]'); await r.p.waitForSelector('.listo'); await ir(r.p, '#/ficha/1'); } return r; };
  const volver = p => p.evaluate(() => { const a = Date.now; Date.now = () => a() + 61000; document.dispatchEvent(new Event('visibilitychange')); });
  let { c, p } = await abrir(1, false); s.carpeta = v2; await volver(p); await p.waitForTimeout(500); await Promise.all([p.waitForEvent('load'), p.evaluate(() => { setTimeout(() => { location.hash = '#/ficha/1'; }, 20); })]); await p.waitForSelector('main h1'); ok(await tiene(p), 'Pestaña abierta y sin descargar: se pone al día sola'); await c.close();
  ({ c, p } = await abrir(2, true)); s.carpeta = v2; await volver(p); await p.waitForSelector('#aviso .ya'); await p.evaluate(() => scrollTo(0, 900)); await p.waitForTimeout(150);
  ok(await p.evaluate(() => { const r = document.querySelector('#aviso p').getBoundingClientRect(); return r.top >= 0 && r.bottom < innerHeight; }), 'El aviso aparece con la app abierta y sigue a la vista al bajar');
  await Promise.all([p.waitForEvent('load'), p.click('#aviso .ya')]); await p.waitForSelector('main h1'); ok(await p.evaluate(() => location.hash) === '#/ficha/1', 'Al actualizar desde el aviso, vuelve a la misma ficha'); ok(await tiene(p), 'Y muestra la versión nueva'); await c.close();
  for (const con of [true, false]) { ({ c, p } = await abrir(con ? 3 : 4, con)); await p.evaluate(() => localStorage.setItem('ntic:diapo:2', '6')); s.carpeta = v2; await p.goto(U + 'actualizar.html#/ficha/1'); await p.waitForURL(U + '#/ficha/1'); await p.waitForSelector('main h1');
    const bien = await tiene(p) && await p.evaluate(() => localStorage.getItem('ntic:diapo:2')) === '6'; let sinRed = true; if (con) { await c.setOffline(true); await p.close(); p = await c.newPage(); await p.goto(U); await p.waitForSelector('main h1'); sinRed = await tiene(p); }
    ok(bien && sinRed, `La página de actualizar funciona ${con ? 'con' : 'sin'} material descargado y no borra el avance`); await c.close(); }
  await cerrar(s);
}
async function otrosNavegadores() {
  const s = await servir(v1), U = `http://localhost:${s.address().port}/app/`, b = await chromium.launch();
  const ver = async (ua, h) => { const c = await b.newContext({ ...vp, userAgent: ua }); const p = await c.newPage(); await p.goto(U + h); await p.waitForSelector('h1'); await p.waitForTimeout(400); const t = await p.textContent('main'); await c.close(); return t; };
  const ios = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
  ok((await ver('Mozilla/5.0 (Linux; Android 8.1; moto; wv) AppleWebKit/537.36 Version/4.0 Chrome/100.0 Mobile Safari/537.36', '#/instalar')).includes('Abrir en Chrome'), 'Android dentro de otra app: ofrece abrir en Chrome');
  ok((await ver(ios + ' Mobile/15E148', '#/instalar')).includes('Primero, abrila en el navegador'), 'iPhone dentro de otra app: pide abrir en Safari');
  ok((await ver(ios + ' Version/17.0 Mobile/15E148 Safari/604.1', '#/descarga')).includes('Primero, agregala a inicio'), 'iPhone en Safari: pide instalar antes de descargar');
  // Nada se sale de la pantalla en un celular de 320 px con letra muy grande
  const c = await b.newContext({ ...vp, viewport: { width: 320, height: 568 } }), p = await c.newPage(); await p.goto(U); await p.evaluate(() => localStorage.setItem('ntic:letra', 'enorme')); await p.reload(); await p.waitForSelector('h1'); const anchas = [];
  for (const r of rutas) { await ir(p, r); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) anchas.push(r); } ok(!anchas.length, 'Pantalla de 320 px con letra muy grande: nada se corta ' + anchas);
  await b.close(); await cerrar(s);
}
const R = await Promise.allSettled([sinConexion(), corteYActualizacion(), computadora(), versionVieja(), otrosNavegadores()]);
R.forEach(r => { if (r.status === 'rejected') { mal++; console.log('✗ ' + r.reason.stack); } });
fs.rmSync(T, { recursive: true, force: true }); console.log(mal ? `\n${mal} pruebas fallaron` : '\nTodo bien'); process.exit(mal ? 1 : 0);
