/* Home hero: the fractal, drawn live (idea 02, Taciano 26 Dec 2026).
   It is the same figure as the three still images: a Clifford attractor, x' = sin(a y) + c cos(a x), y' = sin(b x) + d cos(b y),
   shown as a density picture with the same palette and the same framing (tooling: design/round7/tooling/at.c).
   This file runs in a worker and paints an OffscreenCanvas, so the page's own thread does no work for it.
   Messages in: {init, canvas, w, h} once; {run: true|false}; {ptr: [x, y]} with the pointer across the hero, -0.5 to 0.5.
   Message out: {ready: true} when the first full picture is on the canvas. */
'use strict';

/* The four numbers walk one closed loop, once every PERIOD seconds (twenty minutes: "very slowly"). The picture on screen is the sum of
   the last few seconds of points, so a slow walk is also what keeps the curves thin; a faster one smears them.
   The loop and the pointer's reach were checked offline: on it the figure stays a full orb. F0 is the point nearest the poster image. */
var C = [1.52, -1.76, 1.64, 0.91], R = [0.035, 0.03, 0.035, 0.03], F0 = 3.543, PERIOD = 1200;
var PTR = 0.02;            // how far the pointer may bend a and d
var JIT = 0.004;           // used only for a moment when the figure starts to lock into a thin repeating orbit (see tick): the numbers are nudged by up to this much to shake it loose
var SC = 0.19, OX = 1.05, OY = -0.15;   // framing, fitted to the poster (scale as a share of the height, offsets in the figure's own units)
var GAM = 1.6, EXPO = 80;   // tone curve; EXPO stands in for the far larger number of points the stills were drawn with
var FPS = 10, DECAY = 0.975, SUB = 6;
var LEVEL = 686;          // the tone scale is this many times the picture's average count: the ratio the still images have between their brightest point and their average
var STOPS = [[0, 5, 13, 22], [0.18, 7, 30, 44], [0.42, 12, 66, 74], [0.66, 36, 128, 116], [0.86, 120, 204, 172], [1, 226, 244, 232]];

var NT = 8192, I2P = 1 / (2 * Math.PI), ST = new Float32Array(NT + 2);
for (var i = 0; i < NT + 2; i++) ST[i] = Math.sin((i / NT) * 2 * Math.PI);

var ctx = null, W = 0, H = 0, img = null, out = null, acc = null;
var LN = 4096, lut = new Uint32Array(LN), lutMx = 0, mxs = 0, BG = 0;
var x = 0.1, y = 0.1, tx = 0, ty = 0, qx = 0, qy = 0, clock = 0, last = 0, on = false, timer = 0, N = 130000, ready = false;
var dbg = false, dbgN = 0, tPut = 0, kick = 0, mean = 0;
var seed = 20261226;
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; }

function colour(t) {
  if (t < 0) t = 0; if (t > 1) t = 1;
  for (var k = 0; k < 5; k++) if (t <= STOPS[k + 1][0]) {
    var u = (t - STOPS[k][0]) / (STOPS[k + 1][0] - STOPS[k][0]), s = STOPS[k], e = STOPS[k + 1];
    var r = Math.round(s[1] + u * (e[1] - s[1])), g = Math.round(s[2] + u * (e[2] - s[2])), b = Math.round(s[3] + u * (e[3] - s[3]));
    return (255 << 24 | b << 16 | g << 8 | r) >>> 0;
  }
  return 0xffe8f4e2;
}
/* The table is indexed by the square root of the count, so the faint edges keep fine steps */
function buildLut(mx) {
  var lm = Math.log(1 + EXPO * mx), top = Math.sqrt(mx * 1.3), q = top / (LN - 1);
  for (var j = 0; j < LN; j++) { var v = j * q; v *= v; lut[j] = colour(Math.pow(Math.log(1 + EXPO * v) / lm, GAM)); }
  lutMx = mx;
}

function run(n, a, b, c, d) {
  var S = SC * H, cx = W * 0.5 + OX * S, cy = H * 0.5 + OY * S, Wm = W - 1, Hm = H - 1, X = x, Y = y, A = acc, T = ST;
  var ka = a * I2P, kb = b * I2P;
  for (var k = 0; k < n; k++) {
    var u = ka * Y; u -= Math.floor(u); var f = u * NT, i = f | 0; var s1 = T[i] + (T[i + 1] - T[i]) * (f - i);
    u = ka * X + 0.25; u -= Math.floor(u); f = u * NT; i = f | 0; var c1 = T[i] + (T[i + 1] - T[i]) * (f - i);
    u = kb * X; u -= Math.floor(u); f = u * NT; i = f | 0; var s2 = T[i] + (T[i + 1] - T[i]) * (f - i);
    u = kb * Y + 0.25; u -= Math.floor(u); f = u * NT; i = f | 0; var c2 = T[i] + (T[i + 1] - T[i]) * (f - i);
    X = s1 + c * c1; Y = s2 + d * c2;
    var fx = cx + X * S, fy = cy + Y * S, ix = fx | 0, iy = fy | 0;
    if (ix >= 0 && ix < Wm && iy >= 0 && iy < Hm) {
      var ux = fx - ix, uy = fy - iy, p = iy * W + ix;
      A[p] += (1 - ux) * (1 - uy); A[p + 1] += ux * (1 - uy); A[p + W] += (1 - ux) * uy; A[p + W + 1] += ux * uy;
    }
  }
  x = X; y = Y;
}
function step(n) {
  var f = F0 + (2 * Math.PI * clock) / PERIOD;
  var a = C[0] + R[0] * Math.cos(f) + 2 * PTR * qx, b = C[1] + R[1] * Math.sin(f), c = C[2] + R[2] * Math.cos(f + 1), d = C[3] + R[3] * Math.sin(f + 2) + 2 * PTR * qy;
  var each = (n / SUB) | 0;
  var j = kick > 0 ? JIT : 0;
  for (var r = 0; r < SUB; r++) run(each, a + j * rnd(), b + j * rnd(), c + j * rnd(), d + j * rnd());
}
/* One pass: fade what is there, find the brightest point, and paint */
function present(fade) {
  var A = acc, O = out, L = lut, n = W * H, m = 0, sum = 0, top = LN - 1, q = top / Math.sqrt(lutMx * 1.3), bg = BG;
  for (var i = 0; i < n; i++) {
    var v = A[i];
    if (v > 0) {
      if (fade) { v *= DECAY; if (v < 0.002) v = 0; A[i] = v; }
      if (v > m) m = v; sum += v;
      var j = (Math.sqrt(v) * q) | 0; O[i] = L[j > top ? top : j];
    } else O[i] = bg;
  }
  var tp = performance.now(); ctx.putImageData(img, 0, 0); tPut = performance.now() - tp;
  mean = sum / n;
  return m;
}
function tick() {
  timer = 0;
  if (!on || !ctx) return;
  var now = performance.now(), dt = Math.min(0.25, (now - last) / 1000); last = now; clock += dt;
  var k = 1 - Math.exp(-dt / 1.4); qx += (tx - qx) * k; qy += (ty - qy) * k;
  step(N); var ti = performance.now() - now;
  var m = present(true);
  /* The tone scale follows the picture's average, not its brightest point: while the figure is changing its sharpest lines
     smear and lose their peak, and a scale tied to the peak would then brighten everything else.
     A point far brighter than the scale means the figure is collapsing onto a short orbit: nudge the numbers for a second to leave it. */
  var ref = LEVEL * mean;
  if (m > ref * 4) kick = FPS; else if (kick > 0) kick--;
  mxs += (ref - mxs) * 0.1;
  if (Math.abs(mxs - lutMx) > lutMx * 0.02) buildLut(mxs);
  var cost = performance.now() - now;
  if (dbg && ++dbgN % 12 === 0) postMessage({ stats: { iter: Math.round(ti * 10) / 10, put: Math.round(tPut * 10) / 10, cost: Math.round(cost * 10) / 10, n: N, mx: Math.round(mxs), clock: Math.round(clock), kick: kick } });
  if (cost > 20 && N > 80000) N = (N * 0.92) | 0; else if (cost < 12 && N < 160000) N = (N * 1.05) | 0;   // keep one frame's work near 13 ms

  timer = setTimeout(tick, Math.max(8, 1000 / FPS - cost));
}
/* Before the first frame is shown, fill the picture to the level it will hold, in short slices */
function warm(left) {
  if (!ctx) return;
  var n = Math.min(left, 400000); step(n); clock += 0.02;
  if (left - n > 0) { setTimeout(function () { warm(left - n); }, 0); return; }
  var sum = 0; for (var i = 0, t = W * H; i < t; i++) sum += acc[i];
  mxs = (LEVEL * sum) / (W * H) || 1; buildLut(mxs); present(false); clock = 0;
  ready = true; postMessage({ ready: true });
  if (on && !timer) { last = performance.now(); timer = setTimeout(tick, 1000 / FPS); }
}

onmessage = function (e) {
  var d = e.data;
  if (d.init) {
    W = d.w; H = d.h; ctx = d.canvas.getContext('2d', { alpha: false });
    if (!ctx) { postMessage({ failed: true }); return; }
    img = ctx.createImageData(W, H); out = new Uint32Array(img.data.buffer); acc = new Float32Array(W * H);
    BG = colour(0); out.fill(BG);
    if (d.gam) GAM = d.gam; if (d.expo) EXPO = d.expo; if (d.period) PERIOD = d.period; dbg = !!d.debug;
    warm(Math.round(N / (1 - DECAY)));
  } else if ('run' in d) {
    on = !!d.run;
    if (on && ready && !timer) { last = performance.now(); timer = setTimeout(tick, 0); }
    if (!on && timer) { clearTimeout(timer); timer = 0; }
  } else if (d.ptr) { tx = d.ptr[0]; ty = d.ptr[1]; }
};
