/* NTICx 4.º año. Sin librerías: anda en celulares viejos. No junta ni envía datos. */
(function () {
'use strict';

// ---------- Ayudas ----------
var $ = function (s, d) { return (d || document).querySelector(s); };
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var guardar = function (k, v) { try { localStorage.setItem('ntic:' + k, v); } catch (e) {} };
var traer = function (k) { try { return localStorage.getItem('ntic:' + k); } catch (e) { return null; } };
var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
var fechaDe = function (t) { var p = t.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); };
var largo = function (d) { return d.getDate() + ' de ' + MESES[d.getMonth()]; };
var peso = function (b) { return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB'; };
var sinTilde = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
var ICONOS = {
  inicio: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', buscar: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20 20',
  agenda: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', bajar: 'M12 4v11m-5-5 5 5 5-5M4 20h16', volver: 'M14 5l-7 7 7 7',
  ajustes: 'M5 7h14M5 12h14M5 17h14M9 5v4M15 10v4M8 15v4', tel: 'M6 4h4l1 5-2 1.5a12 12 0 0 0 4.5 4.5L15 13l5 1v4a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z',
  ok: 'M5 12.5 10 17.5 19 7.5', der: 'M9 5l7 7-7 7',
  fichas: 'M8 3h11v14H8zM5 7v14h11M11 7h5M11 11h5', lecturas: 'M12 6c-2-1.7-5-2-8-1.5V18c3-.5 6-.2 8 1.5 2-1.7 5-2 8-1.5V4.5C17 4 14 4.3 12 6zM12 6v13.5',
  presentar: 'M3 4h18M5 4v11h14V4M12 15v3M8 21l4-3 4 3', actividades: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3M13 20h7', acerca: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 7.5h.1',
  menu: 'M4 7h16M4 12h16M4 17h16', cerrar: 'M6 6l12 12M18 6 6 18', luna: 'M19 14.5A8 8 0 0 1 9.5 5a8 8 0 1 0 9.5 9.5z', sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
  pantalla: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', reloj: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', ayuda: 'M12 20C6 16 3.5 12.5 3.5 9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2c0 3.5-2.5 7-8.5 11z'
};
var ico = function (n) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONOS[n] + '"/></svg>'; };
// Cada unidad lleva su número en binario, como las tarjetas de clase.
var bits = function (n) {
  var h = '';
  [8, 4, 2, 1].forEach(function (v) { h += '<i class="' + (n & v ? 'uno' : '') + '"></i>'; });
  return '<span class="bits" aria-hidden="true">' + h + '</span>';
};

var principal = $('#principal'), barra = $('#barra'), menu = $('#menu'), pie = $('#pie'), aviso = $('#aviso'), raizHtml = document.documentElement;
var celu = function () { return window.innerWidth < 1000; };
var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var curso, cacheDatos = {};
var UA = navigator.userAgent;
var esIOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
var esAndroid = /Android/.test(UA);
var instalada = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
var dentroDeOtra = /; wv\)|FBAN|FBAV|Instagram|GSA\/|Classroom/.test(UA) || (esIOS && !instalada && !/Safari\//.test(UA));

function datos(ruta) {
  if (cacheDatos[ruta]) return Promise.resolve(cacheDatos[ruta]);
  document.body.classList.add('cargando');
  return fetch('datos/' + ruta + '.json').then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (j) { document.body.classList.remove('cargando'); cacheDatos[ruta] = j; return j; }, function (e) { document.body.classList.remove('cargando'); throw e; });
}

// ---------- Descarga sin conexión ----------
var RAIZ = new URL('./', location.href.split('#')[0]).href;
var hayCache = 'caches' in window && 'serviceWorker' in navigator;
var Descarga = {
  estado: { activo: null, nueva: null, faltante: 0, incompleta: false },
  bajando: false, hecho: 0, total: 0, error: '',
  leer: function (n) {
    if (!hayCache) return Promise.resolve(null);
    return caches.open('ntic-estado').then(function (c) { return c.match(RAIZ + '__' + n); }).then(function (r) { return r ? r.json() : null; });
  },
  escribir: function (n, j) { return caches.open('ntic-estado').then(function (c) { return c.put(RAIZ + '__' + n, new Response(JSON.stringify(j))); }); },
  clave: function (a) { return RAIZ + a.u + '?v=' + a.h; },
  publicada: function () {
    return fetch(RAIZ + 'descarga.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('red'); return r.json(); });
  },
  // Qué archivos de una versión todavía no están en el celular.
  faltan: async function (m) {
    var c = await caches.open('ntic-archivos'), claves = await c.keys(), hay = {};
    claves.forEach(function (k) { hay[k.url] = 1; });
    return m.archivos.filter(function (a) { return !hay[Descarga.clave(a)]; });
  },
  revisar: async function () {
    if (!hayCache) return;
    var e = Descarga.estado;
    e.activo = await Descarga.leer('activo');
    e.incompleta = !!e.activo && (await Descarga.faltan(e.activo)).length > 0;
    try {
      var m = await Descarga.publicada();
      e.nueva = !e.activo || e.incompleta || m.huella !== e.activo.huella ? m : null;
      e.faltante = e.nueva ? (await Descarga.faltan(m)).reduce(function (s, a) { return s + a.b; }, 0) : 0;
      e.conexion = true;
    } catch (x) { e.conexion = false; }
  },
  huella: async function (buf) {
    var h = new Uint8Array(await crypto.subtle.digest('SHA-256', buf)), t = '';
    for (var i = 0; i < h.length; i++) t += ('0' + h[i].toString(16)).slice(-2);
    return t;
  },
  empezar: async function (alAvanzar) {
    if (Descarga.bajando) return;
    Descarga.bajando = true; Descarga.error = '';
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      for (var intento = 0; ; intento++) {
        var m = await Descarga.publicada();
        try { await Descarga.traerTodo(m, alAvanzar); }
        catch (x) { if (x.message === 'cambio' && intento < 2) continue; throw x; }
        // Recién ahora, con todo completo y revisado, se activa la versión nueva.
        m.bajada = new Date().toISOString();
        await Descarga.escribir('activo', m);
        await Descarga.limpiar(m);
        break;
      }
    } catch (x) {
      Descarga.error = x && x.name === 'QuotaExceededError' ? 'lugar' : 'red';
    }
    Descarga.bajando = false;
    await Descarga.revisar();
  },
  traerTodo: async function (m, alAvanzar) {
    var c = await caches.open('ntic-archivos'), pend = await Descarga.faltan(m);
    Descarga.total = m.archivos.reduce(function (s, a) { return s + a.b; }, 0);
    Descarga.hecho = Descarga.total - pend.reduce(function (s, a) { return s + a.b; }, 0);
    alAvanzar();
    for (var i = 0; i < pend.length; i++) {
      var a = pend[i], r = await fetch(Descarga.clave(a), { cache: 'no-store' });
      if (!r.ok) throw new Error('red');
      var buf = await r.arrayBuffer();
      if (await Descarga.huella(buf) !== a.h) throw new Error('cambio');
      await c.put(Descarga.clave(a), new Response(buf, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } }));
      Descarga.hecho += a.b;
      alAvanzar();
    }
    if ((await Descarga.faltan(m)).length) throw new Error('red');
  },
  limpiar: async function (m) {
    var c = await caches.open('ntic-archivos'), sirve = {}, base = await Descarga.leer('base');
    m.archivos.concat(base ? base.archivos.filter(function (a) { return a.n; }) : []).forEach(function (a) { sirve[Descarga.clave(a)] = 1; });
    var claves = await c.keys();
    for (var i = 0; i < claves.length; i++) if (!sirve[claves[i].url]) await c.delete(claves[i]);
  }
};

// ---------- Semana actual ----------
function semanas() {
  var todas = [];
  curso.cuatrimestres.forEach(function (c) {
    var d = fechaDe(c.lunesSemana1), saltear = c.lunesSinClase || [];
    c.semanas.forEach(function (s, i) {
      var iso = function () { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
      while (saltear.indexOf(iso()) >= 0) d.setDate(d.getDate() + 7);
      todas.push(Object.assign({ numero: i + 1, cuatrimestre: c.numero, lunes: new Date(d) }, s));
      d.setDate(d.getDate() + 7);
    });
  });
  return todas;
}
function estaSemana() {
  var hoy = new Date(), S = semanas(), i;
  for (i = 0; i < S.length; i++) {
    var fin = new Date(S[i].lunes); fin.setDate(fin.getDate() + 7);
    if (hoy < S[i].lunes) return { s: S[i], cuando: 'proxima' };
    if (hoy < fin) return { s: S[i], cuando: 'ahora' };
  }
  return { s: null, cuando: 'fin' };
}

// ---------- Pantallas ----------
var LOGO = '<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><path d="M10 10 30 30M30 10 10 30"/><circle cx="10" cy="10" r="4.5"/><circle cx="30" cy="10" r="4.5"/><circle cx="10" cy="30" r="4.5"/><circle cx="30" cy="30" r="4.5"/><circle class="centro" cx="20" cy="20" r="5.5"/></svg>';
var TIPOS = { practica: 'Práctica', investigacion: 'Investigación', evaluacion: 'Evaluación' };
var ordinal = function (c) { return c === 1 ? '1.er' : c + '.º'; };
var dos = function (n) { return ('0' + n).slice(-2); };
var dibujo = function (n) { return '<img class="dibujo" src="ilustraciones/unidad-' + n + '.svg" alt="" width="272" height="232">'; };
var chip = function (t, c) { return '<span class="chip ' + (c || '') + '">' + t + '</span>'; };
var chipTipo = function (f) { return chip(TIPOS[f.tipo], 't-' + f.tipo) + (f.evaluable && f.tipo !== 'evaluacion' ? chip('Se evalúa', 'ev') : ''); };
var cab = function (t, b, i) { return '<header class="cab"><div><h1>' + t + '</h1><p>' + b + '</p></div><span class="emblema" aria-hidden="true">' + ico(i) + '</span></header>'; };
var fila = function (href, a, b, extra) {
  return '<li><a class="fila" href="' + href + '"><span><strong>' + a + '</strong>' + (b ? '<small>' + b + '</small>' : '') + '</span>' + (extra || '') + ico('der') + '</a></li>';
};
var filaPronto = function (a, b) { return '<li><div class="fila pronto"><span><strong>' + a + '</strong>' + (b ? '<small>' + b + '</small>' : '') + '</span>' + chip('Próximamente') + '</div></li>'; };
var botonAyuda = '<a class="boton ayuda" href="#/ayuda">' + ico('tel') + 'Necesito ayuda</a>';
var todasLasFichas = function () { var L = []; curso.unidades.forEach(function (u) { u.fichas.forEach(function (f) { L.push(Object.assign({ unidad: u }, f)); }); }); return L; };

function poner(o) {
  if (Escena.parar) Escena.parar();
  document.title = (o.titulo ? o.titulo + ' · ' : '') + 'NTICx 4.º';
  document.body.className = (o.clase || '') + (o.unidad ? ' u' + o.unidad : '');
  // En computadora, las presentaciones abren siempre claras: se ven mejor en el proyector.
  var claro = (o.clase === 'p-diapos' && !celu()) || temaElegido() === 'claro';
  raizHtml.setAttribute('data-tema', claro ? 'claro' : 'oscuro');
  barra.innerHTML = (o.volver !== undefined
    ? '<a class="volver tecla" href="' + o.volver + '" aria-label="Volver">' + ico('volver') + '</a><span class="lugar">' + esc(o.lugar || '') + '</span>' + (o.unidad ? bits(o.unidad) : '')
    : '<a class="marca" href="#/">' + LOGO + '<span>NTICx</span></a><span class="lugar"></span>') +
    '<a class="buscador" href="#/buscar">' + ico('buscar') + '<span>Buscar en el campus</span><kbd>/</kbd></a>' +
    '<span class="letras"><button type="button" class="tecla" data-letra-mas="-1" aria-label="Achicar la letra">A<small>−</small></button><button type="button" class="tecla" data-letra-mas="1" aria-label="Agrandar la letra">A<small>+</small></button></span>' +
    '<button type="button" class="tecla" data-cambiar-tema aria-label="' + (claro ? 'Usar colores oscuros' : 'Usar colores claros') + '">' + ico(claro ? 'luna' : 'sol') + '</button>';
  principal.innerHTML = o.html;
  principal.classList.remove('entra'); void principal.offsetWidth; principal.classList.add('entra');
  [menu, pie].forEach(function (m) { [].forEach.call(m.querySelectorAll('a'), function (a) {
    if (a.getAttribute('href') === (o.menu || '')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }); });
}
function abrirMenu(si) {
  document.body.classList.toggle('con-menu', si);
  $('[data-menu]', pie).setAttribute('aria-expanded', si);
  if (si) $('.tope .tecla').focus(); else if (celu() && menu.contains(document.activeElement)) $('[data-menu]', pie).focus();
}
function temaElegido() { return traer('tema') === 'oscuro' ? 'oscuro' : 'claro'; }
function cambiarTema() {
  var t = raizHtml.getAttribute('data-tema') === 'claro' ? 'oscuro' : 'claro', b = $('[data-cambiar-tema]', barra);
  raizHtml.setAttribute('data-tema', t); if (celu() || !$('.diapos')) guardar('tema', t);
  b.innerHTML = ico(t === 'claro' ? 'luna' : 'sol'); b.setAttribute('aria-label', t === 'claro' ? 'Usar colores oscuros' : 'Usar colores claros');
  var r = $('input[name=tema][value=' + t + ']'); if (r) r.checked = true;
}
var LETRAS = ['chica', 'normal', 'grande', 'enorme'];
function cambiarLetra(d) {
  var i = LETRAS.indexOf(raizHtml.getAttribute('data-letra') || 'normal'), t = LETRAS[Math.max(0, Math.min(3, i + d))];
  raizHtml.setAttribute('data-letra', t); guardar('letra', t);
  var r = $('input[name=letra][value=' + t + ']'); if (r) r.checked = true;
}
// Filtros de tarjetas: muestran u ocultan sin recargar.
function filtrar(b) {
  var v = b.getAttribute('data-filtro');
  [].forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === b); });
  [].forEach.call(principal.querySelectorAll('[data-es]'), function (x) { x.hidden = v !== '' && x.getAttribute('data-es').split(' ').indexOf(v) < 0; });
  [].forEach.call(principal.querySelectorAll('.grupo'), function (g) { g.hidden = !g.querySelector('[data-es]:not([hidden])'); });
}
var filtros = function (L) { return '<div class="filtros" role="group" aria-label="Filtrar">' + L.map(function (x, i) { return '<button type="button" data-filtro="' + x[0] + '" aria-pressed="' + (i === 0) + '">' + x[1] + '</button>'; }).join('') + '</div>'; };

// ---------- La X de NTICx, en 3D ----------
var Escena = {
  parar: null,
  empezar: function (cv) {
    var x = cv.getContext && cv.getContext('2d'); if (!x) return;
    var poca = navigator.deviceMemory && navigator.deviceMemory <= 2, chico = celu(), P = [], E = [], i, j, N = poca ? 80 : chico ? 130 : 230, sem = 7;
    var azar = function () { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
    for (i = 0; i < N; i++) { // puntos repartidos dentro de dos barras cruzadas
      var t = (Math.floor(i / 2) + azar()) / (N / 2) * 2 - 1, g = (azar() - .5) * .42, z = (azar() - .5) * .5, s = i % 2 ? 1 : -1;
      P.push([t * .8 + g * .7, (t * .95 - g * .6) * s, z, (azar() * 1.6 + 1)]);
    }
    for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) {
      var d = Math.pow(P[i][0] - P[j][0], 2) + Math.pow(P[i][1] - P[j][1], 2) + Math.pow(P[i][2] - P[j][2], 2);
      if (d < (poca ? .1 : chico ? .062 : .046)) E.push([i, j, azar()]);
    }
    var W, H, k, mx = 0, my = 0, ax = 0, ay = 0, vivo = true, antes = 0, Q = [];
    var medir = function () { var r = Math.min(window.devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); k = Math.min(W, H) * .43; };
    var pintar = function (ms) {
      var claro = raizHtml.getAttribute('data-tema') === 'claro', T = ms / 1000; ax += (mx - ax) * .06; ay += (my - ay) * .06;
      var a = Math.sin(T * .35) * .75 + ax * .5, b = -.18 + Math.sin(T * .23) * .12 + ay * .3, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      x.clearRect(0, 0, W, H);
      for (i = 0; i < N; i++) { var p = P[i], X = p[0] * ca + p[2] * sa, Z = p[2] * ca - p[0] * sa, Y = p[1] * cb - Z * sb; Z = Z * cb + p[1] * sb; var f = 2.6 / (2.6 - Z); Q[i] = [W / 2 + X * k * f, H / 2 + Y * k * f, f, Z]; }
      x.lineWidth = chico ? 1 : 1.3;
      for (i = 0; i < E.length; i++) { var e = E[i], A = Q[e[0]], B = Q[e[1]], op = Math.max(.08, .34 + (A[3] + B[3]) * .3);
        x.strokeStyle = (claro ? 'rgba(74,66,214,' : 'rgba(118,150,255,') + op + ')'; x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.stroke();
        if (i % 9 === 0) { var q = (T * .45 + e[2]) % 1; x.fillStyle = claro ? '#b0239a' : '#fff'; x.beginPath(); x.arc(A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q, 1.7, 0, 7); x.fill(); } }
      for (i = 0; i < N; i++) { var c = Q[i], m = P[i][0] / 1.7 + .5; x.globalAlpha = Math.max(.35, Math.min(1, .75 + c[3] * .6));
        x.fillStyle = claro ? 'hsl(' + (205 + m * 65) + ',85%,46%)' : 'hsl(' + (192 + m * 78) + ',95%,70%)'; x.beginPath(); x.arc(c[0], c[1], P[i][3] * c[2] * (chico ? 1.25 : 1.9), 0, 7); x.fill(); }
      x.globalAlpha = 1;
    };
    var paso = function (ms) { if (!vivo) return; requestAnimationFrame(paso); if (document.hidden || ms - antes < 32 || window.pageYOffset > H + 200) return; antes = ms; pintar(ms); };
    var alMedir = function () { medir(); pintar(antes || 900); }, alMover = function (e) { mx = e.clientX / window.innerWidth - .5; my = e.clientY / window.innerHeight - .5; };
    alMedir(); window.addEventListener('resize', alMedir); if (!chico) window.addEventListener('mousemove', alMover, { passive: true });
    if (!quieto && !poca) requestAnimationFrame(paso);
    Escena.parar = function () { vivo = false; window.removeEventListener('resize', alMedir); window.removeEventListener('mousemove', alMover); Escena.parar = null; };
  }
};

function inicio() {
  var e = estaSemana(), s = e.s, F = todasLasFichas(), listas = F.filter(function (f) { return f.lista; }), h = '';
  var cuenta = function (k) { return curso.unidades.filter(function (u) { return u[k]; }).length; };
  h += '<section class="heroe"><div class="saludo"><h1>NTIC<b>x</b></h1><p class="sub">Nuevas Tecnologías de la Información y la Conectividad</p>' +
    '<p class="hola">¡Te damos la bienvenida! Acá está todo el material de la materia, para estudiar con o sin internet.</p>' +
    '<p class="acciones"><a class="boton" href="#/fichas">Ver las fichas</a><a class="boton suave" href="#/acerca">Conocer la materia</a></p></div><canvas id="equis" aria-hidden="true"></canvas></section>';
  if (hayCache && !Descarga.estado.activo) h += '<a class="tira" href="#/descarga">' + ico('bajar') + '<span><strong>Todavía no descargaste el material</strong><small>Hacelo ahora para estudiar sin internet</small></span>' + ico('der') + '</a>';
  h += '<nav class="accesos" aria-label="Material">' + [
    ['#/fichas', 'fichas', 'Fichas del libro', listas.length + ' de ' + F.length + ' disponibles', 1], ['#/lecturas', 'lecturas', 'Material de lectura', cuenta('explicacion') + ' unidades para leer', 4],
    ['#/presentaciones', 'presentar', 'Presentaciones', cuenta('presentacion') + ' para proyectar', 3], ['#/actividades', 'actividades', 'Actividades', listas.length + ' con consigna', 5]
  ].map(function (x) { return '<a class="acceso u' + x[4] + '" href="' + x[0] + '"><span class="emblema">' + ico(x[1]) + '</span><strong>' + x[2] + '</strong><small>' + x[3] + '</small></a>'; }).join('') + '</nav><div class="dupla">';
  if (s) {
    var u = curso.unidades[s.unidad - 1], f = s.ficha && u.fichas.filter(function (x) { return x.numero === s.ficha; })[0];
    var dest = f && f.lista ? '#/ficha/' + f.numero : '#/unidad/' + s.unidad;
    h += '<section class="semana u' + s.unidad + '"><div><p class="cuando">' + (e.cuando === 'ahora' ? 'Esta semana' : 'Próxima clase') +
      ' <span>Semana ' + s.numero + ' · desde el ' + largo(s.lunes) + '</span></p><h2>' + esc(s.tema) + '</h2>' +
      '<a class="boton" href="' + dest + '">' + (f ? (f.lista ? 'Abrir la ficha ' + f.numero : 'Ver la unidad') : 'Repasar') + '</a>' +
      (curso.fechasConfirmadas ? '' : '<p class="orienta">Fechas orientativas. La fecha exacta está en Classroom.</p>') + '</div>' + dibujo(s.unidad) + '</section>';
  } else h += '<section class="semana u8"><div><p class="cuando">Ciclo ' + curso.ciclo + '</p><h2>Terminaron las clases</h2><p>El material sigue acá para repasar.</p><a class="boton" href="#/agenda">Ver cómo acreditar</a></div>' + dibujo(8) + '</section>';
  h += '<section class="avisos"><h2>Avisos de la materia</h2><ul>' + curso.avisos.map(function (a) { return '<li><strong>' + esc(a.titulo) + '</strong><p>' + esc(a.texto) + '</p>' + (a.enlace ? '<a href="' + esc(a.enlace) + '">' + esc(a.boton || 'Ver más') + '</a>' : '') + '</li>'; }).join('') +
    '</ul><details class="indice"><summary>Qué cambió en la versión ' + esc(curso.version) + '</summary><ul>' + curso.cambios.cambios.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></details></section></div>';
  [1, 2].forEach(function (c) {
    h += '<h2>' + ordinal(c) + ' cuatrimestre</h2><ul class="unidades">';
    curso.unidades.filter(function (u) { return u.cuatrimestre === c; }).forEach(function (u) {
      var hay = u.explicacion || u.fichas.some(function (f) { return f.lista; });
      h += '<li><a class="unidad u' + u.numero + (hay ? '' : ' pronto') + '" href="#/unidad/' + u.numero + '">' + dibujo(u.numero) + '<span class="cuerpo"><span class="de">Unidad ' + u.numero + bits(u.numero) + '</span><strong>' + esc(u.titulo) + '</strong><small>Fichas ' +
        u.fichas[0].numero + ' a ' + u.fichas[u.fichas.length - 1].numero + (hay ? '' : ' · Próximamente') + '</small></span></a></li>';
    });
    h += '</ul>';
  });
  h += '<p class="alpie"><a href="#/ayuda">Dónde pedir ayuda</a><a href="#/instalar">Cómo instalar la app</a></p>';
  poner({ html: h, menu: '#/', clase: 'p-inicio' });
  Escena.empezar($('#equis'));
}

var tituloGrupo = function (u, extra) { return '<h2><a href="#/unidad/' + u.numero + '"><span class="num">' + u.numero + '</span>' + esc(u.titulo) + '</a>' + (extra || '') + '</h2>'; };
var tarjetaFicha = function (f) {
  var d = '<span class="numero">' + dos(f.numero) + '</span><h3>' + esc(f.titulo) + '</h3><p>' + esc(f.resumen) + '</p><p class="chips">' + (f.lista ? chip('Disponible', 'si') : chip('Próximamente')) + (f.evaluable ? chip('Se evalúa', 'ev') : '') + '</p>';
  return '<li data-es="' + (f.lista ? 'lista' : 'pendiente') + '">' + (f.lista ? '<a class="tarjeta" href="#/ficha/' + f.numero + '">' + d + '</a>' : '<div class="tarjeta pronto">' + d + '</div>') + '</li>';
};
function fichas() {
  var F = todasLasFichas(), n = F.filter(function (f) { return f.lista; }).length;
  poner({ html: cab('Fichas del libro', 'Las ' + F.length + ' fichas del año, ordenadas por unidad.', 'fichas') +
    '<div class="medidor"><p><strong>' + n + '</strong> disponibles · <strong>' + (F.length - n) + '</strong> pendientes</p><div class="tiras" aria-hidden="true">' + F.map(function (f) { return '<i class="u' + f.unidad.numero + (f.lista ? ' si' : '') + '"></i>'; }).join('') + '</div></div>' +
    filtros([['', 'Todas'], ['lista', 'Disponibles'], ['pendiente', 'Pendientes']]) +
    curso.unidades.map(function (u) { return '<section class="grupo u' + u.numero + '">' + tituloGrupo(u) + '<ul class="tarjetas">' + u.fichas.map(tarjetaFicha).join('') + '</ul></section>'; }).join(''),
    titulo: 'Fichas del libro', menu: '#/fichas' });
}
function lecturas() {
  poner({ html: cab('Material de lectura', 'La explicación de cada unidad, para leer a tu ritmo. Con A− y A+ cambiás el tamaño de la letra.', 'lecturas') +
    '<ul class="libros">' + curso.unidades.map(function (u) {
      var d = dibujo(u.numero) + '<div><p class="de">Unidad ' + u.numero + '</p><h2>' + esc(u.titulo) + '</h2><p>' + esc(u.resumen) + '</p>';
      return '<li class="libro u' + u.numero + (u.explicacion ? '' : ' pronto') + '">' + d + (u.explicacion
        ? '<p class="chips">' + chip(ico('reloj') + 'Unos ' + u.minutos + ' minutos') + chip((u.temas.length - 1) + ' temas') + '</p><details class="indice"><summary>Ver los temas</summary><ol>' + u.temas.map(function (t, i) { return '<li><a href="#/unidad/' + u.numero + '/explicacion/' + (i + 1) + '">' + esc(t) + '</a></li>'; }).join('') + '</ol></details><a class="boton" href="#/unidad/' + u.numero + '/explicacion">Leer</a>'
        : '<p class="chips">' + chip('Próximamente') + '</p>') + '</div></li>';
    }).join('') + '</ul>', titulo: 'Material de lectura', menu: '#/lecturas' });
}
function presentaciones() {
  poner({ html: cab('Presentaciones', 'Para proyectar en clase o repasar en casa.', 'presentar') +
    '<ul class="salas">' + curso.unidades.map(function (u) {
      return '<li class="sala u' + u.numero + (u.presentacion ? '' : ' pronto') + '"><div class="telon">' + dibujo(u.numero) + '</div><div class="cuerpo"><p class="de">Unidad ' + u.numero + '</p><h2>' + esc(u.titulo) + '</h2>' +
        (u.presentacion ? '<p>' + esc(u.detalle) + '</p><p class="chips">' + chip(u.presentacion + ' diapositivas') + '</p><p class="acciones"><a class="boton" data-proyectar href="#/presentacion/' + u.numero + '/1">' + ico('pantalla') + 'Proyectar</a><a class="boton suave" href="#/presentacion/' + u.numero + '">Ver acá</a></p>'
          : '<p>' + esc(u.resumen) + '</p><p class="chips">' + chip('Próximamente') + '</p>') + '</div></li>';
    }).join('') + '</ul><section class="teclas"><h2>Teclas para dar la clase</h2>' + TECLAS + '</section>', titulo: 'Presentaciones', menu: '#/presentaciones' });
}
var TECLAS = '<dl>' + [['→ o espacio', 'Siguiente'], ['←', 'Anterior'], ['↓', 'Mostrar la próxima respuesta'], ['F', 'Pantalla completa'], ['C', 'Colores claros u oscuros'], ['Inicio y Fin', 'Primera y última'], ['Esc', 'Salir']].map(function (x) { return '<div><dt><kbd>' + x[0] + '</kbd></dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>';
function actividades() {
  poner({ html: cab('Actividades', 'Consignas, objetivos y qué necesitás para cada una.', 'actividades') +
    filtros([['', 'Todas'], ['practica', 'Prácticas'], ['investigacion', 'Investigaciones'], ['evaluacion', 'Evaluaciones']]) +
    curso.unidades.map(function (u) {
      return '<section class="grupo u' + u.numero + '">' + tituloGrupo(u) + '<ul class="tarjetas">' + u.fichas.map(function (f) {
        var es = f.tipo + (f.evaluable ? ' evaluacion' : ''), d = '<p class="chips">' + chipTipo(f) + '</p><h3>' + esc(f.titulo) + '</h3><p>' + esc(f.objetivo || f.resumen) + '</p>' + (f.lista ? (f.recursos ? '<p class="lleva"><strong>Necesitás:</strong> ' + esc(f.recursos.join(' · ')) + '</p>' : '') : '<p class="chips">' + chip('Próximamente') + '</p>');
        return '<li data-es="' + es + '">' + (f.lista ? '<a class="tarjeta" href="#/actividad/' + f.numero + '">' + d + '</a>' : '<div class="tarjeta pronto">' + d + '</div>') + '</li>';
      }).join('') + '</ul></section>';
    }).join('') + '<h2>Los ' + curso.trabajos.length + ' trabajos que se evalúan</h2><ul class="lista">' + fila('#/agenda', 'Ver fechas y formas de entrega', 'Están en la agenda, con los criterios para acreditar') + '</ul>', titulo: 'Actividades', menu: '#/actividades' });
}
function acerca() {
  poner({ html: cab('Acerca de la materia', 'Nuevas Tecnologías de la Información y la Conectividad, 4.º año.', 'acerca') + '<div class="texto">' + curso.acerca + '</div><ul class="lista">' +
    fila('#/agenda', 'Cómo se evalúa y cómo se acredita', 'Criterios, entregas y pautas') + fila('#/ajustes', 'Tus datos y los ajustes', 'La app no junta información sobre vos') + fila('#/instalar', 'Cómo instalar la app') + '</ul>', titulo: 'Acerca de la materia', menu: '#/acerca' });
}
var SECCIONES = { fichas: fichas, lecturas: lecturas, presentaciones: presentaciones, actividades: actividades, acerca: acerca };

function unidad(n) {
  var u = curso.unidades[n - 1]; if (!u) return noEsta();
  var h = '<div class="tapa"><div><p class="de">Unidad ' + n + '</p><h1>' + esc(u.titulo) + '</h1><p class="res">' + esc(u.resumen) + '</p></div>' + dibujo(n) + '</div>';
  if (u.ayuda) h += botonAyuda;
  h += '<h2>Para estudiar</h2><ul class="lista">' +
    (u.explicacion ? fila('#/unidad/' + n + '/explicacion', 'Material de lectura', 'Unos ' + u.minutos + ' minutos') : filaPronto('Material de lectura')) +
    (u.presentacion ? fila('#/presentacion/' + n, 'Presentación', u.presentacion + ' diapositivas') : filaPronto('Presentación')) + filaPronto('Autoevaluación') + '</ul>' +
    '<h2>Fichas</h2><ul class="tarjetas">' + u.fichas.map(tarjetaFicha).join('') + '</ul>';
  poner({ html: h, titulo: u.titulo, lugar: 'Unidad ' + n, unidad: n, volver: '#/', menu: '#/' });
}

// Marca en el índice qué parte se está leyendo y cuánto falta.
var alLeer = null;
window.addEventListener('scroll', function () { if (alLeer && !alLeer.espera) { alLeer.espera = true; requestAnimationFrame(function () { if (alLeer) { alLeer.espera = false; alLeer(); } }); } }, { passive: true });
function explicacion(n, sec) {
  return datos('unidad-' + n).then(function (d) {
    if (!d.explicacion) return unidad(n);
    var u = curso.unidades[n - 1], indice = '';
    poner({ html: '<i class="leido" aria-hidden="true"></i><div class="lector"><article class="texto"><header class="tapa"><div><p class="de">Unidad ' + n + ' · unos ' + u.minutos + ' minutos</p><h1>' + esc(d.titulo) + '</h1></div>' + dibujo(n) + '</header><div id="ind"></div>' + d.explicacion +
      '<div class="sigue">' + (u.presentacion ? '<a class="boton" href="#/presentacion/' + n + '">Ver la presentación</a>' : '') + '<a class="boton suave" href="#/ficha/' + u.fichas[0].numero + '">Ir a la ficha ' + u.fichas[0].numero + '</a></div></article><aside class="costado"><nav aria-label="En esta lectura"><strong>En esta lectura</strong><ol id="lado"></ol></nav></aside></div>',
      titulo: d.titulo, lugar: 'Lectura', unidad: n, volver: '#/unidad/' + n, menu: '#/lecturas', clase: 'p-lectura' });
    var T = principal.querySelectorAll('article h2');
    [].forEach.call(T, function (t, i) { t.id = 's' + (i + 1); t.tabIndex = -1; indice += '<li><a href="#/unidad/' + n + '/explicacion/' + (i + 1) + '">' + t.innerHTML + '</a></li>'; });
    $('#ind').innerHTML = '<details class="indice"><summary>En esta lectura</summary><ol>' + indice + '</ol></details>'; $('#lado').innerHTML = indice;
    var L = $('#lado').children, barrita = $('.leido');
    alLeer = function () {
      if (!document.contains(barrita)) { alLeer = null; return; }
      var tot = raizHtml.scrollHeight - window.innerHeight, a = -1;
      barrita.style.transform = 'scaleX(' + (tot > 0 ? Math.min(1, window.pageYOffset / tot) : 1) + ')';
      for (var i = 0; i < T.length; i++) if (T[i].getBoundingClientRect().top < 160) a = i;
      for (i = 0; i < L.length; i++) L[i].className = i === a ? 'va' : '';
    };
    if (sec && T[sec - 1]) return T[sec - 1];
  });
}

var deFicha = function (num) { return curso.unidades.filter(function (x) { return x.fichas.some(function (f) { return f.numero === num; }); })[0]; };
var alTema = function (u, t) { return '<a class="boton suave" href="#/unidad/' + u.numero + (u.explicacion ? '/explicacion">' + t : '">Ver la unidad') + '</a>'; };
function ficha(num) {
  var u = deFicha(num);
  if (!u) return noEsta();
  return datos('unidad-' + u.numero).then(function (d) {
    var f = d.fichas.filter(function (x) { return x.numero === num; })[0];
    if (!f.html) return unidad(u.numero);
    var sig = d.fichas.filter(function (x) { return x.numero === num + 1 && x.html; })[0];
    poner({ html: '<article class="texto ficha"><header class="tapa"><span class="numero" aria-hidden="true">' + dos(num) + '</span><div><p class="de">Ficha ' + num + ' · Semana ' + f.semana + (f.evaluable ? ' ' + chip('Se evalúa', 'ev') : '') + '</p><h1>' + esc(f.titulo) + '</h1></div></header>' + (u.ayuda ? botonAyuda : '') + f.html +
      '<div class="sigue">' + (sig ? '<a class="boton" href="#/ficha/' + sig.numero + '">Ficha ' + sig.numero + ': ' + esc(sig.titulo) + '</a>' : '') + alTema(u, 'Releer la explicación') + '</div></article>',
      titulo: 'Ficha ' + num, lugar: 'Ficha ' + num, unidad: u.numero, volver: '#/fichas', menu: '#/fichas' });
  });
}
// La misma ficha, ordenada como trabajo práctico: objetivo, recursos y consignas.
function actividad(num) {
  var u = deFicha(num);
  if (!u) return noEsta();
  return datos('unidad-' + u.numero).then(function (d) {
    var f = d.fichas.filter(function (x) { return x.numero === num; })[0];
    if (!f.html) return unidad(u.numero);
    var P = f.html.split(/(?=<h2>)/), intro = P[0].indexOf('<h2>') === 0 ? '' : P.shift();
    var cuerpo = P.filter(function (x) { return !/^<h2>(La idea en pocas líneas|Para empezar|Para cerrar)</.test(x); }).join('');
    poner({ html: '<article class="texto ficha"><header class="tapa"><span class="emblema" aria-hidden="true">' + ico('actividades') + '</span><div><p class="chips">' + chipTipo(f) + chip('Unidad ' + u.numero) + '</p><h1>' + esc(f.titulo) + '</h1></div></header>' + (u.ayuda ? botonAyuda : '') +
      '<div class="previa"><section><h2>Objetivo</h2><p>' + esc(f.objetivo || f.resumen) + '</p></section>' + (f.recursos ? '<section><h2>Qué necesitás</h2><ul>' + f.recursos.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' : '') + '</div>' +
      intro.replace(/^<aside class="nota"><strong>[^<]*<\/strong><p>.*?<\/p><\/aside>/, '') + cuerpo + '<div class="sigue"><a class="boton" href="#/ficha/' + num + '">Abrir la ficha ' + num + ' completa</a>' + alTema(u, 'Leer el tema') + '</div></article>',
      titulo: f.titulo, lugar: 'Actividad', unidad: u.numero, volver: '#/actividades', menu: '#/actividades' });
  });
}

// ---------- Presentaciones ----------
var enPantalla = function () { return document.fullscreenElement || document.webkitFullscreenElement; };
function pantallaCompleta(si) {
  var f = si ? raizHtml.requestFullscreen || raizHtml.webkitRequestFullscreen : document.exitFullscreen || document.webkitExitFullscreen;
  if (!f || !!enPantalla() === si) return;
  var p = f.call(si ? raizHtml : document); if (p && p.catch) p.catch(function () {});
}
var alCambiarPantalla = function () { raizHtml.classList.toggle('proyectando', !!enPantalla()); if ($('.diapos')) setTimeout(function () { presentacion.girar && presentacion.girar(); }, 120); };
document.addEventListener('fullscreenchange', alCambiarPantalla); document.addEventListener('webkitfullscreenchange', alCambiarPantalla);
// Con el mouse quieto se esconden los botones, para que no distraigan.
var reposo; document.addEventListener('mousemove', function () { raizHtml.classList.remove('reposo'); clearTimeout(reposo); reposo = setTimeout(function () { if (enPantalla()) raizHtml.classList.add('reposo'); }, 2500); }, { passive: true });

function presentacion(n, desde) {
  return datos('unidad-' + n).then(function (d) {
    if (!d.presentacion) return unidad(n);
    var N = d.presentacion.length, puede = raizHtml.requestFullscreen || raizHtml.webkitRequestFullscreen;
    poner({ html: '<h1 class="oculto">Presentación: ' + esc(d.titulo) + '</h1><div class="diapos" tabindex="0" role="region" aria-label="Diapositivas">' + d.presentacion.map(function (h, i) {
      return '<section class="diapo" aria-label="Diapositiva ' + (i + 1) + ' de ' + N + '"><div>' + h + '</div></section>';
    }).join('') + '</div><div class="mando"><i class="avance"></i><button type="button" class="redondo" data-ir="-1" aria-label="Anterior">' + ico('volver') + '</button><span class="cuenta" aria-live="polite"></span><button type="button" class="redondo" data-ir="1" aria-label="Siguiente">' + ico('der') + '</button>' +
      (puede ? '<button type="button" class="redondo completa" data-completa aria-label="Pantalla completa">' + ico('pantalla') + '</button>' : '') + '</div>',
      titulo: 'Presentación', lugar: d.titulo, unidad: n, volver: '#/presentaciones', menu: '#/presentaciones', clase: 'p-diapos' });
    var c = $('.diapos'), D = c.children, act = -1, ancho = !celu();
    // En pantallas anchas, el dibujo va al lado del texto.
    if (ancho) [].forEach.call(D, function (s) {
      var caja = s.firstChild, dib = caja.querySelector('figure') && [].filter.call(caja.children, function (x) { return x.tagName === 'FIGURE' || x.classList.contains('demo'); })[0], resto = [].filter.call(caja.children, function (x) { return x !== dib && x.tagName !== 'H2'; });
      if (!dib) { if (caja.querySelectorAll('.tocar').length > 2) caja.className = 'multi'; return; }
      if (!resto.length) { caja.className = 'solo'; return; }
      var l = document.createElement('div'); l.className = 'lado'; l.appendChild($('h2', caja)); resto.forEach(function (x) { l.appendChild(x); });
      caja.className = 'par'; caja.insertBefore(l, dib);
    });
    // Si algo no entra, achica la letra de esa diapositiva hasta que entre.
    var entrar = function (s) { var e = 1; s.style.setProperty('--e', 1); if (celu()) return; while (e > .55 && s.scrollHeight > s.clientHeight + 1) { e -= .06; s.style.setProperty('--e', e.toFixed(2)); } };
    var ver = function (i) {
      if (i === act) return; act = i;
      for (var k = 0; k < N; k++) {
        D[k].classList.toggle('viva', k === i);
        if (k === i) D[k].removeAttribute('inert'); else D[k].setAttribute('inert', '');
      }
      entrar(D[i]);
      $('.cuenta').textContent = (i + 1) + ' de ' + N;
      $('.avance').style.width = (100 * (i + 1) / N) + '%';
      $('[data-ir="-1"]').disabled = i === 0; $('[data-ir="1"]').disabled = i === N - 1;
      guardar('diapo:' + n, i);
    };
    var meta = 0;
    var ir = function (i, seco) {
      meta = i = Math.max(0, Math.min(N - 1, i));
      if (seco) { c.style.scrollBehavior = 'auto'; c.scrollLeft = i * c.clientWidth; c.style.scrollBehavior = ''; ver(i); }
      else c.scrollLeft = i * c.clientWidth;
    };
    c.addEventListener('scroll', function () { if (c.clientWidth) ver(Math.round(c.scrollLeft / c.clientWidth)); }, { passive: true });
    c.addEventListener('touchstart', function () { meta = -1; }, { passive: true });
    [].forEach.call(c.querySelectorAll('details'), function (x) { x.addEventListener('toggle', function () { entrar(D[act]); }); });
    var pasar = function (k) { ir((meta < 0 ? act : meta) + k); if (Math.abs(meta - act) > 2) ir(meta, true); };
    [].forEach.call(document.querySelectorAll('[data-ir]'), function (b) { b.onclick = function () { pasar(+b.getAttribute('data-ir')); c.focus({ preventScroll: true }); }; });
    if ($('[data-completa]')) $('[data-completa]').onclick = function () { pantallaCompleta(!enPantalla()); };
    presentacion.tecla = function (e) {
      var k = e.key, enBoton = /^(BUTTON|SUMMARY|A)$/.test(document.activeElement.tagName);
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !enBoton)) pasar(1);
      else if (k === 'ArrowLeft' || k === 'PageUp') pasar(-1);
      else if (k === 'Home') ir(0, true); else if (k === 'End') ir(N - 1, true);
      else if (k === 'f' || k === 'F') pantallaCompleta(!enPantalla());
      else if (k === 'c' || k === 'C') cambiarTema();
      else if (k === 'ArrowDown') { var x = $('details:not([open])', D[act]), b = $('.demo:not(.activo) [data-demo]', D[act]); if (x) x.open = true; else if (b) b.click(); else return; }
      else if (k === 'Escape' && !enPantalla()) location.hash = '#/presentaciones';
      else return;
      e.preventDefault();
    };
    presentacion.girar = function () { if (ancho === celu()) return presentacion(n, act + 1); ir(act, true); entrar(D[act]); };
    ir(desde ? desde - 1 : +traer('diapo:' + n) || 0, true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (document.contains(c)) entrar(D[act]); });
  });
}
document.addEventListener('keydown', function (e) {
  if ($('.diapos') && presentacion.tecla) return presentacion.tecla(e);
  if (e.key === 'Escape' && document.body.classList.contains('con-menu')) abrirMenu(false);
  if (e.key === '/' && !/INPUT/.test(document.activeElement.tagName)) { e.preventDefault(); if ($('#q')) $('#q').focus(); else { clicEnlace = true; location.hash = '#/buscar'; } }
});
window.addEventListener('resize', function () { if ($('.diapos') && presentacion.girar) presentacion.girar(); });

function buscar() {
  return datos('buscador').then(function (B) {
    poner({ html: cab('Buscar', 'En las fichas, las lecturas, las presentaciones y el glosario.', 'buscar') + '<label class="oculto" for="q">Qué querés buscar</label><input id="q" type="search" placeholder="Por ejemplo: memoria RAM" autocomplete="off" enterkeyhint="search"><div id="res" aria-live="polite"></div>', titulo: 'Buscar', menu: '#/buscar' });
    var q = $('#q'), res = $('#res'), TIPO = { ficha: 'Ficha', unidad: 'Lectura', presentacion: 'Presentación' };
    if (!B.pend) { B.pend = true; // también encuentra por título lo que todavía no está
      todasLasFichas().forEach(function (f) { if (!f.lista) B.textos.push({ t: 'Ficha ' + f.numero + ': ' + f.titulo, x: f.resumen, u: f.unidad.numero, falta: true }); }); }
    B.textos.forEach(function (x) { x.n = x.n || sinTilde(x.t + ' ' + x.x); x.k = x.falta ? 'Ficha' : TIPO[x.r.split('/')[1]]; });
    B.glosario.forEach(function (g) { g.n = g.n || sinTilde(g.t + ' ' + g.d); });
    var def = function (g) { return '<div><dt>' + esc(g.t) + '</dt><dd>' + esc(g.d) + '</dd></div>'; };
    var pintar = function () {
      var t = sinTilde(q.value.trim()), P = t.split(/\s+/).filter(Boolean);
      guardar('busqueda', q.value);
      if (t.length < 2) { res.innerHTML = '<h2>Glosario</h2><dl class="glo">' + B.glosario.map(def).join('') + '</dl>'; return; }
      var va = function (x) { return P.every(function (p) { return x.n.indexOf(p) >= 0; }); };
      var tit = function (x) { return (P.every(function (p) { return sinTilde(x.t).indexOf(p) >= 0; }) ? 0 : 1) + (x.falta ? 2 : 0); };
      var G = B.glosario.filter(va).sort(function (a, b) { return tit(a) - tit(b); }), X = B.textos.filter(va).sort(function (a, b) { return tit(a) - tit(b); });
      if (!G.length && !X.length) { res.innerHTML = '<p class="vacio">No encontramos «' + esc(q.value.trim()) + '». Probá con una sola palabra o revisá cómo está escrita.</p>'; return; }
      var T = ['Ficha', 'Lectura', 'Presentación'].filter(function (k) { return X.some(function (x) { return x.k === k; }); });
      res.innerHTML = (X.length ? (T.length > 1 ? filtros([['', 'Todo']].concat(T.map(function (k) { return [k, { Ficha: 'Fichas', Lectura: 'Lecturas', 'Presentación': 'Presentaciones' }[k]]; }))) : '') + '<ul class="lista">' + X.map(function (x) {
          var i = Math.max(0, sinTilde(x.x).indexOf(P[0]) - 40), corte = x.x.slice(i, i + 110), d = '<span><small class="de">' + x.k + ' · Unidad ' + x.u + '</small><strong>' + esc(x.t) + '</strong><small>' + (i ? '…' : '') + esc(corte) + (x.x.length > i + 110 ? '…' : '') + '</small></span>';
          return '<li class="u' + x.u + '" data-es="' + x.k + '">' + (x.falta ? '<div class="fila pronto">' + d + chip('Próximamente') + '</div>' : '<a class="fila" href="' + x.r + '">' + d + ico('der') + '</a>') + '</li>';
        }).join('') + '</ul>' : '') + (G.length ? '<h2>Glosario</h2><dl class="glo">' + G.slice(0, 5).map(def).join('') + '</dl>' : '');
    };
    q.value = volviendo ? traer('busqueda') || '' : '';
    q.oninput = pintar; pintar(); if (!celu()) setTimeout(function () { if (document.contains(q)) q.focus(); }, 60);
  });
}

function agenda() {
  var S = semanas(), hoy = new Date();
  var h = '<h1>Agenda</h1>' + (curso.fechasConfirmadas ? '' : '<aside class="nota"><strong>Fechas orientativas</strong><p>La fecha exacta de cada entrega está en Google Classroom.</p></aside>');
  [1, 2].forEach(function (c) {
    h += '<h2>Entregas del ' + ordinal(c) + ' cuatrimestre</h2><ol class="entregas">' + curso.trabajos.filter(function (t) { return t.cuatrimestre === c; }).map(function (t) {
      var s = S.filter(function (x) { return x.cuatrimestre === c && x.numero === t.semana; })[0], fin = new Date(s.lunes); fin.setDate(fin.getDate() + 7);
      return '<li class="u' + s.unidad + (fin < hoy ? ' paso' : '') + '"><time><b>' + s.lunes.getDate() + '</b>' + MESES[s.lunes.getMonth()].slice(0, 3) + '</time><div><strong>' + t.numero + '. ' + esc(t.titulo) + '</strong><small>Semana ' + t.semana + ' · ' + esc(t.modalidad) + '</small><small>' + esc(t.entrega) + '</small></div></li>';
    }).join('') + '</ol>';
  });
  poner({ html: h.replace('<h1>Agenda</h1>', cab('Agenda', 'Las entregas del año, cómo se evalúa y qué hace falta para acreditar.', 'agenda')) + '<div class="texto">' + curso.agenda + '</div>', titulo: 'Agenda', menu: '#/agenda', clase: 'p-agenda' });
}

function ayuda() {
  poner({ html: '<h1>Dónde pedir ayuda</h1><p class="bajada">Si algo que pasó en internet te hace sentir mal, no es tu culpa y no tenés que resolverlo por tu cuenta.</p>' +
    '<a class="llamar" href="tel:102">' + ico('tel') + '<span><b>Llamar al 102</b><small>Gratis y confidencial. Orientación para chicas, chicos y adolescentes.</small></span></a>' +
    '<a class="llamar segunda" href="tel:137">' + ico('tel') + '<span><b>Llamar al 137</b><small>Grooming, abuso o violencia familiar. Gratis, las 24 horas, en todo el país.</small></span></a>' +
    '<a class="llamar segunda" href="tel:911">' + ico('tel') + '<span><b>Llamar al 911</b><small>Si vos u otra persona están en peligro ahora.</small></span></a>' +
    '<div class="texto"><h2>También podés hablar con</h2><ul><li>Una persona adulta en la que confíes.</li><li>Tu docente o el equipo de orientación de la escuela.</li></ul>' +
    '<h2>Mientras tanto</h2><ul><li>No borres nada: los mensajes y las capturas sirven como prueba.</li><li>No respondas ni mandes más fotos o datos.</li><li>Bloqueá a la persona después de guardar las pruebas.</li><li>Si le pasa a alguien que conocés, no reenvíes el material. Acompañá y avisale a una persona adulta.</li></ul>' +
    '<p>Llamar no usa datos de internet. La app no registra si entraste a esta pantalla.</p></div>',
    titulo: 'Ayuda', lugar: 'Ayuda', volver: volverA(), menu: '#/ayuda', clase: 'p-ayuda' });
}

// Dibujos de los pasos de instalación
var cel = function (d) { return '<svg class="paso-dib" viewBox="0 0 150 120" aria-hidden="true"><rect class="cel" x="8" y="6" width="134" height="140" rx="12"/>' + d + '</svg>'; };
var tag = function (x, y, w, t, on) { return '<rect class="' + (on ? 'on' : 'off') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="20" rx="5"/><text class="' + (on ? 'ton' : '') + '" x="' + (x + 7) + '" y="' + (y + 14) + '">' + t + '</text>'; };
var PASOS = {
  android: [
    [cel('<rect class="off" x="18" y="18" width="92" height="16" rx="8"/><circle class="on" cx="125" cy="26" r="11"/><path class="blanco" d="M125 20h.1M125 26h.1M125 32h.1"/>'), 'En Chrome, tocá los <b>tres puntitos</b> de arriba a la derecha.'],
    [cel(tag(38, 20, 96, 'Marcadores') + tag(38, 45, 96, 'Instalar app', 1) + tag(38, 70, 96, 'Compartir')), 'Tocá <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.'],
    [cel('<rect class="on" x="54" y="30" width="42" height="42" rx="10"/><text class="ton m" x="75" y="55">NTICx</text><text class="m" x="75" y="90">NTICx 4.º</text>'), 'Abrila desde el <b>ícono</b> y descargá el material.']
  ],
  ios: [
    [cel('<rect class="off" x="18" y="84" width="114" height="26" rx="8"/><rect class="on" x="60" y="82" width="30" height="30" rx="8"/><path class="blanco" d="M75 104V89m-5 5 5-5 5 5M68 97v9h14v-9"/>'), 'En Safari, tocá <b>Compartir</b>: el cuadrado con la flecha. Si no lo ves, tocá primero los <b>tres puntitos</b>.'],
    [cel(tag(16, 20, 118, 'Copiar') + tag(16, 45, 118, 'Agregar a inicio', 1) + tag(16, 70, 118, 'Favoritos')), 'Deslizá la lista y tocá <b>Agregar a inicio</b>. Después, <b>Agregar</b>.'],
    [cel('<rect class="on" x="54" y="30" width="42" height="42" rx="10"/><text class="ton m" x="75" y="55">NTICx</text><text class="m" x="75" y="90">NTICx 4.º</text>'), 'Cerrá Safari, abrila desde el <b>ícono</b> y descargá el material <b>ahí</b>.']
  ]
};
var avisoInstalar = null;
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); avisoInstalar = e; var b = $('#instalar-ya'); if (b) b.hidden = false; });
window.addEventListener('appinstalled', function () { avisoInstalar = null; decir('Listo, ya se instaló. Buscá el ícono NTICx 4.º y abrila desde ahí.'); });

function instalar(cual) {
  cual = cual || (esIOS ? 'ios' : 'android');
  var url = RAIZ.replace(/^https?:\/\//, '');
  var h = '<h1>Instalá la app</h1><p class="bajada">La instalás una vez con internet y después estudiás sin gastar datos.</p>';
  if (instalada) h = '<h1>Ya la tenés instalada</h1><p class="bajada">Estos son los pasos, por si querés ayudar a alguien.</p>';
  else h += '<aside class="nota ' + (dentroDeOtra ? 'fuerte' : '') + '"><strong>' + (dentroDeOtra ? 'Primero, abrila en el navegador' : '¿Entraste desde Classroom?') + '</strong><p>' +
    (dentroDeOtra ? 'Estás viendo la página dentro de otra app y desde acá no se puede instalar. ' : 'Si no encontrás los botones de los dibujos, es porque la página se abrió dentro de otra app. ') +
    'Abrila en <b>' + (esIOS ? 'Safari' : 'Chrome') + '</b>.</p>' + (esAndroid && dentroDeOtra ? '<a class="boton" href="intent://' + esc(url) + '#Intent;scheme=https;package=com.android.chrome;end">Abrir en Chrome</a>' : '') +
    '<button type="button" class="boton suave" data-copiar>Copiar el enlace</button></aside>';
  h += '<button type="button" class="boton" id="instalar-ya"' + (avisoInstalar ? '' : ' hidden') + '>Instalar ahora</button>' +
    '<div class="solapas"><a href="#/instalar/android"' + (cual === 'android' ? ' aria-current="true"' : '') + '>Android</a><a href="#/instalar/ios"' + (cual === 'ios' ? ' aria-current="true"' : '') + '>iPhone</a></div>' +
    '<ol class="pasos">' + PASOS[cual].map(function (p) { return '<li>' + p[0] + '<p>' + p[1] + '</p></li>'; }).join('') + '</ol>' +
    (instalada ? '' : '<div class="sigue"><a class="boton suave" href="#/">Ver el material sin instalar</a></div>');
  poner({ html: h, titulo: 'Instalar', lugar: 'Instalar', volver: '#/', clase: 'p-instalar' });
  guardar('vio-instalar', '1');
  $('#instalar-ya').onclick = function () { if (avisoInstalar) { avisoInstalar.prompt(); avisoInstalar = null; this.hidden = true; } };
  var cp = $('[data-copiar]');
  if (cp) cp.onclick = function () {
    var ok = function () { cp.textContent = 'Enlace copiado'; }, no = function () { cp.outerHTML = '<p>Copiá esta dirección: <b class="url">' + esc(RAIZ) + '</b></p>'; };
    if (navigator.clipboard) navigator.clipboard.writeText(RAIZ).then(ok, no); else no();
  };
}

function descarga() {
  var E = Descarga.estado, h, m = E.activo;
  if (!hayCache) h = '<h1>Este navegador no puede guardar el material</h1><p class="bajada">Abrí el enlace en Chrome (Android) o en Safari (iPhone).</p><a class="boton" href="#/instalar">Ver cómo</a>';
  else if (Descarga.bajando) h = '<h1>Descargando…</h1><p class="bajada">Podés seguir leyendo, pero no cierres la app.</p><div class="progreso" role="progressbar" aria-label="Progreso" aria-valuemin="0" aria-valuemax="100"><i></i></div><p class="cifras"></p>';
  else if (Descarga.error) h = '<h1>' + (Descarga.error === 'lugar' ? 'No hay lugar en el celular' : 'Se cortó la descarga') + '</h1><p class="bajada">' +
    (Descarga.error === 'lugar' ? 'Borrá fotos, videos o apps que no uses y volvé a intentar.' : 'Lo que ya bajó quedó guardado. Cuando tengas conexión, seguís desde ahí.') + (m && !E.incompleta ? ' Mientras tanto, la versión anterior sigue funcionando.' : '') + '</p><button type="button" class="boton" data-bajar>Seguir la descarga</button>';
  else if (m && !E.incompleta) {
    var d = new Date(m.bajada), tot = m.archivos.reduce(function (s, a) { return s + a.b; }, 0);
    h = '<section class="listo"><span class="tilde">' + ico('ok') + '</span><h1>Listo para usar sin internet</h1><dl><div><dt>Descargado</dt><dd>' + largo(d) + ' de ' + d.getFullYear() + ', ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + '</dd></div><div><dt>Versión</dt><dd>' + esc(m.version) + '</dd></div><div><dt>Tamaño</dt><dd>' + peso(tot) + '</dd></div></dl></section>';
    if (E.nueva) h += novedades();
    else h += '<p class="bajada centro">Sacá una captura de esta pantalla y subila a Classroom.</p>';
    h += '<div class="sigue"><a class="boton ' + (E.nueva ? 'suave' : '') + '" href="#/">Empezar a estudiar</a></div>';
    if (!instalada && !esIOS) h += '<p class="alpie"><a href="#/instalar">Instalar la app en el celular</a></p>';
  }
  else if (esIOS && !instalada) h = '<h1>Primero, agregala a inicio</h1><p class="bajada">En iPhone, el material se guarda en la app instalada y no en Safari. Instalala, abrila desde el ícono y descargá ahí.</p><a class="boton" href="#/instalar/ios">Ver los pasos</a>';
  else h = '<h1>' + (m ? 'Faltan archivos' : 'Descargá el material') + '</h1><p class="bajada">' + (m ? 'El celular borró una parte para hacer lugar. Volvé a descargarla.' : 'Una sola vez. Después podés estudiar sin internet y sin gastar datos.') + '</p>' +
    (E.nueva ? '<button type="button" class="boton grande" data-bajar>' + ico('bajar') + 'Descargar todo · ' + peso(E.faltante) + '</button><p class="bajada">Incluye explicaciones, presentaciones, fichas, buscador y agenda.</p>'
      : E.conexion === false ? '<p class="nota">No hay conexión. Conectate a internet y volvé a intentar.</p><button type="button" class="boton" data-revisar>Volver a intentar</button>' : '<p class="cargando">Calculando el tamaño…</p>');
  poner({ html: h, titulo: 'Sin conexión', menu: '#/descarga', clase: 'p-descarga' });
  if (Descarga.bajando) avanzar();
}
function novedades() {
  var E = Descarga.estado, nuevas = [], v;
  for (var i = 0; i < E.nueva.novedades.length; i++) { v = E.nueva.novedades[i]; if (v.version === E.activo.version) break; nuevas = nuevas.concat(v.cambios); }
  return '<section class="novedad"><h2>Hay material nuevo</h2><ul>' + nuevas.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><button type="button" class="boton" data-bajar>Actualizar · ' + peso(E.faltante) + '</button><p>Lo que ya tenés sigue disponible mientras se descarga. No se borra tu avance.</p></section>';
}
function avanzar() {
  var p = Descarga.total ? Math.round(100 * Descarga.hecho / Descarga.total) : 0, b = $('.progreso');
  if (!b) return;
  b.setAttribute('aria-valuenow', p); b.firstChild.style.width = p + '%';
  $('.cifras').textContent = p + ' % · ' + peso(Descarga.hecho) + ' de ' + peso(Descarga.total);
}
function avisarNuevo() {
  decir('Hay material nuevo.', '#/descarga', 'Ver qué cambió');
  var b = document.createElement('button'); b.type = 'button'; b.className = 'ya'; b.setAttribute('data-bajar', 'aca');
  b.textContent = 'Actualizar · ' + peso(Descarga.estado.faltante); $('p', aviso).insertBefore(b, $('p', aviso).lastChild);
}
// desde: pantalla a la que se vuelve cuando la actualización se pidió desde el aviso.
function bajar(desde) {
  var era = Descarga.estado.activo && Descarga.estado.activo.huella;
  var fin = Descarga.empezar(avanzar);
  if (location.hash === '#/descarga') descarga(); else location.hash = '#/descarga';
  fin.then(function () {
    var a = Descarga.estado.activo;
    decir('');
    // Tras una actualización se recarga para usar la versión nueva completa.
    if (era && a && a.huella !== era) { history.replaceState(null, '', desde || '#/descarga'); location.reload(); return; }
    cacheDatos = {};
    if (location.hash === '#/descarga') { descarga(); foco(); } else if (!Descarga.error) decir('Listo para usar sin internet.', '#/descarga', 'Ver');
    else decir('Se cortó la descarga.', '#/descarga', 'Seguir');
  });
}

function ajustes() {
  var t = temaElegido(), l = document.documentElement.getAttribute('data-letra') || 'normal';
  var op = function (g, v, x, on) { return '<label><input type="radio" name="' + g + '" value="' + v + '"' + (on ? ' checked' : '') + '><span>' + x + '</span></label>'; };
  poner({ html: '<h1>Ajustes</h1><fieldset><legend>Pantalla</legend>' + op('tema', 'claro', 'Clara', t === 'claro') + op('tema', 'oscuro', 'Oscura', t !== 'claro') + '</fieldset>' +
    '<fieldset><legend>Tamaño de la letra</legend>' + op('letra', 'chica', 'Chica', l === 'chica') + op('letra', 'normal', 'Normal', l === 'normal') + op('letra', 'grande', 'Grande', l === 'grande') + op('letra', 'enorme', 'Muy grande', l === 'enorme') + '</fieldset>' +
    '<div class="texto"><h2>Tus datos</h2><p>La app no pide usuario, no tiene publicidad y no junta información sobre vos. Lo que elegís acá queda solo en este celular.</p></div><ul class="lista">' +
    fila('#/instalar', 'Cómo instalar la app') + fila('#/ayuda', 'Dónde pedir ayuda') + '</ul><p class="alpie">Versión ' + esc(curso.version) + '</p>', titulo: 'Ajustes', menu: '#/ajustes' });
  [].forEach.call(principal.querySelectorAll('input'), function (i) {
    i.onchange = function () { document.documentElement.setAttribute('data-' + i.name, i.value); guardar(i.name, i.value); };
  });
}
function noEsta() { poner({ html: '<h1>No encontramos esa página</h1><a class="boton" href="#/">Ir al inicio</a>', titulo: 'No encontrada', volver: '#/' }); }

function decir(t, href, boton) {
  aviso.innerHTML = t ? '<p>' + esc(t) + (href ? ' <a href="' + href + '">' + boton + '</a>' : '') + '<button type="button" aria-label="Cerrar aviso">×</button></p>' : '';
  if (t) $('p > button:last-child', aviso).onclick = function () { aviso.innerHTML = ''; };
}

// ---------- Navegación ----------
var previa = '#/', alto = {}, actual = null, volviendo = false;
function volverA() { return previa !== '#/ayuda' ? previa : '#/'; }
window.addEventListener('popstate', function () { volviendo = true; });
document.addEventListener('click', function (e) {
  var t = e.target.closest ? e.target.closest('a,button') : null; if (!t) return;
  if (t.tagName === 'A') { volviendo = t.classList.contains('volver'); clicEnlace = true; if (t.hasAttribute('data-saltar')) { e.preventDefault(); principal.focus(); } }
  if (t.closest('#menu') && t.tagName === 'A') abrirMenu(false);
  if (t.hasAttribute('data-menu')) abrirMenu(!document.body.classList.contains('con-menu'));
  if (t.hasAttribute('data-proyectar')) pantallaCompleta(true);
  if (t.hasAttribute('data-letra-mas')) cambiarLetra(+t.getAttribute('data-letra-mas'));
  if (t.hasAttribute('data-cambiar-tema')) cambiarTema();
  if (t.hasAttribute('data-filtro')) filtrar(t);
  if (t.hasAttribute('data-bajar')) bajar(t.getAttribute('data-bajar') === 'aca' ? location.hash || '#/' : '');
  if (t.hasAttribute('data-revisar')) { t.disabled = true; Descarga.revisar().then(descarga); }
  if (t.hasAttribute('data-demo')) {
    var c = t.parentNode, on = c.classList.toggle('activo');
    t.setAttribute('aria-pressed', on); t.textContent = t.getAttribute(on ? 'data-demo' : 'data-inicio');
  }
});
$('#velo').addEventListener('click', function () { abrirMenu(false); });
var clicEnlace = false;
function foco() { var h = $('h1', principal); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function mostrar() {
  if (recargar && !/^#\/presentacion\//.test(location.hash) && navigator.onLine !== false) { recargar = false; location.reload(); return; }
  controlarSiHaceFalta();
  var ruta = location.hash || '#/', p = ruta.slice(2).split('/'), n = parseInt(p[1], 10);
  var atras = clicEnlace ? volviendo : true;
  if (p[0] !== 'presentacion') pantallaCompleta(false);
  if (actual !== null) { alto[actual] = window.pageYOffset; previa = actual; }
  volviendo = atras && actual !== null; clicEnlace = false;
  actual = ruta;
  var r;
  try {
    r = p[0] === '' ? inicio() : p[0] === 'unidad' ? (p[2] === 'explicacion' ? explicacion(n, +p[3]) : unidad(n)) : p[0] === 'ficha' ? ficha(n) : p[0] === 'presentacion' ? presentacion(n, +p[2])
      : SECCIONES[p[0]] ? SECCIONES[p[0]]() : p[0] === 'actividad' ? actividad(n) : p[0] === 'buscar' ? buscar() : p[0] === 'agenda' ? agenda() : p[0] === 'ayuda' ? ayuda() : p[0] === 'instalar' ? instalar(PASOS[p[1]] && p[1]) : p[0] === 'descarga' ? descarga() : p[0] === 'ajustes' ? ajustes() : noEsta();
  } catch (x) { r = Promise.reject(x); }
  Promise.resolve(r).then(function (destino) {
    if (actual !== ruta) return;
    if (destino && !volviendo) { destino.focus({ preventScroll: true }); destino.scrollIntoView(); }
    else { window.scrollTo(0, volviendo ? alto[ruta] || 0 : 0); if (previa !== ruta) foco(); }
    volviendo = false;
  }).catch(function () {
    poner({ html: '<h1>Esto todavía no está en tu celular</h1><p class="bajada">Conectate a internet y descargá todo el material.</p><a class="boton" href="#/descarga">Ir a la descarga</a>', titulo: 'Sin conexión', volver: '#/' });
  });
}

// ---------- Arranque ----------
var enlaces = function (L) { return L.map(function (x) { return '<a href="' + x[0] + '">' + ico(x[1]) + '<span>' + x[2] + '</span></a>'; }).join(''); };
menu.innerHTML = '<div class="tope"><a class="marca" href="#/">' + LOGO + '<span>NTICx<small>4.º año</small></span></a><button type="button" class="tecla" data-menu aria-label="Cerrar el menú">' + ico('cerrar') + '</button></div>' +
  enlaces([['#/', 'inicio', 'Inicio'], ['#/fichas', 'fichas', 'Fichas del libro'], ['#/lecturas', 'lecturas', 'Material de lectura'], ['#/presentaciones', 'presentar', 'Presentaciones'], ['#/actividades', 'actividades', 'Actividades'], ['#/acerca', 'acerca', 'Acerca de la materia']]) +
  '<hr>' + enlaces([['#/buscar', 'buscar', 'Buscar'], ['#/agenda', 'agenda', 'Agenda'], ['#/descarga', 'bajar', 'Sin conexión'], ['#/ayuda', 'ayuda', 'Pedir ayuda'], ['#/ajustes', 'ajustes', 'Ajustes']]);
pie.innerHTML = enlaces([['#/', 'inicio', 'Inicio'], ['#/fichas', 'fichas', 'Fichas'], ['#/lecturas', 'lecturas', 'Lecturas'], ['#/actividades', 'actividades', 'Actividades']]) +
  '<button type="button" data-menu aria-expanded="false">' + ico('menu') + '<span>Menú</span></button>';
$('#velo').setAttribute('data-menu', '');
// Si la app quedó abierta, vuelve a preguntar al cambiar de pantalla o al volver a ella (como mucho, cada un minuto).
var ultimoControl = 0, recargar = false;
function controlarSiHaceFalta() {
  if (Descarga.bajando || document.hidden || Date.now() - ultimoControl < 60000) return;
  controlar();
}
document.addEventListener('visibilitychange', controlarSiHaceFalta);
function controlar() {
  ultimoControl = Date.now();
  return Descarga.revisar().then(function () {
    if (!Descarga.estado.activo && Descarga.estado.nueva && Descarga.estado.nueva.version !== curso.version) recargar = true;
    var E = Descarga.estado;
    if (location.hash === '#/descarga' && !Descarga.bajando && !Descarga.error) descarga();
    else if (E.activo && E.nueva && !E.incompleta && !Descarga.bajando) avisarNuevo();
  });
}
(async function () {
  try { if (hayCache) await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch (e) { /* sigue con conexión */ }
  try { curso = await datos('curso'); }
  catch (e) { principal.innerHTML = '<h1>No pudimos abrir la app</h1><p class="bajada">La primera vez necesitás internet. Conectate y volvé a intentar.</p><button type="button" class="boton" id="otra">Volver a intentar</button>'; $('#otra').onclick = function () { location.reload(); }; return; }
  Descarga.estado.activo = await Descarga.leer('activo').catch(function () { return null; });
  if (!location.hash || location.hash === '#/') {
    if (instalada && !Descarga.estado.activo) history.replaceState(null, '', '#/descarga');
    else if (!instalada && !Descarga.estado.activo && !traer('vio-instalar')) history.replaceState(null, '', '#/instalar');
  }
  window.addEventListener('hashchange', mostrar);
  mostrar();
  controlar();
  window.addEventListener('online', function () { if (Descarga.error === 'red') bajar(); else controlar(); });
})();
})();
