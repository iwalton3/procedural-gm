// The innermost loops of the engine, for WebAssembly. Each does exactly what the JavaScript beside its call in src/ does, which stays as the reference and for browsers without
// SIMD. tools/kernels.sh compiles this into src/kernels.js. No libc, no memory of its own: fast.js says where everything is.
#include <wasm_simd128.h>
#define E(n) __attribute__((export_name(#n)))
typedef v128_t V;
/* sine and cosine of a whole turn times x, to about 1e-11 */
static inline void turn(double x, double *s, double *c) {
  x -= __builtin_floor(x + .5); double q = __builtin_floor(x * 4 + .5), t = (x - q * .25) * 6.283185307179586, u = t * t;
  double a = t * (1 + u * (-1. / 6 + u * (1. / 120 + u * (-1. / 5040 + u * (1. / 362880 - u / 39916800.))))), b = 1 + u * (-.5 + u * (1. / 24 + u * (-1. / 720 + u * (1. / 40320 + u * (-1. / 3628800 + u / 479001600.)))));
  switch ((int)q & 3) { case 0: *s = a; *c = b; break; case 1: *s = b; *c = -a; break; case 2: *s = -a; *c = -b; break; default: *s = -b; *c = a; }
}
/* one harmonic of a soloist: its phase and strength are given every 64 samples */
E(partial) void partial(float *l, float *r, const double *ph, const float *amp, int K, int n, double h, double start, float gl, float gr, float ct, float st) {
  V vl = wasm_f32x4_splat(gl), ra = wasm_f32x4_splat(ct * gr), rb = wasm_f32x4_splat(st * gr);
  for (int k = 0; k < K; k++) { float a = amp[k], da = (amp[k + 1] - a) / 64; if (a < 1e-7f && da <= 0) continue; double p = ph[k] * h + start, w = (ph[k + 1] - ph[k]) * h / 64, s0, c0, s, c, s4, c4; float S[4], C[4];
    turn(p, &s0, &c0); turn(w, &s, &c); double x = s0, y = c0; for (int j = 0; j < 4; j++) { S[j] = x; C[j] = y; double z = y * c - x * s; x = x * c + y * s; y = z; } turn(w * 4, &s4, &c4);
    V vs = wasm_v128_load(S), vc = wasm_v128_load(C), a4 = wasm_f32x4_make(a, a + da, a + 2 * da, a + 3 * da), d4 = wasm_f32x4_splat(4 * da), sw = wasm_f32x4_splat(s4), cw = wasm_f32x4_splat(c4); int i = k * 64, end = i + 64 < n ? i + 64 : n;
    for (; i < end; i += 4) { V sa = wasm_f32x4_mul(vs, a4), ca = wasm_f32x4_mul(vc, a4); wasm_v128_store(l + i, wasm_f32x4_add(wasm_v128_load(l + i), wasm_f32x4_mul(sa, vl))); wasm_v128_store(r + i, wasm_f32x4_add(wasm_v128_load(r + i), wasm_f32x4_add(wasm_f32x4_mul(sa, ra), wasm_f32x4_mul(ca, rb))));
      V t = wasm_f32x4_sub(wasm_f32x4_mul(vc, cw), wasm_f32x4_mul(vs, sw)); vs = wasm_f32x4_add(wasm_f32x4_mul(vs, cw), wasm_f32x4_mul(vc, sw)); vc = t; a4 = wasm_f32x4_add(a4, d4); } }
}
/* one voice of a pad: 6 slow sines move its pitch, 2 its strength. rot: sin, cos, sin of the step, cos of the step, depth, eight of each */
E(pad) void pad(float *l, float *r, const float *full, const float *dull, double *rot, const float *env, int first, int A, int n, double p0, double step, float gl, float gr) {
  V s[4], c[4], sw[4], cw[4], d[4]; for (int j = 0; j < 4; j++) { s[j] = wasm_v128_load(rot + 2 * j); c[j] = wasm_v128_load(rot + 8 + 2 * j); sw[j] = wasm_v128_load(rot + 16 + 2 * j); cw[j] = wasm_v128_load(rot + 24 + 2 * j); d[j] = wasm_v128_load(rot + 32 + 2 * j); }
  for (int i = first; i < n; i++) {
    V u = wasm_f64x2_add(wasm_f64x2_add(wasm_f64x2_mul(s[0], d[0]), wasm_f64x2_mul(s[1], d[1])), wasm_f64x2_mul(s[2], d[2])), m2 = wasm_f64x2_mul(s[3], d[3]);
    double p = p0 + step * i + wasm_f64x2_extract_lane(u, 0) + wasm_f64x2_extract_lane(u, 1); float m = 1 + wasm_f64x2_extract_lane(m2, 0) + wasm_f64x2_extract_lane(m2, 1);
    for (int j = 0; j < 4; j++) { V x = s[j]; s[j] = wasm_f64x2_add(wasm_f64x2_mul(x, cw[j]), wasm_f64x2_mul(c[j], sw[j])); c[j] = wasm_f64x2_sub(wasm_f64x2_mul(c[j], cw[j]), wasm_f64x2_mul(x, sw[j])); }
    p = (p - __builtin_floor(p)) * 2048; int q = (int)p; float f = p - q, y = full[q] + (full[q + 1] - full[q]) * f; if (i < A) { float e = env[i], b = e * e; y = (y * b + (dull[q] + (dull[q + 1] - dull[q]) * f) * (1 - b)) * e; } y *= m; l[i] += y * gl; r[i] += y * gr; }
}
/* one decaying sine */
E(ring) void ring(float *o, int from, int n, double x, double y, double c, double s, double k, double dk) {
  int i = from; for (; k < .999999 && i < n; i++) { o[i] += y * k; double t = x * c - y * s; y = x * s + y * c; x = t; k += (1 - k) * dk; }
  double X[4], Y[4]; for (int j = 0; j < 4; j++) { X[j] = x; Y[j] = y; double t = x * c - y * s; y = x * s + y * c; x = t; } double c2 = c * c - s * s, s2 = 2 * c * s, c4 = c2 * c2 - s2 * s2, s4 = 2 * c2 * s2;
  V x0 = wasm_v128_load(X), x1 = wasm_v128_load(X + 2), y0 = wasm_v128_load(Y), y1 = wasm_v128_load(Y + 2), C = wasm_f64x2_splat(c4), D = wasm_f64x2_splat(s4);
  for (; i + 4 <= n; i += 4) { V f = wasm_i32x4_shuffle(wasm_f32x4_demote_f64x2_zero(y0), wasm_f32x4_demote_f64x2_zero(y1), 0, 1, 4, 5); wasm_v128_store(o + i, wasm_f32x4_add(wasm_v128_load(o + i), f)); V a = wasm_f64x2_sub(wasm_f64x2_mul(x0, C), wasm_f64x2_mul(y0, D)), b = wasm_f64x2_sub(wasm_f64x2_mul(x1, C), wasm_f64x2_mul(y1, D)); y0 = wasm_f64x2_add(wasm_f64x2_mul(x0, D), wasm_f64x2_mul(y0, C)); y1 = wasm_f64x2_add(wasm_f64x2_mul(x1, D), wasm_f64x2_mul(y1, C)); x0 = a; x1 = b; }
  double Z[4]; wasm_v128_store(Z, y0); wasm_v128_store(Z + 2, y1); for (int j = 0; i < n; i++, j++) o[i] += Z[j];
}

/* Fourier transform in place, n a power of two. cs, sn: cos and sin of pi k / h at [h + k], for every h */
E(fft) void fft(double *re, double *im, int n, double sign, const double *cs, const double *sn) {
  for (int i = 1, j = 0; i < n; i++) { int b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { double x = re[i]; re[i] = re[j]; re[j] = x; x = im[i]; im[i] = im[j]; im[j] = x; } }
  for (int i = 0; i < n; i += 4) { double a = re[i] + re[i + 1], b = re[i] - re[i + 1], c = re[i + 2] + re[i + 3], d = re[i + 2] - re[i + 3], p = im[i] + im[i + 1], q = im[i] - im[i + 1], r = im[i + 2] + im[i + 3], s = im[i + 2] - im[i + 3]; re[i] = a + c; re[i + 2] = a - c; im[i] = p + r; im[i + 2] = p - r; re[i + 1] = b - sign * s; re[i + 3] = b + sign * s; im[i + 1] = q + sign * d; im[i + 3] = q - sign * d; }
  V sg = wasm_f64x2_splat(sign);
  for (int h = 4; h < n; h <<= 1) for (int i = 0; i < n; i += h << 1) { double *ar = re + i, *ai = im + i, *br = ar + h, *bi = ai + h; const double *c = cs + h, *s = sn + h;
    for (int k = 0; k < h; k += 2) { V wr = wasm_v128_load(c + k), wi = wasm_f64x2_mul(sg, wasm_v128_load(s + k)), x = wasm_v128_load(br + k), y = wasm_v128_load(bi + k), a = wasm_f64x2_sub(wasm_f64x2_mul(x, wr), wasm_f64x2_mul(y, wi)), b = wasm_f64x2_add(wasm_f64x2_mul(x, wi), wasm_f64x2_mul(y, wr)), u = wasm_v128_load(ar + k), v = wasm_v128_load(ai + k);
      wasm_v128_store(br + k, wasm_f64x2_sub(u, a)); wasm_v128_store(bi + k, wasm_f64x2_sub(v, b)); wasm_v128_store(ar + k, wasm_f64x2_add(u, a)); wasm_v128_store(ai + k, wasm_f64x2_add(v, b)); } }
}
/* a sound through a body: convolution with a response of m samples, given as its spectrum of 2 m. out starts empty */
E(through) void through(const float *x, float *out, int len, int m, const double *hr, const double *hi, double *re, double *im, const double *cs, const double *sn) {
  int n = 2 * m; double g = 1. / n; V G = wasm_f64x2_splat(g);
  for (int a = 0; a < len; a += n) { for (int i = 0; i < n; i++) re[i] = im[i] = 0; for (int i = 0; i < m; i++) { if (a + i < len) re[i] = x[a + i]; if (a + m + i < len) im[i] = x[a + m + i]; }
    fft(re, im, n, -1, cs, sn); for (int k = 0; k < n; k += 2) { V u = wasm_v128_load(re + k), v = wasm_v128_load(im + k), r = wasm_v128_load(hr + k), i = wasm_v128_load(hi + k); wasm_v128_store(re + k, wasm_f64x2_mul(G, wasm_f64x2_sub(wasm_f64x2_mul(u, r), wasm_f64x2_mul(v, i)))); wasm_v128_store(im + k, wasm_f64x2_mul(G, wasm_f64x2_add(wasm_f64x2_mul(u, i), wasm_f64x2_mul(v, r)))); } fft(re, im, n, 1, cs, sn);
    for (int i = 0; i < n; i++) { if (a + i < len) out[a + i] += re[i]; if (a + m + i < len) out[a + m + i] += im[i]; } }
}
/* one block of reverb. re, im: the last block and this one, left and right. past: count blocks of four spectra (real, imaginary, both mirrored), ring buffer, this one goes to `at`. hall: the same for the response. l, r: b samples to add to */
E(room) void room(double *re, double *im, int n, float *past, const float *hall, int count, int at, float *sum, float *l, float *r, const double *cs, const double *sn) {
  fft(re, im, n, -1, cs, sn); float *X = past + (long)at * 4 * n; for (int k = 0; k < n; k++) { int m = k ? n - k : 0; X[k] = re[k]; X[n + k] = im[k]; X[2 * n + k] = re[m]; X[3 * n + k] = -im[m]; }
  float *sr = sum, *si = sum + n; for (int k = 0; k < 2 * n; k++) sum[k] = 0;
  for (int p = 0; p < count; p++) { const float *x = past + (long)((at - p + count) % count) * 4 * n, *h = hall + (long)p * 4 * n;
    for (int k = 0; k < n; k += 4) { V a = wasm_v128_load(x + k), b = wasm_v128_load(x + n + k), c = wasm_v128_load(x + 2 * n + k), d = wasm_v128_load(x + 3 * n + k), ar = wasm_v128_load(h + k), ai = wasm_v128_load(h + n + k), br = wasm_v128_load(h + 2 * n + k), bi = wasm_v128_load(h + 3 * n + k);
      wasm_v128_store(sr + k, wasm_f32x4_add(wasm_v128_load(sr + k), wasm_f32x4_add(wasm_f32x4_sub(wasm_f32x4_mul(a, ar), wasm_f32x4_mul(b, ai)), wasm_f32x4_sub(wasm_f32x4_mul(c, br), wasm_f32x4_mul(d, bi)))));
      wasm_v128_store(si + k, wasm_f32x4_add(wasm_v128_load(si + k), wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(a, ai), wasm_f32x4_mul(b, ar)), wasm_f32x4_add(wasm_f32x4_mul(c, bi), wasm_f32x4_mul(d, br))))); } }
  for (int k = 0; k < n; k++) { re[k] = sr[k]; im[k] = si[k]; } fft(re, im, n, 1, cs, sn); for (int i = 0; i < n / 2; i++) { l[i] += re[n / 2 + i]; r[i] += im[n / 2 + i]; }
}

/* one block of a computed room, one sound in and two ears out. re: the last block and this one, im: zeros. past: count blocks of half a spectrum (n / 2 real, n / 2 imaginary), ring buffer, this one goes to `at`.
   resp: the response, left as real and right as imaginary part: for every block the lower half of its spectrum (real, imaginary) and the upper half mirrored (real, imaginary). l, r: n / 2 samples, replaced */
E(hall) void hall(double *re, double *im, int n, float *past, const float *resp, int count, int at, float *sum, float *l, float *r, const double *cs, const double *sn) {
  int m = n / 2; fft(re, im, n, -1, cs, sn); float *X = past + (long)at * n; for (int k = 0; k < m; k++) { X[k] = re[k]; X[m + k] = im[k]; } for (int k = 0; k < 2 * n; k++) sum[k] = 0;
  for (int p = 0; p < count; p++) { const float *x = past + (long)((at - p + count) % count) * n, *h = resp + (long)p * 2 * n;
    for (int k = 0; k < m; k += 4) { V a = wasm_v128_load(x + k), b = wasm_v128_load(x + m + k), ar = wasm_v128_load(h + k), ai = wasm_v128_load(h + m + k), br = wasm_v128_load(h + 2 * m + k), bi = wasm_v128_load(h + 3 * m + k);
      wasm_v128_store(sum + k, wasm_f32x4_add(wasm_v128_load(sum + k), wasm_f32x4_sub(wasm_f32x4_mul(a, ar), wasm_f32x4_mul(b, ai)))); wasm_v128_store(sum + m + k, wasm_f32x4_add(wasm_v128_load(sum + m + k), wasm_f32x4_add(wasm_f32x4_mul(a, ai), wasm_f32x4_mul(b, ar))));
      wasm_v128_store(sum + 2 * m + k, wasm_f32x4_add(wasm_v128_load(sum + 2 * m + k), wasm_f32x4_add(wasm_f32x4_mul(a, br), wasm_f32x4_mul(b, bi)))); wasm_v128_store(sum + 3 * m + k, wasm_f32x4_add(wasm_v128_load(sum + 3 * m + k), wasm_f32x4_sub(wasm_f32x4_mul(a, bi), wasm_f32x4_mul(b, br)))); } }
  re[m] = im[m] = 0; for (int k = 0; k < m; k++) { re[k] = sum[k]; im[k] = sum[m + k]; if (k) { re[n - k] = sum[2 * m + k]; im[n - k] = sum[3 * m + k]; } } fft(re, im, n, 1, cs, sn); for (int i = 0; i < m; i++) { l[i] = re[m + i]; r[i] = im[m + i]; }
}

/* ---- logarithm, exponential and turns, two at a time, to about 1e-12 */
static inline V vlog(V x) {
  V e = wasm_i64x2_sub(wasm_i64x2_shr(wasm_i64x2_sub(x, wasm_i64x2_splat(0x3fe6a09e667f3bcdLL)), 52), wasm_i64x2_splat(0)), m = wasm_i64x2_sub(x, wasm_i64x2_shl(e, 52)), one = wasm_f64x2_splat(1);
  V s = wasm_f64x2_div(wasm_f64x2_sub(m, one), wasm_f64x2_add(m, one)), u = wasm_f64x2_mul(s, s), p = wasm_f64x2_splat(2. / 15); static const double c[] = { 2. / 13, 2. / 11, 2. / 9, 2. / 7, 2. / 5, 2. / 3, 2 }; for (int i = 0; i < 7; i++) p = wasm_f64x2_add(wasm_f64x2_mul(p, u), wasm_f64x2_splat(c[i]));
  V k = wasm_f64x2_convert_low_i32x4(wasm_i32x4_shuffle(e, e, 0, 2, 0, 2)); return wasm_f64x2_add(wasm_f64x2_mul(p, s), wasm_f64x2_mul(k, wasm_f64x2_splat(.6931471805599453)));
}
static inline V vexp(V x) {
  x = wasm_f64x2_pmax(x, wasm_f64x2_splat(-700));   // below that the exponent would wrap round
  V k = wasm_f64x2_nearest(wasm_f64x2_mul(x, wasm_f64x2_splat(1.4426950408889634))), r = wasm_f64x2_sub(x, wasm_f64x2_mul(k, wasm_f64x2_splat(.6931471805599453))), p = wasm_f64x2_splat(1. / 39916800); static const double c[] = { 1. / 3628800, 1. / 362880, 1. / 40320, 1. / 5040, 1. / 720, 1. / 120, 1. / 24, 1. / 6, .5, 1, 1 }; for (int i = 0; i < 11; i++) p = wasm_f64x2_add(wasm_f64x2_mul(p, r), wasm_f64x2_splat(c[i]));
  return wasm_i64x2_add(p, wasm_i64x2_shl(wasm_i64x2_extend_low_i32x4(wasm_i32x4_trunc_sat_f64x2_zero(k)), 52));
}
static inline void vturn(V x, V *s, V *c) {
  V q = wasm_f64x2_nearest(wasm_f64x2_mul(x, wasm_f64x2_splat(4))), t = wasm_f64x2_mul(wasm_f64x2_sub(x, wasm_f64x2_mul(q, wasm_f64x2_splat(.25))), wasm_f64x2_splat(6.283185307179586)), u = wasm_f64x2_mul(t, t), a = wasm_f64x2_splat(-1. / 39916800), b = wasm_f64x2_splat(1. / 479001600);
  static const double sc[] = { 1. / 362880, -1. / 5040, 1. / 120, -1. / 6, 1 }, cc[] = { -1. / 3628800, 1. / 40320, -1. / 720, 1. / 24, -.5, 1 }; for (int i = 0; i < 5; i++) a = wasm_f64x2_add(wasm_f64x2_mul(a, u), wasm_f64x2_splat(sc[i])); for (int i = 0; i < 6; i++) b = wasm_f64x2_add(wasm_f64x2_mul(b, u), wasm_f64x2_splat(cc[i])); a = wasm_f64x2_mul(a, t);
  V n = wasm_i64x2_extend_low_i32x4(wasm_i32x4_trunc_sat_f64x2_zero(q)), odd = wasm_i64x2_ne(wasm_v128_and(n, wasm_i64x2_splat(1)), wasm_i64x2_splat(0)); V si = wasm_v128_bitselect(b, a, odd), co = wasm_v128_bitselect(a, b, odd);
  *s = wasm_v128_xor(si, wasm_i64x2_shl(wasm_v128_and(n, wasm_i64x2_splat(2)), 62)); *c = wasm_v128_xor(co, wasm_i64x2_shl(wasm_v128_and(wasm_i64x2_add(n, wasm_i64x2_splat(1)), wasm_i64x2_splat(2)), 62));
}
/* how a pad speaks: 1 - exp(-4 t^1.5), t counted in times `at` */
E(speak) void speak(float *o, int first, int n, double step, double t0) { for (int i = first & ~1; i < n; i += 2) { V t = wasm_f64x2_add(wasm_f64x2_mul(wasm_f64x2_make(i, i + 1), wasm_f64x2_splat(step)), wasm_f64x2_splat(t0)); t = wasm_f64x2_pmax(t, wasm_f64x2_splat(0)); V y = wasm_f64x2_sub(wasm_f64x2_splat(1), vexp(wasm_f64x2_mul(wasm_f64x2_splat(-4), wasm_f64x2_mul(t, wasm_f64x2_sqrt(t))))); wasm_v128_store64_lane(o + i, wasm_f32x4_demote_f64x2_zero(y), 0); } }
/* a throat's drift for every bin. lev, pha: [value, step to the next] for each region, apart regions a bin */
E(stir) void stir(float *re, float *im, int bins, double apart, const double *lev, const double *pha) {
  for (int k = 0; k < bins; k += 2) { double g[2], z[2]; for (int j = 0; j < 2; j++) { double x = (k + j) * apart; int q = (int)x; x -= q; g[j] = (lev[2 * q] + lev[2 * q + 1] * x) * .11513; z[j] = (pha[2 * q] + pha[2 * q + 1] * x) * .15915494309189535; }
    V G = vexp(wasm_v128_load(g)), s, c; vturn(wasm_v128_load(z), &s, &c); wasm_v128_store64_lane(re + k, wasm_f32x4_demote_f64x2_zero(wasm_f64x2_mul(G, c)), 0); wasm_v128_store64_lane(im + k, wasm_f32x4_demote_f64x2_zero(wasm_f64x2_mul(G, s)), 0); }
}
/* noise with the spectrum A, from pairs of random numbers u: strength and phase */
E(cloud) void cloud(double *re, double *im, const double *A, const double *u, int n, const double *cs, const double *sn) {
  for (int k = 0; k < n; k++) re[k] = im[k] = 0; V tiny = wasm_f64x2_splat(1e-12);
  for (int k = 0; k < n / 2; k += 2) { V x = wasm_v128_load(u + 2 * k), y = wasm_v128_load(u + 2 * k + 2), m = wasm_f64x2_mul(wasm_v128_load(A + k), wasm_f64x2_sqrt(wasm_f64x2_neg(vlog(wasm_f64x2_add(wasm_i64x2_shuffle(x, y, 0, 2), tiny))))), s, c; vturn(wasm_i64x2_shuffle(x, y, 1, 3), &s, &c); wasm_v128_store(re + k, wasm_f64x2_mul(m, c)); wasm_v128_store(im + k, wasm_f64x2_mul(m, s)); }
  re[0] = im[0] = 0; for (int k = 1; k < n / 2; k++) { re[n - k] = re[k]; im[n - k] = -im[k]; } fft(re, im, n, 1, cs, sn);
}
/* the same filter over two sounds at once */
E(filter) void filter(float *x, float *y, int n, double b0, double b1, double b2, double a1, double a2) {
  V B0 = wasm_f64x2_splat(b0), B1 = wasm_f64x2_splat(b1), B2 = wasm_f64x2_splat(b2), A1 = wasm_f64x2_splat(a1), A2 = wasm_f64x2_splat(a2), p = wasm_f64x2_splat(0), r = p;
  for (int i = 0; i < n; i++) { V v = wasm_f64x2_make(x[i], y[i]), o = wasm_f64x2_add(wasm_f64x2_mul(B0, v), p); p = wasm_f64x2_add(wasm_f64x2_sub(wasm_f64x2_mul(B1, v), wasm_f64x2_mul(A1, o)), r); r = wasm_f64x2_sub(wasm_f64x2_mul(B2, v), wasm_f64x2_mul(A2, o)); x[i] = wasm_f64x2_extract_lane(o, 0); y[i] = wasm_f64x2_extract_lane(o, 1); }
}
/* the largest energy of a and b together in windows of w, half overlapping */
E(loudest) double loudest(const float *a, const float *b, int n, int w) {
  double best = 0; for (int s = 0; s == 0 || s + w <= n; s += w >> 1) { int end = s + w < n ? s + w : n, i = s; V e = wasm_f64x2_splat(0); for (; i + 2 <= end; i += 2) { V x = wasm_f64x2_promote_low_f32x4(wasm_v128_load64_zero(a + i)), y = wasm_f64x2_promote_low_f32x4(wasm_v128_load64_zero(b + i)); e = wasm_f64x2_add(e, wasm_f64x2_add(wasm_f64x2_mul(x, x), wasm_f64x2_mul(y, y))); } double t = wasm_f64x2_extract_lane(e, 0) + wasm_f64x2_extract_lane(e, 1); for (; i < end; i++) t += a[i] * a[i] + b[i] * b[i]; if (t > best) best = t; } return best;
}
/* the breath or bow noise of a soloist: z repeats after N samples, follows the loudness (one value every 64 samples) to the power .7, and starts with a puff that fades by `fade` a sample */
E(breath) void breath(float *l, float *r, const float *zl, const float *zr, int N, int n, const float *loud, int K, double g, double puff, double fade) {
  for (int i = 0, q = 0; i + 2 <= n; i += 2) { int j = i >> 6; double a = loud[j], d = loud[j + 1 < K ? j + 1 : K] - a, u = (i & 63) / 64.; double e0 = a + d * u, e1 = a + d * (u + 1. / 64), lo = 1e-30; V w = vexp(wasm_f64x2_mul(vlog(wasm_f64x2_make(e0 > lo ? e0 : lo, e1 > lo ? e1 : lo)), wasm_f64x2_splat(.7))); double x = wasm_f64x2_extract_lane(w, 0) * g * (1 + puff); puff *= fade; double y = wasm_f64x2_extract_lane(w, 1) * g * (1 + puff); puff *= fade;
    l[i] += zl[q] * x; r[i] += zr[q] * x; if (++q == N) q = 0; l[i + 1] += zl[q] * y; r[i + 1] += zr[q] * y; if (++q == N) q = 0; }
}

/* ---- the singers of the people (strength(), grown() in mouths.js, shape() and the pulses in pulse-voice.js) */
/* angle of (x, y) for y > 0, 0 to pi */
static inline V vangle(V y, V x) {
  V one = wasm_f64x2_splat(1), z = wasm_f64x2_div(x, y), neg = wasm_f64x2_lt(z, wasm_f64x2_splat(0)), a = wasm_f64x2_abs(z), big = wasm_f64x2_gt(a, one); a = wasm_v128_bitselect(wasm_f64x2_div(one, a), a, big);
  V mid = wasm_f64x2_gt(a, wasm_f64x2_splat(.41421356237309503)), r = wasm_v128_bitselect(wasm_f64x2_div(wasm_f64x2_sub(a, one), wasm_f64x2_add(a, one)), a, mid), u = wasm_f64x2_mul(r, r), p = wasm_f64x2_splat(-1. / 23); for (int k = 21; k > 0; k -= 2) p = wasm_f64x2_add(wasm_f64x2_mul(p, u), wasm_f64x2_splat((k / 2 & 1 ? -1. : 1.) / k));
  V t = wasm_f64x2_mul(p, r); t = wasm_v128_bitselect(wasm_f64x2_add(t, wasm_f64x2_splat(.7853981633974483)), t, mid); t = wasm_v128_bitselect(wasm_f64x2_sub(wasm_f64x2_splat(1.5707963267948966), t), t, big); return wasm_f64x2_sub(wasm_f64x2_splat(1.5707963267948966), wasm_v128_bitselect(wasm_f64x2_neg(t), t, neg));
}
/* strength(): n frequencies (odd, one more place in every array). g: F, log2 F, place between two fine and two coarse knots, tilt, fall, high, top, s apart; ix: numbers of these knots; P: A[7] C[7] L[4] AIR[4] l0 lh deep shut up fall lit; x: mouth from number 14 on; part: 7 dB, 6 slopes. Returns the power up to 9 kHz */
E(mouth) double mouth(double *out, double *tube, double *bare, const double *g, const int *ix, int s, const double *P, const double *x, const double *part, const double *col, const double *puff, const double *more, int n) {
  static const double AT[] = { 0, 1, 1.584962500721156, 2, 2.584962500721156, 3.169925001442312, 3.807354922057604 };
  const double *F = g, *l2 = g + s, *fu = g + 2 * s, *cu = g + 3 * s, *tilt = g + 4 * s, *falls = g + 5 * s, *high = g + 6 * s, *top = g + 7 * s, *A = P, *C = P + 7, *L = P + 14, *AIR = P + 18; const int *fi = ix, *ci = ix + s; double l0 = P[22], lh = P[23], deep = P[24], shut = P[25] * 9, up = P[26], fall = P[27], e = 0; int lit = P[28] > 0, m = 0;
  V one = wasm_f64x2_splat(1), DB = wasm_f64x2_splat(.11512925464970228), tiny = wasm_f64x2_splat(1e-9);
  for (int k = 0; k < n; k += 2) { V h = wasm_v128_load(F + k), hh = wasm_f64x2_mul(h, h), l = wasm_v128_load(l2 + k), p = one, q = wasm_f64x2_splat(0);
    for (int j = 0; j < 7; j++) { V z = wasm_f64x2_mul(hh, wasm_f64x2_splat(A[j])), w = wasm_f64x2_sub(one, z); p = wasm_f64x2_mul(p, wasm_f64x2_add(wasm_f64x2_add(wasm_f64x2_mul(w, w), wasm_f64x2_mul(z, wasm_f64x2_splat(C[j]))), tiny));
      if (j < 4) { V d = wasm_f64x2_mul(wasm_f64x2_sub(l, wasm_f64x2_splat(L[j])), wasm_f64x2_splat(5)); d = wasm_f64x2_mul(d, d); if (wasm_f64x2_extract_lane(d, 0) < 20.25 || wasm_f64x2_extract_lane(d, 1) < 20.25) q = wasm_f64x2_add(q, wasm_f64x2_mul(wasm_f64x2_splat(AIR[j]), wasm_v128_and(vexp(wasm_f64x2_neg(d)), wasm_f64x2_lt(d, wasm_f64x2_splat(20.25))))); q = wasm_f64x2_sub(q, wasm_f64x2_div(wasm_f64x2_splat(1.5), wasm_f64x2_add(one, wasm_f64x2_mul(z, z)))); } }
    double Q[2], Y[2]; for (int i = 0; i < 2; i++) { int r = k + i, a = fi[r], c = ci[r]; double u = fu[r], v = cu[r]; Q[i] = puff[a] + (puff[a + 1] - puff[a]) * u - high[r]; double y = tilt[r] - fall * falls[r] + x[a] + (x[a + 1] - x[a]) * u + col[c] + (col[c + 1] - col[c]) * v;
      if (lit) { double o = l2[r] - l0; o = o < 0 ? 0 : o > AT[6] ? AT[6] : o; while (m < 5 && o >= AT[m + 1]) m++; y += part[m] + (o - AT[m]) * part[7 + m]; } else if (F[r] < 90) y -= 20; if (up != 0) y += up * (more[c] + (more[c + 1] - more[c]) * v); if (shut != 0) y -= shut * top[r]; Y[i] = y; }
    V y = wasm_v128_load(Y); if (deep > 0) { V d = wasm_f64x2_mul(wasm_f64x2_sub(l, wasm_f64x2_splat(lh)), wasm_f64x2_splat(1 / .22)); d = wasm_f64x2_mul(d, d); y = wasm_f64x2_sub(y, wasm_f64x2_mul(wasm_f64x2_splat(deep), wasm_v128_and(vexp(wasm_f64x2_neg(d)), wasm_f64x2_lt(d, wasm_f64x2_splat(25))))); }
    V a = wasm_f64x2_div(vexp(wasm_f64x2_mul(y, DB)), wasm_f64x2_sqrt(p)), t = wasm_v128_and(wasm_f64x2_mul(a, a), wasm_f64x2_lt(h, wasm_f64x2_splat(9000))); wasm_v128_store(bare + k, p); wasm_v128_store(tube + k, vexp(wasm_f64x2_mul(wasm_f64x2_add(q, wasm_v128_load(Q)), DB))); wasm_v128_store(out + k, a); e += wasm_f64x2_extract_lane(t, 0) + wasm_f64x2_extract_lane(t, 1); }
  return e;
}
/* grown(): a, c: 1 / Hz^2 and width of m resonances instead of those in A, C (four). t: 3 (n + 1) places */
E(grown) void grown(double *out, double *bare, const double *F, const double *a, const double *c, int m, const double *A, const double *C, int n, double wide, double *t) {
  double *near = t, *sum = t + n + 1, *was = sum + n + 1; V one = wasm_f64x2_splat(1), two = wasm_f64x2_splat(2), tiny = wasm_f64x2_splat(1e-9);
  for (int k = 0; k < n; k += 2) { V h = wasm_v128_load(F + k), hh = wasm_f64x2_mul(h, h), p = one, q = one; for (int j = 0; j < 4; j++) { V z = wasm_f64x2_mul(hh, wasm_f64x2_splat(A[j])), w = wasm_f64x2_sub(one, z); p = wasm_f64x2_mul(p, wasm_f64x2_add(wasm_f64x2_add(wasm_f64x2_mul(w, w), wasm_f64x2_mul(z, wasm_f64x2_splat(C[j]))), tiny)); }
    for (int j = 0; j < m; j++) { V z = wasm_f64x2_mul(hh, wasm_f64x2_splat(a[j])), w = wasm_f64x2_sub(one, z), f = wasm_f64x2_add(wasm_f64x2_add(wasm_f64x2_mul(w, w), wasm_f64x2_mul(wasm_f64x2_mul(z, wasm_f64x2_splat(c[j])), wasm_f64x2_sub(two, z))), tiny); q = wasm_f64x2_mul(q, wasm_v128_bitselect(one, f, wasm_f64x2_gt(z, two))); }
    V r = wasm_f64x2_div(p, q); wasm_v128_store(near + k, r); wasm_v128_store(bare + k, wasm_f64x2_div(wasm_v128_load(bare + k), r)); }
  sum[0] = was[0] = 0; for (int k = 0; k < n; k++) { double x = out[k] * out[k]; was[k + 1] = was[k] + x; sum[k + 1] = sum[k] + x * near[k]; } double by = F[2] - F[1];
  for (int k = 0; k < n; k++) { double u = (F[k] - 4800) / 1200, v = (10500 - F[k]) / 1200; u = u < 0 ? 0 : u > 1 ? 1 : u; v = v < 0 ? 0 : v > 1 ? 1 : v; int R = (int)__builtin_floor((450 + (wide - 450) * u * v) / by + .5), lo = k - R < 0 ? 0 : k - R, hi = k + R + 1 > n ? n : k + R + 1; double had = was[hi] - was[lo], has = sum[hi] - sum[lo]; out[k] *= had > 0 && has > 0 ? __builtin_sqrt(near[k] * had / (has + 1e-30)) : 0; }   /* at the top so little is left that rounding may take more than all of it */
}
/* the phase of a tube with these magnitudes, from its cepstrum, and the pulse that goes through it: a, b: cosine and sine part. more: phase to add; keep: strength; slow: twice the swing; fg2, bg: the resonance that runs backwards */
E(tubed) void tubed(double *re, double *im, int n, const double *mag, double *a, double *b, const double *more, const double *keep, const double *F, double slow, double fg2, double bg, const double *cs, const double *sn) {
  int h = n / 2; V tiny = wasm_f64x2_splat(1e-9); for (int k = 0; k <= h; k += 2) wasm_v128_store(re + k, vlog(wasm_f64x2_add(wasm_v128_load(mag + k), tiny))); for (int k = 1; k < h; k++) re[n - k] = re[k]; for (int k = 0; k < n; k++) im[k] = 0;
  fft(re, im, n, 1, cs, sn); double g = 1. / n; re[0] *= g; re[h] *= g; for (int k = 1; k < h; k++) re[k] *= 2 * g; for (int k = h + 1; k < n; k++) re[k] = 0; for (int k = 0; k < n; k++) im[k] = 0; fft(re, im, n, -1, cs, sn);
  V T = wasm_f64x2_splat(.15915494309189535); for (int k = 0; k < h; k += 2) { V p = wasm_f64x2_add(wasm_v128_load(im + k), wasm_v128_load(more + k)), f = wasm_v128_load(F + k), s, c; if (slow != 0) p = wasm_f64x2_add(p, wasm_f64x2_mul(wasm_f64x2_splat(slow), vangle(wasm_f64x2_mul(f, wasm_f64x2_splat(bg)), wasm_f64x2_sub(wasm_f64x2_splat(fg2), wasm_f64x2_mul(f, f)))));
    vturn(wasm_f64x2_mul(p, T), &s, &c); V m = wasm_f64x2_mul(wasm_v128_load(mag + k), wasm_v128_load(keep + k)); wasm_v128_store(a + k, wasm_f64x2_mul(m, c)); wasm_v128_store(b + k, wasm_f64x2_mul(m, s)); }
  a[0] = b[0] = a[h] = b[h] = 0;
}
/* two streams of air, transformed together in re and im, through one mouth, and back into re and im as the spectrum of a real sound. h: how much air at every frequency; chink, spurt: shares of the two; lean: air of open folds, times oh */
E(gusts) void gusts(double *re, double *im, int n, const double *a, const double *b, const double *h, const double *chink, const double *spurt, const double *lean, const double *tidy, double lasts, double puffs, double oh) {
  for (int k = 1; k < n / 2; k++) { int q = n - k; double x = h[k] * chink[k] * lasts, y = lean[k] * oh, u = __builtin_sqrt(x * x + y * y) * .5, v = h[k] * spurt[k] * puffs * .5, t = 1 / tidy[k], c = ((re[k] + re[q]) * u + (im[k] + im[q]) * v) * t, d = ((im[k] - im[q]) * u + (re[q] - re[k]) * v) * t, r = c * a[k] - d * b[k], i = c * b[k] + d * a[k]; re[k] = re[q] = r; im[k] = i; im[q] = -i; }
  re[0] = im[0] = re[n / 2] = im[n / 2] = 0;
}
/* the spectrum of one pulse that starts between two samples: c1, s1 the turn from bin to bin, dr, di how a throat drifts */
E(pulse) void pulse(double *re, double *im, int n, const double *a, const double *b, double c1, double s1, const float *dr, const float *di) {
  double c = 1, d = 0; re[0] = im[0] = re[n / 2] = im[n / 2] = 0; for (int k = 1; k < n / 2; k++) { double x = c * c1 - d * s1; d = c * s1 + d * c1; c = x; double u0 = a[k] * c - b[k] * d, v0 = a[k] * d + b[k] * c, u = u0, v = v0; if (dr) { u = u0 * dr[k] - v0 * di[k]; v = u0 * di[k] + v0 * dr[k]; } re[k] = re[n - k] = u; im[k] = v; im[n - k] = -v; }
}
