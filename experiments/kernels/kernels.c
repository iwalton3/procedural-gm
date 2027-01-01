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
