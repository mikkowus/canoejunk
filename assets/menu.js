// Phone menu: the page list slides in from the left.
(function () {
  var btn = document.getElementById('menu-toggle');
  var scrim = document.getElementById('scrim');
  if (!btn) return;
  function setOpen(open) {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.innerHTML = open ? '&times;' : '&#9776;';
  }
  btn.addEventListener('click', function () {
    setOpen(!document.body.classList.contains('menu-open'));
  });
  if (scrim) scrim.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });
})();
