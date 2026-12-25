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
