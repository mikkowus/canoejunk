// Close the Pages dropdown when tapping outside it or pressing Escape
document.addEventListener('click', function (e) {
  document.querySelectorAll('details.menu[open]').forEach(function (d) {
    if (!d.contains(e.target)) d.removeAttribute('open');
  });
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    document.querySelectorAll('details.menu[open]').forEach(function (d) { d.removeAttribute('open'); });
  }
});
