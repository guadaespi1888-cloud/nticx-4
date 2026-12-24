// Página de rescate: trae la última versión completa y después abre el campus.
// Igual que en la app, la versión nueva se activa solo cuando está todo guardado.
(async function () {
  var R = new URL('./', location.href).href, $ = function (i) { return document.getElementById(i); };
  var destino = /^#\/[a-z0-9\/]*$/.test(location.hash) ? location.hash : '#/';
  var clave = function (a) { return R + a.u + '?v=' + a.h; };
  try {
    var m = await (await fetch(R + 'descarga.json?t=' + Date.now(), { cache: 'no-store' })).json(), activo = null, est, c;
    if ('caches' in window) {
      est = await caches.open('ntic-estado'); c = await caches.open('ntic-archivos');
      var r = await est.match(R + '__activo'); activo = r ? await r.json() : null;
    }
    for (var i = 0; i < m.archivos.length; i++) {
      var a = m.archivos[i];
      if (activo) {
        if (!(await c.match(clave(a)))) {
          var x = await fetch(clave(a), { cache: 'no-store' }); if (!x.ok) throw new Error('red');
          var b = await x.arrayBuffer(), h = new Uint8Array(await crypto.subtle.digest('SHA-256', b)), t = '';
          for (var k = 0; k < h.length; k++) t += ('0' + h[k].toString(16)).slice(-2);
          if (t !== a.h) throw new Error('cambio');
          await c.put(clave(a), new Response(b, { headers: { 'Content-Type': x.headers.get('Content-Type') || 'application/octet-stream' } }));
        }
      } else { var y = await fetch(R + a.u, { cache: 'reload' }); if (!y.ok) throw new Error('red'); }
      $('p').value = (i + 1) / m.archivos.length;
    }
    if (activo) { m.bajada = new Date().toISOString(); await est.put(R + '__activo', new Response(JSON.stringify(m))); }
    location.replace(R + destino);
  } catch (e) {
    $('t').textContent = 'No se pudo actualizar'; $('p').hidden = true;
    $('d').innerHTML = 'Fijate si tenés internet y volvé a intentar. Lo que ya tenías sigue guardado.<br><a href="">Volver a intentar</a>';
    document.querySelector('a').onclick = function (ev) { ev.preventDefault(); location.reload(); };
  }
})();
