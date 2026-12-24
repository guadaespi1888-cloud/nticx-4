// Arma la carpeta docs/ (lo que se publica) a partir de app/ y contenido/.
// Uso: node herramientas/armar.mjs            → exige versión nueva si algo cambió
//      node herramientas/armar.mjs --borrador → no controla la versión
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const de = (...p) => path.join(raiz, ...p);
const leer = p => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const json = p => { try { return JSON.parse(leer(p)); } catch (e) { fallar(`${p}: ${e.message}`); } };
const errores = [];
function fallar(m) { console.error('\n✗ ' + m + '\n'); process.exit(1); }

const LIMITE = 15 * 1024 * 1024;
const salida = process.env.SALIDA ? path.resolve(process.env.SALIDA) : de('docs');
const contenido = process.env.CONTENIDO ? path.resolve(process.env.CONTENIDO) : de('contenido');
const borrador = process.argv.includes('--borrador');

// ---------- Texto con formato (Markdown simple) ----------
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const imagenes = new Map();

function figura(alt, ruta, carpeta, archivo) {
  const p = path.join(carpeta, ruta);
  if (!fs.existsSync(p)) { errores.push(`${archivo}: no existe la imagen ${ruta}`); return ''; }
  if (ruta.endsWith('.svg'))
    return leer(p).replace(/<\?xml.*?\?>/, '').replace('<svg', `<svg role="img" aria-label="${esc(alt)}"`).trim();
  const peso = fs.statSync(p).size;
  if (peso > 200 * 1024) errores.push(`${archivo}: ${ruta} pesa ${Math.round(peso / 1024)} KB. El máximo por imagen es 200 KB.`);
  const destino = 'img/' + path.basename(carpeta) + '-' + path.basename(ruta).toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
  imagenes.set(destino, p);
  return `<img src="${destino}" alt="${esc(alt)}" loading="lazy">`;
}
function linea(t) {
  return esc(t)
    // Dentro de `código`, el asterisco es una multiplicación y no letra inclinada.
    .replace(/`([^`]+)`/g, (_, c) => `<code>${c.replace(/\*/g, '&#42;')}</code>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, a, u) => /^https?:/.test(u)
      ? `<a href="${u}" target="_blank" rel="noopener noreferrer">${a}</a> <span class="red">necesita internet</span>`
      : `<a href="${u}">${a}</a>`);
}
function formato(texto, carpeta, archivo) {
  const L = texto.split('\n'); let i = 0;
  function bloque(cierre) {
    let h = '';
    while (i < L.length) {
      const l = L[i];
      if (cierre && l.trim() === ':::') { i++; return h; }
      if (!l.trim()) { i++; continue; }
      let m;
      if ((m = l.match(/^:::(\w+)\s*(.*)$/))) {
        i++;
        const [, tipo, arg] = m, dentro = bloque(true);
        if (tipo === 'tocar') h += `<details class="tocar"><summary>${linea(arg)}</summary><div>${dentro}</div></details>`;
        else if (tipo === 'demo') {
          const [a, b] = arg.split('|').map(x => x.trim());
          h += `<div class="demo">${dentro}<button type="button" class="boton" data-demo="${esc(b)}" data-inicio="${esc(a)}" aria-pressed="false">${esc(a)}</button></div>`;
        } else if (tipo === 'nota') h += `<aside class="nota">${arg ? `<strong>${linea(arg)}</strong>` : ''}${dentro}</aside>`;
        else errores.push(`${archivo}: no conozco el bloque :::${tipo}`);
        continue;
      }
      if ((m = l.match(/^(#{1,3}) (.+)$/))) { h += `<h${m[1].length + (m[1].length === 1 ? 1 : 0)}>${linea(m[2])}</h${m[1].length + (m[1].length === 1 ? 1 : 0)}>`; i++; continue; }
      if ((m = l.match(/^!\[([^\]]+)\]\(([^)]+)\)$/))) { h += `<figure>${figura(m[1], m[2], carpeta, archivo)}</figure>`; i++; continue; }
      if (/^!\[\]/.test(l)) { errores.push(`${archivo}: hay una imagen sin descripción`); i++; continue; }
      if (/^\|/.test(l)) {
        const f = [];
        while (i < L.length && /^\|/.test(L[i])) f.push(L[i++].trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
        const [cab, , ...cuerpo] = f;
        // Las posiciones binarias y las planillas de cálculo no se apilan en el celular: se ven como planilla.
        const bin = cab.filter(c => /^\d+$|^[A-F] · |\([A-F]\)$|^Semana \d$/.test(c)).length > 3;
        h += `<div class="tabla${bin ? ' bin' : ''}" tabindex="0" role="region" aria-label="Tabla"><table><thead><tr>${cab.map(c => `<th scope="col">${linea(c)}</th>`).join('')}</tr></thead><tbody>${cuerpo.map(r => `<tr>${r.map((c, k) => k ? `<td data-t="${esc(cab[k] || '')}">${linea(c)}</td>` : c ? `<th scope="row">${linea(c)}</th>` : `<td data-t="${esc(cab[k])}"></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        continue;
      }
      if (/^(- |\d+\. )/.test(l)) {
        const num = /^\d/.test(l), re = num ? /^\d+\. / : /^- /; let li = '';
        const desde = num ? parseInt(l, 10) : 1;
        while (i < L.length && re.test(L[i])) {
          let t = L[i++].replace(re, '');
          while (i < L.length && /^ {2,}\S/.test(L[i])) t += ' ' + L[i++].trim();
          li += /^\[ \] /.test(t) ? `<li class="paso">${linea(t.slice(4))}</li>` : `<li>${linea(t)}</li>`;
        }
        h += num ? `<ol${desde > 1 ? ` start="${desde}"` : ''}>${li}</ol>` : `<ul>${li}</ul>`;
        continue;
      }
      const p = [];
      while (i < L.length && L[i].trim() && !/^(#|\||- |\d+\. |:::|!\[)/.test(L[i])) p.push(L[i++].trim());
      if (!p.length) { errores.push(`${archivo}: no entiendo esta línea: ${l}`); i++; continue; }
      h += `<p>${linea(p.join(' '))}</p>`;
    }
    if (cierre) errores.push(`${archivo}: falta cerrar un bloque con :::`);
    return h;
  }
  return bloque(false);
}
function conDatos(p) {
  const t = leer(p), m = t.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) fallar(`${p}: faltan los datos entre --- al comienzo`);
  const d = {};
  for (const l of m[1].split('\n')) { const k = l.indexOf(':'); if (k > 0) d[l.slice(0, k).trim()] = l.slice(k + 1).trim(); }
  return { d, texto: m[2] };
}
const plano = h => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<button[\s\S]*?<\/button>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#42;/g, '*').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// ---------- Lectura del contenido ----------
const curso = json(path.join(contenido, 'curso.json'));
const novedades = json(path.join(contenido, 'novedades.json'));
const agenda = conDatos(path.join(contenido, 'agenda.md'));
const acerca = conDatos(path.join(contenido, 'acerca.md'));
const avisos = json(path.join(contenido, 'avisos.json'));
const faltan = [];
const archivos = new Map(); // ruta publicada → Buffer
const poner = (u, x) => archivos.set(u, Buffer.isBuffer(x) ? x : Buffer.from(x));
const buscador = [];

const unidades = [];
for (let n = 1; n <= 8; n++) {
  const c = path.join(contenido, `unidad-${n}`), u = json(path.join(c, 'unidad.json'));
  const ver = f => fs.existsSync(path.join(c, f));
  const exp = ver('explicacion.md') ? formato(leer(path.join(c, 'explicacion.md')), c, `unidad-${n}/explicacion.md`) : null;
  let pres = null;
  if (ver('presentacion.md'))
    pres = leer(path.join(c, 'presentacion.md')).split(/\n---\n/).map((s, k) => formato(s, c, `unidad-${n}/presentacion.md, diapositiva ${k + 1}`));
  const fichas = u.fichas.map(f => {
    const nom = `ficha-${String(f.numero).padStart(2, '0')}.md`;
    const html = ver(nom) ? formato(leer(path.join(c, nom)), c, `unidad-${n}/${nom}`) : null;
    if (!html) faltan.push(`Ficha ${f.numero}: ${f.titulo}`);
    else buscador.push({ r: `#/ficha/${f.numero}`, t: `Ficha ${f.numero}: ${f.titulo}`, u: n, x: plano(html) });
    if (!['practica', 'investigacion', 'evaluacion'].includes(f.tipo)) errores.push(`Ficha ${f.numero}: el tipo tiene que ser practica, investigacion o evaluacion`);
    return { ...f, html };
  });
  if (!exp) faltan.push(`Unidad ${n}: explicación`);
  else exp.split(/(?=<h2>)/).forEach((s, k) => {
    const h = s.match(/^<h2>(.*?)<\/h2>/);
    if (h) buscador.push({ r: `#/unidad/${n}/explicacion/${k}`, t: plano(h[1]), u: n, x: plano(s.slice(h[0].length)) });
  });
  if (!pres) faltan.push(`Unidad ${n}: presentación`);
  else pres.forEach((s, k) => {
    const h = s.match(/^<h2>(.*?)<\/h2>/);
    if (h) buscador.push({ r: `#/presentacion/${n}/${k + 1}`, t: plano(h[1]), u: n, x: plano(s.slice(h[0].length)) });
  });
  poner(`datos/unidad-${n}.json`, JSON.stringify({ numero: n, titulo: u.titulo, explicacion: exp, presentacion: pres, fichas }));
  unidades.push({ numero: n, titulo: u.titulo, cuatrimestre: u.cuatrimestre, resumen: u.resumen, ayuda: !!u.ayuda,
    explicacion: !!exp, temas: exp ? [...exp.matchAll(/<h2>(.*?)<\/h2>/g)].map(m => plano(m[1])) : [],
    minutos: exp ? Math.max(1, Math.round(plano(exp).split(' ').length / 180)) : 0,
    presentacion: pres ? pres.length : 0, detalle: u.presentacion || '', videos: u.videos || [],
    fichas: fichas.map(({ html, ...f }) => ({ ...f, lista: !!html })) });
}
const glosario = leer(path.join(contenido, 'glosario.md')).split('\n').filter(l => /^- \*\*/.test(l)).map(l => {
  const m = l.match(/^- \*\*(.+?)\*\*: (.+)$/); if (!m) fallar('glosario.md: no entiendo ' + l);
  return { t: m[1], d: m[2][0].toUpperCase() + m[2].slice(1) };
}).sort((a, b) => a.t.localeCompare(b.t, 'es'));

if (errores.length) fallar('Hay cosas para corregir:\n  - ' + errores.join('\n  - '));

poner('datos/curso.json', JSON.stringify({ ...curso, unidades, agenda: formato(agenda.texto, contenido, 'agenda.md'), acerca: formato(acerca.texto, contenido, 'acerca.md'), avisos, cambios: novedades[0], version: novedades[0].version }));
poner('datos/buscador.json', JSON.stringify({ glosario, textos: buscador }));
(function copiar(c, pre) {
  for (const f of fs.readdirSync(c, { withFileTypes: true })) {
    if (f.isDirectory()) copiar(path.join(c, f.name), pre + f.name + '/');
    else if (pre + f.name !== 'sw.js') poner(pre + f.name, fs.readFileSync(path.join(c, f.name)));
  }
})(de('app'), '');
for (const [u, p] of imagenes) poner(u, fs.readFileSync(p));

// ---------- Lista de descarga con la huella de cada archivo ----------
const lista = [...archivos].map(([u, b]) => ({
  u, b: b.length, h: crypto.createHash('sha256').update(b).digest('hex'),
  ...(/^(datos\/(unidad|buscador)|img\/|iconos\/icono-512)/.test(u) ? {} : { n: 1 })
})).sort((a, b) => a.u < b.u ? -1 : 1);
const total = lista.reduce((s, a) => s + a.b, 0);
if (total > LIMITE) fallar(`La descarga pesa ${(total / 1048576).toFixed(1)} MB y el máximo es 15 MB.`);
const huella = crypto.createHash('sha256').update(lista.map(a => a.u + a.h).join()).digest('hex').slice(0, 12);

if (!borrador) {
  let previo = null;
  try { previo = JSON.parse(execSync('git show HEAD:docs/descarga.json', { cwd: raiz, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1e8 }).toString()); } catch {}
  if (previo && previo.huella !== huella && previo.version === novedades[0].version)
    fallar(`Hay cambios, pero la versión sigue siendo ${previo.version}.\n  Agregá una versión nueva arriba de todo en contenido/novedades.json, con lo que cambió.`);
}

fs.rmSync(salida, { recursive: true, force: true });
for (const [u, b] of archivos) { const p = path.join(salida, u); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, b); }
fs.copyFileSync(de('app', 'sw.js'), path.join(salida, 'sw.js'));
fs.writeFileSync(path.join(salida, '.nojekyll'), '');
fs.writeFileSync(path.join(salida, 'descarga.json'), JSON.stringify({ version: novedades[0].version, huella, novedades, archivos: lista }));

console.log(`✓ Versión ${novedades[0].version} armada: ${lista.length} archivos, ${(total / 1024).toFixed(0)} KB (máximo 15 MB).`);
console.log(`\nFalta contenido (sale como "Próximamente"): ${faltan.length}`);
if (process.argv.includes('--faltan')) faltan.forEach(f => console.log('  - ' + f));
else console.log('  Para ver la lista: node herramientas/armar.mjs --borrador --faltan');
