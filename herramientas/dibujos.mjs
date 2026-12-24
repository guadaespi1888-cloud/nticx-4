// Dibuja las ilustraciones 3D de las unidades (app/ilustraciones/). Uso: node herramientas/dibujos.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const destino = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../app/ilustraciones');
const r = n => Math.round(n * 10) / 10;
const P = (x, y, z = 0) => [160 + (x - y) * .866, 96 + (x + y) * .5 - z];
const pts = a => a.map(p => p.map(r).join(' ')).join('L');
const poli = (a, f, x = '') => `<path d="M${pts(a)}z" fill="${f}" ${x}/>`;
const linea = (a, c, g = 2, x = '') => `<path d="M${pts(a)}" fill="none" stroke="${c}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
// Caja: [arriba, izquierda, derecha]
const caja = (x, y, z, w, d, h, [a, i, e], op = '') => `<g ${op}>` +
  poli([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], i) +
  poli([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], e) +
  poli([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], a) + '</g>';
const bola = (x, y, z, R, c) => { const [a, b] = P(x, y, z); return `<circle cx="${r(a)}" cy="${r(b)}" r="${R}" fill="url(#${c})"/>`; };
const sombra = (x, y, R) => { const [a, b] = P(x, y, 0); return `<ellipse cx="${r(a)}" cy="${r(b)}" rx="${R}" ry="${R / 2}" fill="#050a24" opacity=".45"/>`; };
const C = { cel: ['#7fe0ff', '#1f8fd6', '#1568ad'], vio: ['#c3a5ff', '#7a4be0', '#5a2fbd'], azu: ['#7fa2ff', '#345fe0', '#2443ab'], osc: ['#2c3a86', '#1b2563', '#141c4f'], cla: ['#f3f6ff', '#b9c6f2', '#94a4dd'], ros: ['#ffb0d2', '#e0508f', '#b53572'], tur: ['#86f5e6', '#1fb3a4', '#148578'], amb: ['#ffe0a0', '#eda53a', '#c07f1f'] };
const base = caja(-70, -70, -12, 140, 140, 12, ['#25327a', '#171f58', '#111846']) + linea([P(-60, -60), P(60, -60), P(60, 60), P(-60, 60), P(-60, -60)], '#4ccbff', 1.2, 'opacity=".45"');
const bola3 = ['cel:#d8f6ff:#38b6f2:#1568ad', 'vio:#efe4ff:#9a6bf5:#5a2fbd', 'ros:#ffe3ef:#f06aa6:#b53572', 'cla:#fff:#c9d5fb:#94a4dd'].map(s => { const [i, a, b, c] = s.split(':'); return `<radialGradient id="${i}" cx=".35" cy=".3" r=".75"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`; }).join('');
// Figura parada con espesor: puntos (u, v) en el plano x–z
const parada = (f, x, y, z, esp, [a, i, e]) => { let h = ''; const A = f.map(([u, v]) => P(x + u, y, z + v)), B = f.map(([u, v]) => P(x + u, y + esp, z + v)); f.forEach((_, k) => { const m = (k + 1) % f.length; h += poli([A[k], A[m], B[m], B[k]], f[m][0] > f[k][0] ? a : e); }); return h + poli(B, i); };
const redondo = (w, h, q) => { const o = []; [[w - q, q, -90], [w - q, h - q, 0], [q, h - q, 90], [q, q, 180]].forEach(([cx, cy, g]) => { for (let k = 0; k <= 4; k++) { const t = (g + k * 22.5) * Math.PI / 180; o.push([cx + q * Math.cos(t), cy + q * Math.sin(t)]); } }); return o; };

const D = {
  1: () => { // Hardware, software e infoware, unidos por la X
    const cap = (z, c, o) => caja(-46, -46, z, 92, 92, 7, C[c], o); let h = base + cap(4, 'azu');
    const col = z => [[-46, 46], [46, 46], [46, -46]].map(([x, y]) => linea([P(x, y, z), P(x, y, z + 24)], '#9fdcff', 1.5, 'stroke-dasharray="1 5"')).join('');
    h += col(11) + cap(35, 'vio', 'opacity=".95"') + col(42) + cap(66, 'cel');
    return h + linea([P(-28, 0, 73), P(28, 0, 73)], '#fff', 9) + linea([P(0, -28, 73), P(0, 28, 73)], '#fff', 9);
  },
  2: () => { // Placa madre
    let h = base; const t = a => linea(a.map(([x, y]) => P(x, y)), '#5fd0ff', 1.8, 'opacity=".8"');
    h += t([[-8, -30], [36, -30]]) + t([[-8, -18], [24, -18], [24, -8]]) + t([[-34, 6], [-34, 34], [-10, 34]]) + t([[-20, 6], [-20, 22], [4, 22]]) + t([[-6, 0], [14, 20]]) + t([[-50, -20], [-62, -20]]) + t([[-50, -6], [-62, -6]]);
    for (const x of [30, 42, 54]) h += caja(x, -56, 0, 6, 62, 24, C.vio);
    h += caja(-52, -46, 0, 48, 48, 7, C.osc) + caja(-46, -40, 7, 36, 36, 8, C.cel) + caja(-38, -32, 15, 20, 20, 3, C.cla);
    return h + caja(0, 22, 0, 54, 30, 12, C.azu) + caja(-52, 40, 0, 34, 14, 14, C.tur);
  },
  3: () => { // Bits: altos (1) y bajos (0)
    let h = base; const B = [[0, 1, 0, 0], [1, 1, 0, 1], [0, 1, 1, 0], [1, 0, 0, 1]];
    B.forEach((f, j) => f.forEach((b, i) => { h += caja(-54 + i * 29, -54 + j * 29, 0, 21, 21, b ? 34 + ((i + j) % 3) * 9 : 7, b ? C[['vio', 'cel', 'azu'][(i + j) % 3]] : C.osc); })); return h;
  },
  4: () => { // Red en estrella
    const N = [[-48, -48], [48, -48], [-48, 48], [48, 48]]; let h = base;
    N.forEach(([x, y]) => { h += linea([P(0, 0), P(x, y)], '#58e6da', 3) + sombra(x, y, 20); });
    h += caja(-60, -60, 0, 24, 24, 16, C.azu) + caja(36, -60, 0, 24, 24, 16, C.vio) + caja(-60, 36, 0, 24, 24, 16, C.vio);
    h += caja(-20, -20, 0, 40, 40, 16, C.tur) + linea([P(-12, -12, 16), P(-12, -12, 50)], '#d9fffa', 4) + linea([P(12, -12, 16), P(12, -12, 50)], '#d9fffa', 4) + caja(36, 36, 0, 24, 24, 16, C.azu);
    const [a, b] = P(0, -12, 62); return h + [12, 22, 32].map((q, k) => `<path d="M${r(a - q)} ${r(b - q * .4)}A${q * 1.1} ${q * 1.1} 0 0 1 ${r(a + q)} ${r(b - q * .4)}" fill="none" stroke="#7fe0ff" stroke-width="3.5" stroke-linecap="round" opacity="${1 - k * .25}"/>`).join('');
  },
  5: () => { // Candado
    let h = base + sombra(0, 10, 58); const arco = y => { const o = [[-22, 44]]; for (let k = 0; k <= 12; k++) { const t = Math.PI - k * Math.PI / 12; o.push([22 * Math.cos(t), 62 + 24 * Math.sin(t)]); } o.push([22, 44]); return o.map(([u, v]) => P(u, y, v)); };
    h += linea(arco(-3), '#7d8fd0', 12) + linea(arco(0), '#e6ecff', 9) + caja(-38, -18, 0, 76, 36, 52, C.ros);
    const c = P(0, 18, 30), d = P(0, 18, 14); return h + `<circle cx="${r(c[0])}" cy="${r(c[1])}" r="8" fill="#3a0d2a"/>` + linea([c, d], '#3a0d2a', 6);
  },
  6: () => { // Conversación
    let h = base + sombra(-10, -20, 50) + sombra(20, 34, 40); const g = (w, a) => { const f = redondo(w, a, 12); return f; };
    const ren = (x, y, z, w) => linea([P(x, y, z), P(x + w, y, z)], '#fff', 5, 'opacity=".9"');
    h += parada(g(92, 50), -56, -32, 34, 10, C.vio) + poli([P(-40, -22, 40), P(-20, -22, 40), P(-42, -22, 18)], C.vio[1]) + ren(-42, -22, 68, 60) + ren(-42, -22, 54, 38);
    return h + parada(g(74, 42), -14, 24, 12, 10, C.cel) + poli([P(32, 34, 18), P(50, 34, 18), P(54, 34, -2)], C.cel[1]) + [6, 22, 38].map(u => { const p = P(-14 + 15 + u, 34, 33); return `<circle cx="${r(p[0])}" cy="${r(p[1])}" r="4.5" fill="#fff"/>`; }).join('');
  },
  7: () => { // Red neuronal
    const K = [[-46, [-36, 0, 36], 'cel'], [-4, [-48, -16, 16, 48], 'vio'], [40, [-20, 20], 'ros']]; let h = base;
    const p = (x, y) => P(x, y * .9, 34 + (x + 46) * .25);
    for (let k = 0; k < 2; k++) for (const a of K[k][1]) for (const b of K[k + 1][1]) h += linea([p(K[k][0], a), p(K[k + 1][0], b)], '#8fa8ff', 1.4, 'opacity=".6"');
    for (const [x, Y] of K) for (const y of Y) h += sombra(x, y * .9, 11);
    for (const [x, Y, c] of K) for (const y of Y) h += bola(x, y * .9, 34 + (x + 46) * .25, 12, c); return h;
  },
  8: () => { // Planilla y gráfico
    let h = base; for (let k = -2; k <= 2; k++) h += linea([P(-60, k * 24), P(60, k * 24)], '#4b62c4', 1, 'opacity=".7"') + linea([P(k * 24, -60), P(k * 24, 60)], '#4b62c4', 1, 'opacity=".7"');
    const V = [[-54, 26, 'azu'], [-26, 44, 'vio'], [2, 36, 'cel'], [30, 70, 'amb']]; for (const [x, a, c] of V) h += caja(x, -44, 0, 20, 20, a, C[c]);
    for (const [x, a, c] of V) h += caja(x, 14, 0, 20, 20, 74 - a * .8, C[c === 'amb' ? 'tur' : c]); return h;
  }
};
fs.mkdirSync(destino, { recursive: true });
for (const [n, f] of Object.entries(D)) fs.writeFileSync(path.join(destino, `unidad-${n}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="24 -36 272 232"><defs>${bola3}</defs>${f()}</svg>\n`);
console.log('✓ 8 ilustraciones');
