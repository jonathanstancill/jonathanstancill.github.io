/* Browser port of the logic in code/pressure_drop.py (original author: Jonathan Stancill).
   Browser port written with Claude's help. Same equations, same example defaults.
   Darcy-Weisbach straight pipe + 3K fitting loss, summed, converted with rho*g. */
(function () {
  "use strict";
  var G = 9.81;
  var ids = ["rho", "vel", "re", "f", "len", "id", "dn", "k1", "kinf", "kd", "count"];
  var defaults = { rho: 493, vel: 3, re: 306900, f: 0.018, len: 50, id: 0.1023, dn: 4, k1: 800, kinf: 0.056, kd: 3.9, count: 3 };
  var el = {};
  ids.forEach(function (k) { el[k] = document.getElementById(k); });
  var out = {};
  ["psi", "kpa", "hf", "hm", "k", "h", "pipe-pct", "fit-pct"].forEach(function (k) { out[k] = document.getElementById("out-" + k); });
  var barPipe = document.getElementById("bar-pipe"), barFit = document.getElementById("bar-fit");
  var err = document.getElementById("calc-err");

  function sDrop(f, L, D, V) { return f * (L / D) * ((V * V) / (2 * G)); }
  function fDrop(k1, kinf, kd, re, dn, V) {
    var K = k1 / re + kinf * (1 + kd / Math.pow(dn, 0.3));
    return { K: K, head: K * ((V * V) / (2 * G)) };
  }

  function read() {
    var v = {};
    for (var i = 0; i < ids.length; i++) {
      var k = ids[i], n = parseFloat(el[k].value);
      if (!isFinite(n)) return { error: "Enter a number in every field." };
      v[k] = n;
    }
    var positive = ["rho", "vel", "re", "f", "len", "id", "dn"];
    for (var j = 0; j < positive.length; j++) {
      if (v[positive[j]] <= 0) return { error: "Density, velocity, Reynolds number, friction factor, length and diameters must be greater than zero." };
    }
    if (v.k1 < 0 || v.kinf < 0 || v.kd < 0) return { error: "The 3K coefficients can't be negative." };
    if (v.count < 0 || Math.floor(v.count) !== v.count) return { error: "Enter a whole number of fittings, zero or more." };
    return { v: v };
  }

  function dash() { Object.keys(out).forEach(function (k) { out[k].textContent = "\u2014"; }); }

  function update() {
    var r = read();
    if (r.error) { err.textContent = r.error; dash(); barPipe.style.width = "0"; barFit.style.width = "0"; return; }
    err.textContent = "";
    var v = r.v;
    var hf = sDrop(v.f, v.len, v.id, v.vel);
    var fit = fDrop(v.k1, v.kinf, v.kd, v.re, v.dn, v.vel);
    var hm = fit.head * v.count;
    var h = hf + hm;
    var dp = v.rho * G * h;
    var pipePct = (hf / h) * 100, fitPct = (hm / h) * 100;
    out.psi.textContent = (dp / 6895.76).toFixed(4);
    out.kpa.textContent = (dp / 1000).toFixed(2);
    out.hf.textContent = hf.toFixed(3);
    out.hm.textContent = hm.toFixed(3);
    out.k.textContent = fit.K.toFixed(4);
    out.h.textContent = h.toFixed(3);
    out["pipe-pct"].textContent = pipePct.toFixed(1);
    out["fit-pct"].textContent = fitPct.toFixed(1);
    barPipe.style.width = pipePct + "%";
    barFit.style.width = fitPct + "%";
  }

  ids.forEach(function (k) { el[k].addEventListener("input", update); });
  document.getElementById("reset").addEventListener("click", function () {
    ids.forEach(function (k) { el[k].value = defaults[k]; });
    update();
  });
  update();
})();
