// Aplica modo oscuro y tamaño de letra antes de dibujar la pantalla.
(function () {
  var d = document.documentElement, t = null, l = null;
  try { t = localStorage.getItem('ntic:tema'); l = localStorage.getItem('ntic:letra'); } catch (e) {}
  var oscuro = t ? t === 'oscuro' : window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
  d.setAttribute('data-tema', oscuro ? 'oscuro' : 'claro');
  if (l) d.setAttribute('data-letra', l);
})();
