
function loadGage(id, site, good, ok) {
  var el = document.getElementById(id);
  if (!el) return;
  fetch('https://waterservices.usgs.gov/nwis/iv/?format=json&sites=' + site + '&parameterCd=00065')
    .then(function(r){ return r.json(); })
    .then(function(d){
      try {
        var vals = d.value.timeSeries[0].values[0].value;
        var last = vals[vals.length - 1];
        var v = parseFloat(last.value);
        var when = new Date(last.dateTime).toLocaleString();
        var style = '';
        if (good !== null && good !== undefined) {
          var c = v >= good ? 'var(--good)' : (v >= ok ? 'var(--ok)' : 'var(--bad)');
          style = ' style="color:' + c + '"';
        }
        el.innerHTML = '<span' + style + '>Gage height: <strong>' + v.toFixed(2) + ' ft</strong></span><br><small>as of ' + when + '</small>';
      } catch(e) { el.textContent = 'No data available'; }
    })
    .catch(function(){ el.textContent = 'Could not load gage data'; });
}
