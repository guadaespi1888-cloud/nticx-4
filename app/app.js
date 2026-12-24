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
  ok: 'M5 12.5 10 17.5 19 7.5', der: 'M9 5l7 7-7 7'
};
var ico = function (n) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONOS[n] + '"/></svg>'; };
// Cada unidad lleva su número en binario, como las tarjetas de clase.
var bits = function (n) {
  var h = '';
  [8, 4, 2, 1].forEach(function (v) { h += '<i class="' + (n & v ? 'uno' : '') + '"></i>'; });
  return '<span class="bits" aria-hidden="true">' + h + '</span>';
};

var principal = $('#principal'), barra = $('#barra'), menu = $('#menu'), aviso = $('#aviso');
var curso, cacheDatos = {};
var UA = navigator.userAgent;
var esIOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
var esAndroid = /Android/.test(UA);
var instalada = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
var dentroDeOtra = /; wv\)|FBAN|FBAV|Instagram|GSA\/|Classroom/.test(UA) || (esIOS && !instalada && !/Safari\//.test(UA));

function datos(ruta) {
  if (cacheDatos[ruta]) return Promise.resolve(cacheDatos[ruta]);
  return fetch('datos/' + ruta + '.json').then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (j) { cacheDatos[ruta] = j; return j; });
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
function poner(o) {
  document.title = (o.titulo ? o.titulo + ' · ' : '') + 'NTICx 4.º';
  document.body.className = (o.clase || '') + (o.unidad ? ' u' + o.unidad : '');
  barra.innerHTML = o.volver !== undefined
    ? '<a class="volver" href="' + o.volver + '" aria-label="Volver">' + ico('volver') + '</a><span class="lugar">' + esc(o.lugar || '') + '</span>' + (o.unidad ? bits(o.unidad) : '')
    : '<span class="marca">NTICx <b>4.º</b></span><a class="volver" href="#/ajustes" aria-label="Ajustes">' + ico('ajustes') + '</a>';
  principal.innerHTML = o.html;
  [].forEach.call(menu.querySelectorAll('a'), function (a) {
    if (a.getAttribute('href') === (o.menu || '')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
var chip = function (t, c) { return '<span class="chip ' + (c || '') + '">' + t + '</span>'; };
var fila = function (href, a, b, extra) {
  return '<li><a class="fila" href="' + href + '"><span><strong>' + a + '</strong>' + (b ? '<small>' + b + '</small>' : '') + '</span>' + (extra || '') + ico('der') + '</a></li>';
};
var filaPronto = function (a, b) { return '<li><div class="fila pronto"><span><strong>' + a + '</strong>' + (b ? '<small>' + b + '</small>' : '') + '</span>' + chip('Próximamente') + '</div></li>'; };
var botonAyuda = '<a class="boton ayuda" href="#/ayuda">' + ico('tel') + 'Necesito ayuda</a>';

function inicio() {
  var e = estaSemana(), s = e.s, h = '';
  if (s) {
    var u = curso.unidades[s.unidad - 1], f = s.ficha && u.fichas.filter(function (x) { return x.numero === s.ficha; })[0];
    var dest = f && f.lista ? '#/ficha/' + f.numero : '#/unidad/' + s.unidad;
    h += '<section class="semana u' + s.unidad + '"><p class="cuando">' + (e.cuando === 'ahora' ? 'Esta semana' : 'Próxima clase') +
      ' <span>Semana ' + s.numero + ' · desde el ' + largo(s.lunes) + '</span></p><h1>' + esc(s.tema) + '</h1>' +
      '<a class="boton claro" href="' + dest + '">' + (f ? (f.lista ? 'Abrir la ficha ' + f.numero : 'Ver la unidad') : 'Repasar') + '</a>' +
      (curso.fechasConfirmadas ? '' : '<p class="orienta">Fechas orientativas. La fecha exacta está en Classroom.</p>') + '</section>';
  } else h += '<section class="semana u8"><p class="cuando">Ciclo ' + curso.ciclo + '</p><h1>Terminaron las clases</h1><p>El material sigue acá para repasar.</p><a class="boton claro" href="#/agenda">Ver cómo acreditar</a></section>';
  if (hayCache && !Descarga.estado.activo) h += '<a class="tira" href="#/descarga">' + ico('bajar') + '<span><strong>Todavía no descargaste el material</strong><small>Hacelo ahora para estudiar sin internet</small></span></a>';
  [1, 2].forEach(function (c) {
    h += '<h2>' + c + '.º cuatrimestre</h2><ul class="unidades">';
    curso.unidades.filter(function (u) { return u.cuatrimestre === c; }).forEach(function (u) {
      var hay = u.explicacion || u.fichas.some(function (f) { return f.lista; });
      h += '<li><a class="unidad u' + u.numero + '" href="#/unidad/' + u.numero + '"><span class="num">' + u.numero + '</span><span class="cuerpo"><strong>' + esc(u.titulo) + '</strong><small>Fichas ' +
        u.fichas[0].numero + ' a ' + u.fichas[u.fichas.length - 1].numero + (hay ? '' : ' · Próximamente') + '</small></span>' + bits(u.numero) + '</a></li>';
    });
    h += '</ul>';
  });
  h += '<p class="pie"><a href="#/ayuda">Dónde pedir ayuda</a><a href="#/instalar">Cómo instalar la app</a></p>';
  poner({ html: h, menu: '#/', clase: 'p-inicio' });
}

function unidad(n) {
  var u = curso.unidades[n - 1]; if (!u) return noEsta();
  var h = '<div class="tapa"><p>Unidad ' + n + '</p><h1>' + esc(u.titulo) + '</h1><p class="res">' + esc(u.resumen) + '</p></div>';
  if (u.ayuda) h += botonAyuda;
  h += '<h2>Para estudiar</h2><ul class="lista">' +
    (u.explicacion ? fila('#/unidad/' + n + '/explicacion', 'Explicación', 'El tema completo, para leer') : filaPronto('Explicación')) +
    (u.presentacion ? fila('#/presentacion/' + n, 'Presentación', u.presentacion + ' diapositivas') : filaPronto('Presentación')) + '</ul>' +
    '<h2>Fichas</h2><ul class="lista">' + u.fichas.map(function (f) {
      var a = 'Ficha ' + f.numero, b = esc(f.titulo);
      return f.lista ? fila('#/ficha/' + f.numero, a, b, f.evaluable ? chip('Se evalúa', 'ev') : '') : filaPronto(a, b + (f.evaluable ? ' · Se evalúa' : ''));
    }).join('') + '</ul><h2>Para practicar</h2><ul class="lista">' + filaPronto('Autoevaluación') + '</ul>';
  poner({ html: h, titulo: u.titulo, lugar: 'Unidad ' + n, unidad: n, volver: '#/', menu: '#/' });
}

function explicacion(n, sec) {
  return datos('unidad-' + n).then(function (d) {
    if (!d.explicacion) return unidad(n);
    var u = curso.unidades[n - 1], indice = '';
    poner({ html: '<article class="texto"><h1>' + esc(d.titulo) + '</h1><div id="ind"></div>' + d.explicacion + '</article>' +
      '<div class="sigue">' + (u.presentacion ? '<a class="boton" href="#/presentacion/' + n + '">Ver la presentación</a>' : '') + '<a class="boton suave" href="#/ficha/' + u.fichas[0].numero + '">Ir a la ficha ' + u.fichas[0].numero + '</a></div>',
      titulo: d.titulo, lugar: 'Explicación', unidad: n, volver: '#/unidad/' + n, menu: '#/' });
    var T = principal.querySelectorAll('article h2');
    [].forEach.call(T, function (t, i) { t.id = 's' + (i + 1); t.tabIndex = -1; indice += '<li><a href="#/unidad/' + n + '/explicacion/' + (i + 1) + '">' + t.innerHTML + '</a></li>'; });
    $('#ind').innerHTML = '<details class="indice"><summary>En esta explicación</summary><ol>' + indice + '</ol></details>';
    if (sec && T[sec - 1]) return T[sec - 1];
  });
}

function ficha(num) {
  var u = curso.unidades.filter(function (x) { return x.fichas.some(function (f) { return f.numero === num; }); })[0];
  if (!u) return noEsta();
  return datos('unidad-' + u.numero).then(function (d) {
    var f = d.fichas.filter(function (x) { return x.numero === num; })[0];
    if (!f.html) return unidad(u.numero);
    var sig = d.fichas.filter(function (x) { return x.numero === num + 1 && x.html; })[0];
    poner({ html: '<article class="texto ficha"><p class="sobre">Semana ' + f.semana + (f.evaluable ? ' ' + chip('Se evalúa', 'ev') : '') + '</p><h1>' + esc(f.titulo) + '</h1>' + f.html + '</article>' +
      '<div class="sigue">' + (sig ? '<a class="boton" href="#/ficha/' + sig.numero + '">Ficha ' + sig.numero + ': ' + esc(sig.titulo) + '</a>' : '') + '<a class="boton suave" href="#/unidad/' + u.numero + '/explicacion">Releer la explicación</a></div>',
      titulo: 'Ficha ' + num, lugar: 'Ficha ' + num, unidad: u.numero, volver: '#/unidad/' + u.numero, menu: '#/' });
  });
}

function presentacion(n) {
  return datos('unidad-' + n).then(function (d) {
    if (!d.presentacion) return unidad(n);
    var N = d.presentacion.length;
    poner({ html: '<h1 class="oculto">Presentación: ' + esc(d.titulo) + '</h1><div class="diapos" tabindex="0" role="region" aria-label="Diapositivas">' + d.presentacion.map(function (h, i) {
      return '<section class="diapo" aria-label="Diapositiva ' + (i + 1) + ' de ' + N + '"><div>' + h + '</div></section>';
    }).join('') + '</div><div class="mando"><button type="button" class="redondo" data-ir="-1" aria-label="Anterior">' + ico('volver') + '</button><span class="cuenta" aria-live="polite"></span><button type="button" class="redondo" data-ir="1" aria-label="Siguiente">' + ico('der') + '</button><i class="avance"></i></div>',
      titulo: 'Presentación', lugar: 'Presentación', unidad: n, volver: '#/unidad/' + n, clase: 'p-diapos' });
    var c = $('.diapos'), D = c.children, act = -1;
    var ver = function (i) {
      if (i === act) return; act = i;
      for (var k = 0; k < N; k++) {
        D[k].classList.toggle('viva', k === i);
        if (k === i) D[k].removeAttribute('inert'); else D[k].setAttribute('inert', '');
      }
      $('.cuenta').textContent = (i + 1) + ' de ' + N;
      $('.avance').style.width = (100 * (i + 1) / N) + '%';
      $('[data-ir="-1"]').disabled = i === 0; $('[data-ir="1"]').disabled = i === N - 1;
      guardar('diapo:' + n, i);
    };
    var ir = function (i, seco) {
      i = Math.max(0, Math.min(N - 1, i));
      if (seco) { c.style.scrollBehavior = 'auto'; c.scrollLeft = i * c.clientWidth; c.style.scrollBehavior = ''; ver(i); }
      else c.scrollLeft = i * c.clientWidth;
    };
    c.addEventListener('scroll', function () { if (c.clientWidth) ver(Math.round(c.scrollLeft / c.clientWidth)); }, { passive: true });
    [].forEach.call(document.querySelectorAll('[data-ir]'), function (b) { b.onclick = function () { ir(act + (+b.getAttribute('data-ir'))); }; });
    presentacion.tecla = function (e) {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { ir(act + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { ir(act - 1); e.preventDefault(); }
    };
    presentacion.girar = function () { ir(act, true); };
    ir(+traer('diapo:' + n) || 0, true);
  });
}
document.addEventListener('keydown', function (e) { if ($('.diapos') && presentacion.tecla) presentacion.tecla(e); });
window.addEventListener('resize', function () { if ($('.diapos') && presentacion.girar) presentacion.girar(); });

function buscar() {
  return datos('buscador').then(function (B) {
    poner({ html: '<h1>Buscar</h1><label class="oculto" for="q">Qué querés buscar</label><input id="q" type="search" placeholder="Por ejemplo: memoria RAM" autocomplete="off" enterkeyhint="search"><div id="res" aria-live="polite"></div>', titulo: 'Buscar', menu: '#/buscar' });
    var q = $('#q'), res = $('#res');
    B.textos.forEach(function (x) { x.n = x.n || sinTilde(x.t + ' ' + x.x); });
    B.glosario.forEach(function (g) { g.n = g.n || sinTilde(g.t + ' ' + g.d); });
    var def = function (g) { return '<div><dt>' + esc(g.t) + '</dt><dd>' + esc(g.d) + '</dd></div>'; };
    var pintar = function () {
      var t = sinTilde(q.value.trim()), P = t.split(/\s+/).filter(Boolean);
      guardar('busqueda', q.value);
      if (t.length < 2) { res.innerHTML = '<h2>Glosario</h2><dl class="glo">' + B.glosario.map(def).join('') + '</dl>'; return; }
      var va = function (x) { return P.every(function (p) { return x.n.indexOf(p) >= 0; }); };
      var tit = function (x) { return P.every(function (p) { return sinTilde(x.t).indexOf(p) >= 0; }) ? 0 : 1; };
      var G = B.glosario.filter(va).sort(function (a, b) { return tit(a) - tit(b); }), X = B.textos.filter(va).sort(function (a, b) { return tit(a) - tit(b); });
      if (!G.length && !X.length) { res.innerHTML = '<p class="vacio">No encontramos «' + esc(q.value.trim()) + '». Probá con una sola palabra o revisá cómo está escrita.</p>'; return; }
      res.innerHTML = (G.length ? '<h2>Glosario</h2><dl class="glo">' + G.slice(0, 5).map(def).join('') + '</dl>' : '') +
        (X.length ? '<h2>En el material</h2><ul class="lista">' + X.map(function (x) {
          var i = Math.max(0, sinTilde(x.x).indexOf(P[0]) - 40), corte = x.x.slice(i, i + 110);
          return '<li class="u' + x.u + '"><a class="fila" href="' + x.r + '"><span><small class="de">Unidad ' + x.u + '</small><strong>' + esc(x.t) + '</strong><small>' + (i ? '…' : '') + esc(corte) + '…</small></span>' + ico('der') + '</a></li>';
        }).join('') + '</ul>' : '');
    };
    q.value = volviendo ? traer('busqueda') || '' : '';
    q.oninput = pintar; pintar();
  });
}

function agenda() {
  var S = semanas(), hoy = new Date();
  var h = '<h1>Agenda</h1>' + (curso.fechasConfirmadas ? '' : '<aside class="nota"><strong>Fechas orientativas</strong><p>La fecha exacta de cada entrega está en Google Classroom.</p></aside>');
  [1, 2].forEach(function (c) {
    h += '<h2>Entregas del ' + c + '.º cuatrimestre</h2><ol class="entregas">' + curso.trabajos.filter(function (t) { return t.cuatrimestre === c; }).map(function (t) {
      var s = S.filter(function (x) { return x.cuatrimestre === c && x.numero === t.semana; })[0], fin = new Date(s.lunes); fin.setDate(fin.getDate() + 7);
      return '<li class="u' + s.unidad + (fin < hoy ? ' paso' : '') + '"><time><b>' + s.lunes.getDate() + '</b>' + MESES[s.lunes.getMonth()].slice(0, 3) + '</time><div><strong>' + t.numero + '. ' + esc(t.titulo) + '</strong><small>Semana ' + t.semana + ' · ' + esc(t.modalidad) + '</small><small>' + esc(t.entrega) + '</small></div></li>';
    }).join('') + '</ol>';
  });
  poner({ html: h + '<div class="texto">' + curso.agenda + '</div>', titulo: 'Agenda', menu: '#/agenda' });
}

function ayuda() {
  poner({ html: '<h1>Dónde pedir ayuda</h1><p class="bajada">Si algo que pasó en internet te hace sentir mal, no es tu culpa y no tenés que resolverlo por tu cuenta.</p>' +
    '<a class="llamar" href="tel:102">' + ico('tel') + '<span><b>Llamar al 102</b><small>Gratis y confidencial. Orientación para chicas, chicos y adolescentes.</small></span></a>' +
    '<a class="llamar segunda" href="tel:137">' + ico('tel') + '<span><b>Llamar al 137</b><small>Grooming, abuso o violencia familiar. Gratis, las 24 horas, en todo el país.</small></span></a>' +
    '<a class="llamar segunda" href="tel:911">' + ico('tel') + '<span><b>Llamar al 911</b><small>Si vos u otra persona están en peligro ahora.</small></span></a>' +
    '<div class="texto"><h2>También podés hablar con</h2><ul><li>Una persona adulta en la que confíes.</li><li>Tu docente o el equipo de orientación de la escuela.</li></ul>' +
    '<h2>Mientras tanto</h2><ul><li>No borres nada: los mensajes y las capturas sirven como prueba.</li><li>No respondas ni mandes más fotos o datos.</li><li>Bloqueá a la persona después de guardar las pruebas.</li><li>Si le pasa a alguien que conocés, no reenvíes el material. Acompañá y avisale a una persona adulta.</li></ul>' +
    '<p>Llamar no usa datos de internet. La app no registra si entraste a esta pantalla.</p></div>',
    titulo: 'Ayuda', lugar: 'Ayuda', volver: volverA(), clase: 'p-ayuda' });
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
    if (!instalada && !esIOS) h += '<p class="pie"><a href="#/instalar">Instalar la app en el celular</a></p>';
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
function bajar() {
  var era = Descarga.estado.activo && Descarga.estado.activo.huella;
  var fin = Descarga.empezar(avanzar);
  if (location.hash === '#/descarga') descarga(); else location.hash = '#/descarga';
  fin.then(function () {
    var a = Descarga.estado.activo;
    decir('');
    // Tras una actualización se recarga para usar la versión nueva completa.
    if (era && a && a.huella !== era) { location.hash = '#/descarga'; location.reload(); return; }
    cacheDatos = {};
    if (location.hash === '#/descarga') { descarga(); foco(); } else if (!Descarga.error) decir('Listo para usar sin internet.', '#/descarga', 'Ver');
    else decir('Se cortó la descarga.', '#/descarga', 'Seguir');
  });
}

function ajustes() {
  var t = document.documentElement.getAttribute('data-tema'), l = document.documentElement.getAttribute('data-letra') || 'normal';
  var op = function (g, v, x, on) { return '<label><input type="radio" name="' + g + '" value="' + v + '"' + (on ? ' checked' : '') + '><span>' + x + '</span></label>'; };
  poner({ html: '<h1>Ajustes</h1><fieldset><legend>Pantalla</legend>' + op('tema', 'claro', 'Clara', t === 'claro') + op('tema', 'oscuro', 'Oscura', t === 'oscuro') + '</fieldset>' +
    '<fieldset><legend>Tamaño de la letra</legend>' + op('letra', 'normal', 'Normal', l === 'normal') + op('letra', 'grande', 'Grande', l === 'grande') + op('letra', 'enorme', 'Muy grande', l === 'enorme') + '</fieldset>' +
    '<div class="texto"><h2>Tus datos</h2><p>La app no pide usuario, no tiene publicidad y no junta información sobre vos. Lo que elegís acá queda solo en este celular.</p></div><ul class="lista">' +
    fila('#/instalar', 'Cómo instalar la app') + fila('#/ayuda', 'Dónde pedir ayuda') + '</ul><p class="pie">Versión ' + esc(curso.version) + '</p>', titulo: 'Ajustes', lugar: 'Ajustes', volver: '#/' });
  [].forEach.call(principal.querySelectorAll('input'), function (i) {
    i.onchange = function () { document.documentElement.setAttribute('data-' + i.name, i.value); guardar(i.name, i.value); };
  });
}
function noEsta() { poner({ html: '<h1>No encontramos esa página</h1><a class="boton" href="#/">Ir al inicio</a>', titulo: 'No encontrada', volver: '#/' }); }

function decir(t, href, boton) {
  aviso.innerHTML = t ? '<p>' + esc(t) + (href ? ' <a href="' + href + '">' + boton + '</a>' : '') + '<button type="button" aria-label="Cerrar aviso">×</button></p>' : '';
  if (t) $('button', aviso).onclick = function () { aviso.innerHTML = ''; };
}

// ---------- Navegación ----------
var previa = '#/', alto = {}, actual = null, volviendo = false;
function volverA() { return previa !== '#/ayuda' ? previa : '#/'; }
window.addEventListener('popstate', function () { volviendo = true; });
document.addEventListener('click', function (e) {
  var t = e.target.closest ? e.target.closest('a,button') : null; if (!t) return;
  if (t.tagName === 'A') { volviendo = t.classList.contains('volver'); clicEnlace = true; if (t.hasAttribute('data-saltar')) { e.preventDefault(); principal.focus(); } }
  if (t.hasAttribute('data-bajar')) bajar();
  if (t.hasAttribute('data-revisar')) { t.disabled = true; Descarga.revisar().then(descarga); }
  if (t.hasAttribute('data-demo')) {
    var c = t.parentNode, on = c.classList.toggle('activo');
    t.setAttribute('aria-pressed', on); t.textContent = t.getAttribute(on ? 'data-demo' : 'data-inicio');
  }
});
var clicEnlace = false;
function foco() { var h = $('h1', principal); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function mostrar() {
  var ruta = location.hash || '#/', p = ruta.slice(2).split('/'), n = parseInt(p[1], 10);
  var atras = clicEnlace ? volviendo : true;
  if (actual !== null) { alto[actual] = window.pageYOffset; previa = actual; }
  volviendo = atras && actual !== null; clicEnlace = false;
  actual = ruta;
  var r;
  try {
    r = p[0] === '' ? inicio() : p[0] === 'unidad' ? (p[2] === 'explicacion' ? explicacion(n, +p[3]) : unidad(n)) : p[0] === 'ficha' ? ficha(n) : p[0] === 'presentacion' ? presentacion(n)
      : p[0] === 'buscar' ? buscar() : p[0] === 'agenda' ? agenda() : p[0] === 'ayuda' ? ayuda() : p[0] === 'instalar' ? instalar(PASOS[p[1]] && p[1]) : p[0] === 'descarga' ? descarga() : p[0] === 'ajustes' ? ajustes() : noEsta();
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
menu.innerHTML = [['#/', 'inicio', 'Inicio'], ['#/buscar', 'buscar', 'Buscar'], ['#/agenda', 'agenda', 'Agenda'], ['#/descarga', 'bajar', 'Sin conexión']].map(function (x) {
  return '<a href="' + x[0] + '">' + ico(x[1]) + '<span>' + x[2] + '</span></a>';
}).join('');
function controlar() {
  return Descarga.revisar().then(function () {
    var E = Descarga.estado;
    if (location.hash === '#/descarga' && !Descarga.bajando && !Descarga.error) descarga();
    else if (E.activo && E.nueva && !E.incompleta && !Descarga.bajando) decir('Hay material nuevo (' + peso(E.faltante) + ').', '#/descarga', 'Ver qué cambió');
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
