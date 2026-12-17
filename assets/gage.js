// Live USGS gage readings and graphs for CanoeJunk.
// Data comes straight from the USGS instantaneous-values service in the browser.

var USGS_IV = 'https://waterservices.usgs.gov/nwis/iv/?format=json&siteStatus=all';

function usgsPage(site, parm) {
  return 'https://waterdata.usgs.gov/monitoring-location/USGS-' + site + '/#parameterCode=' + (parm || '00065') + '&period=P7D';
}

// Show the latest reading.
// good/ok colour the number: >= good is green, >= ok is amber, below ok is red.
// parm is the USGS parameter code (default 00065, gage height); label names the reading.
function loadGage(id, site, good, ok, parm, label) {
  var el = document.getElementById(id);
  if (!el) return;
  fetch(USGS_IV + '&sites=' + site + '&parameterCd=' + (parm || '00065'))
    .then(function (r) { return r.json(); })
    .then(function (d) {
      try {
        var vals = d.value.timeSeries[0].values[0].value;
        var last = vals[vals.length - 1];
        var v = parseFloat(last.value);
        if (isNaN(v) || v <= -999) throw new Error('no value');
        var when = new Date(last.dateTime).toLocaleString();
        var cls = '';
        if (good !== null && good !== undefined) {
          cls = v >= good ? ' good' : (v >= ok ? ' ok' : ' bad');
        }
        el.innerHTML = '<span class="reading' + cls + '">' + (label || 'Gage height') + ': <strong>' +
          v.toFixed(2) + ' ft</strong></span><br><small>as of ' + when + '</small>';
      } catch (e) {
        el.innerHTML = 'No recent data. <a href="' + usgsPage(site, parm) + '">See it on USGS</a>';
      }
    })
    .catch(function () {
      el.innerHTML = 'Could not load gage data. <a href="' + usgsPage(site, parm) + '">See it on USGS</a>';
    });
}

// Draw a graph of the last few days from live USGS data.
// (USGS shut down its old graph images, so the graphs are drawn here instead.)
// good/ok shade the "good" band; parm is the USGS parameter code (default 00065).
function loadGraph(id, site, days, good, ok, parm) {
  var el = document.getElementById(id);
  if (!el) return;
  days = days || 7;
  var mlp = usgsPage(site, parm);
  var fail = function (msg) {
    el.innerHTML = '<p class="graph-msg">' + msg + ' <a href="' + mlp + '">See it on USGS</a></p>';
  };
  fetch(USGS_IV + '&sites=' + site + '&parameterCd=' + (parm || '00065') + '&period=P' + days + 'D')
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var raw;
      try { raw = d.value.timeSeries[0].values[0].value; } catch (e) { raw = []; }
      var pts = [];
      raw.forEach(function (p) {
        var v = parseFloat(p.value), t = new Date(p.dateTime).getTime();
        if (!isNaN(v) && v > -999 && !isNaN(t)) pts.push([t, v]);
      });
      if (pts.length < 2) return fail('No recent data.');

      var W = 600, H = 300, L = 50, R = 12, T = 14, B = 30;
      var t0 = pts[0][0], t1 = pts[pts.length - 1][0];
      var lo = Infinity, hi = -Infinity;
      pts.forEach(function (p) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); });
      if (good != null) { lo = Math.min(lo, ok); hi = Math.max(hi, good); }
      var pad = Math.max((hi - lo) * 0.12, 0.2);
      lo -= pad; hi += pad;
      var x = function (t) { return L + (t - t0) / (t1 - t0) * (W - L - R); };
      var y = function (v) { return T + (hi - v) / (hi - lo) * (H - T - B); };

      var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Last ' + days + ' days of readings">';
      if (good != null) {
        s += '<rect class="g-band" x="' + L + '" y="' + y(Math.max(good, ok)) + '" width="' + (W - L - R) +
             '" height="' + (y(ok) - y(Math.max(good, ok))) + '"/>';
      }
      var step = niceStep((hi - lo) / 5);
      for (var v = Math.ceil(lo / step) * step; v <= hi; v += step) {
        s += '<line class="g-grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>';
        s += '<text class="g-lab" x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + (+v.toFixed(2)) + '</text>';
      }
      var dd = new Date(t0); dd.setHours(24, 0, 0, 0);
      for (; dd.getTime() < t1; dd.setDate(dd.getDate() + 1)) {
        var xx = x(dd.getTime());
        s += '<line class="g-grid" x1="' + xx + '" x2="' + xx + '" y1="' + T + '" y2="' + (H - B) + '"/>';
        s += '<text class="g-lab" x="' + xx + '" y="' + (H - 10) + '" text-anchor="middle">' +
             dd.toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' }) + '</text>';
      }
      var line = pts.map(function (p) { return x(p[0]).toFixed(1) + ',' + y(p[1]).toFixed(1); }).join(' ');
      s += '<polyline class="g-line" points="' + line + '"/>';
      var last = pts[pts.length - 1];
      s += '<circle class="g-dot" cx="' + x(last[0]) + '" cy="' + y(last[1]) + '" r="4"/>';
      s += '<text class="g-lab" x="8" y="' + (T + 2) + '">ft</text>';
      s += '</svg>';
      s += '<p class="graph-msg">Last ' + days + ' days · now ' + last[1].toFixed(2) + ' ft' +
           (good != null ? ' · shaded band = ' + ok + '–' + good + ' ft' : '') +
           ' · <a href="' + mlp + '">USGS page</a></p>';
      el.innerHTML = s;
    })
    .catch(function () { fail('Could not load graph.'); });
}

function niceStep(raw) {
  var p = Math.pow(10, Math.floor(Math.log10(raw)));
  var n = raw / p;
  return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * p;
}
