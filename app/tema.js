// Aplica los colores y el tamaño de letra antes de dibujar la pantalla.
(function () {
  var d = document.documentElement, t = null, l = null;
  try { t = localStorage.getItem('ntic:tema'); l = localStorage.getItem('ntic:letra'); } catch (e) {}
  d.setAttribute('data-tema', t === 'oscuro' ? 'oscuro' : 'claro');
  if (l) d.setAttribute('data-letra', l);
})();
