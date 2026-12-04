/**
 * Q-SAFE Complex Number Arithmetic Utility
 * Provides precision complex algebra for quantum statevectors, unitaries, and phase calculations.
 */

export const Complex = {
  create: (re = 0, im = 0) => ({ re, im }),

  zero: () => ({ re: 0, im: 0 }),
  one: () => ({ re: 1, im: 0 }),
  i: () => ({ re: 0, im: 1 }),

  add: (a, b) => ({
    re: a.re + b.re,
    im: a.im + b.im,
  }),

  sub: (a, b) => ({
    re: a.re - b.re,
    im: a.im - b.im,
  }),

  mul: (a, b) => ({
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  }),

  scale: (a, s) => ({
    re: a.re * s,
    im: a.im * s,
  }),

  conj: (a) => ({
    re: a.re,
    im: -a.im,
  }),

  absSq: (a) => a.re * a.re + a.im * a.im,

  abs: (a) => Math.sqrt(a.re * a.re + a.im * a.im),

  phase: (a) => Math.atan2(a.im, a.re),

  /**
   * Complex exponential e^(a + bi) = e^a * (cos(b) + i*sin(b))
   */
  exp: (a) => {
    const ea = Math.exp(a.re);
    return {
      re: ea * Math.cos(a.im),
      im: ea * Math.sin(a.im),
    };
  },

  /**
   * e^(i * theta) = cos(theta) + i * sin(theta)
   */
  fromPolar: (r, theta) => ({
    re: r * Math.cos(theta),
    im: r * Math.sin(theta),
  }),

  equals: (a, b, epsilon = 1e-9) =>
    Math.abs(a.re - b.re) < epsilon && Math.abs(a.im - b.im) < epsilon,

  format: (a, precision = 4) => {
    const r = Math.abs(a.re) < 1e-10 ? 0 : Number(a.re.toFixed(precision));
    const i = Math.abs(a.im) < 1e-10 ? 0 : Number(a.im.toFixed(precision));

    if (i === 0) return `${r}`;
    if (r === 0) {
      if (i === 1) return 'i';
      if (i === -1) return '-i';
      return `${i}i`;
    }
    const sign = i > 0 ? '+' : '-';
    const absI = Math.abs(i) === 1 ? '' : Math.abs(i);
    return `${r} ${sign} ${absI}i`;
  },
};
