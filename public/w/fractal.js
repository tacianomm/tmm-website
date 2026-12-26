/* Home hero: the fractal, drawn by code in a worker, so the page's own thread does none of it. There is no image file.
   Clifford attractor: x' = sin(a y) + c cos(a x), y' = sin(b x) + d cos(b y); millions of points add up to light.
   Both axes are stretched to the same length, which makes the figure round, so CSS can spin the canvas (src/styles/hero.css).
   In:  {canvas, size, lines, live} once; {run: bool}; {ptr: [x, y]}, the pointer across the hero, -0.5 to 0.5.   Out: {ready: true} once it can be shown.
   With live false (phones, reduced motion) it is drawn once and the worker closes. */
'use strict';
// The four numbers walk one closed loop every PERIOD seconds, so the figure slowly changes shape. F0: where the loop starts.
var C = [1.52, -1.76, 1.64, 0.91], R = [0.035, 0.03, 0.035, 0.03], F0 = 5.637, PERIOD = 1200, PTR = 0.02;
var FPS = 6, DECAY = 0.975, POINTS = 130000, GAM = 1.5, EXPO = 80, LEVEL = 560;
var STOPS = [[0, 5, 13, 22], [0.18, 7, 30, 44], [0.42, 12, 66, 74], [0.66, 36, 128, 116], [0.86, 120, 204, 172], [1, 226, 244, 232]], GROUND = [6, 17, 28];
var NT = 8192, ST = new Float32Array(NT + 2), LN = 4096, lut = new Uint32Array(LN), lutTop = 0, i;
for (i = 0; i < NT + 2; i++) ST[i] = Math.sin((i / NT) * 2 * Math.PI);
var g, S = 0, img, out, acc, web, live = false, on = false, ready = false, grown = false, timer = 0, last = 0, clock = 0, x = 0.1, y = 0.1, px = 0, py = 0, qx = 0, qy = 0;

function colour(t) {                       // the ground colour becomes transparency, so the page shows through
  t = Math.min(1, Math.max(0, t)); var k = 0; while (k < 4 && t > STOPS[k + 1][0]) k++;
  var a = STOPS[k], b = STOPS[k + 1], u = (t - a[0]) / (b[0] - a[0]), o = Math.min(1, t / 0.34), c = [0, 0, 0];
  for (var j = 0; j < 3; j++) { var v = a[j + 1] + u * (b[j + 1] - a[j + 1]); c[j] = o > 0.004 ? Math.min(255, Math.max(0, (v - (1 - o) * GROUND[j]) / o)) : 0; }
  return ((o * 255) << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
}
function tone(top) {                       // indexed by the square root of the light, so faint edges keep fine steps
  var lm = Math.log(1 + EXPO * top), q = Math.sqrt(top * 1.3) / (LN - 1);
  for (var j = 0; j < LN; j++) lut[j] = colour(Math.pow(Math.log(1 + EXPO * j * q * j * q) / lm, GAM));
  lutTop = top;
}
function walk(n) {
  var f = F0 + (2 * Math.PI * clock) / PERIOD, a = C[0] + R[0] * Math.cos(f) + 2 * PTR * qx, b = C[1] + R[1] * Math.sin(f), c = C[2] + R[2] * Math.cos(f + 1), d = C[3] + R[3] * Math.sin(f + 2) + 2 * PTR * qy;
  var I = NT / (2 * Math.PI), O = 65536, Q = NT / 4, M = NT - 1, ka = a * I, kb = b * I, A = acc, T = ST, X = x, Y = y, W = S, m = S / 2, sx = (S * 0.495) / (1 + c), sy = (S * 0.495) / (1 + d);
  for (var k = 0; k < n; k++) {             // sines from the table, read between two entries: rounding to one entry would put the points on a coarse grid
    var h = ka * Y + O, j = h | 0, r = h - j; j &= M; var s1 = T[j] + (T[j + 1] - T[j]) * r;
    h = ka * X + O + Q; j = h | 0; r = h - j; j &= M; var c1 = T[j] + (T[j + 1] - T[j]) * r;
    h = kb * X + O; j = h | 0; r = h - j; j &= M; var s2 = T[j] + (T[j + 1] - T[j]) * r;
    h = kb * Y + O + Q; j = h | 0; r = h - j; j &= M; var c2 = T[j] + (T[j + 1] - T[j]) * r;
    X = s1 + c * c1; Y = s2 + d * c2;
    var fx = m + X * sx, fy = m + Y * sy, ix = fx | 0, iy = fy | 0, u = fx - ix, w = fy - iy, p = iy * W + ix;
    A[p] += (1 - u) * (1 - w); A[p + 1] += u * (1 - w); A[p + W] += (1 - u) * w; A[p + W + 1] += u * w;
  }
  x = X + 1e-7 * (Math.random() - 0.5); y = Y;   // a nudge, so the walk never falls into a short repeating path
}
function paint(fade) {
  var A = acc, O = out, L = lut, n = S * S, sum = 0, top = LN - 1, q = top / Math.sqrt(lutTop * 1.3);
  for (var j = 0; j < n; j++) {
    var v = A[j];
    if (v > 0) { if (fade) A[j] = v = v < 0.002 ? 0 : v * DECAY; sum += v; var h = (Math.sqrt(v) * q) | 0; O[j] = L[h > top ? top : h]; } else O[j] = 0;
  }
  g.putImageData(img, 0, 0);
  if (web) { g.strokeStyle = 'rgba(159,229,204,.24)'; g.lineWidth = S / 1000; g.stroke(web); }   // thin lines between neighbouring photos
  return LEVEL * (sum / n);
}
function tick() {
  timer = 0; if (!on) return;
  var now = performance.now(), dt = Math.min(0.4, (now - last) / 1000), k = 1 - Math.exp(-dt / 1.4); last = now; clock += dt;
  qx += (px - qx) * k; qy += (py - qy) * k;
  walk(POINTS); var top = paint(true); if (Math.abs(top - lutTop) > lutTop * 0.03) tone(lutTop + (top - lutTop) * 0.3);
  timer = setTimeout(tick, Math.max(20, 1000 / FPS - (performance.now() - now)));
}
function start() { if (live && on && grown && !timer) { last = performance.now(); timer = setTimeout(tick, 0); } }
function grow(left) {                 // the first picture, built up in view from the first few hundred thousand points
  walk(400000); left -= 400000;
  var sum = 0; for (var j = 0; j < S * S; j++) sum += acc[j];
  tone((LEVEL * sum) / (S * S)); paint(false);
  if (!ready) { ready = true; postMessage({ ready: true }); }
  if (left > 0) setTimeout(grow, 0, left); else if (live) { grown = true; start(); } else { acc = out = img = null; close(); }
}
onmessage = function (e) {
  var d = e.data;
  if (d.canvas) {
    S = d.size; live = d.live; g = d.canvas.getContext('2d'); if (!g) return close();
    img = g.createImageData(S, S); out = new Uint32Array(img.data.buffer); acc = new Float32Array(S * S + S + 2);
    if (d.lines) { web = new Path2D(); d.lines.forEach(function (l) { web.moveTo(l[0] * S, l[1] * S); web.lineTo(l[2] * S, l[3] * S); }); }
    grow(POINTS / (1 - DECAY));
  } else if ('run' in d) { on = d.run; if (on) start(); else if (timer) { clearTimeout(timer); timer = 0; } } else if (d.ptr) { px = d.ptr[0]; py = d.ptr[1]; }
};
