// The paper of GYSA: lines, stars and the ground, drawn as a child draws. The box itself is pixels (art/gysa.py).
'use strict'
const Crayon = (() => {
  const DAY = { ink: '#3b302c', soft: '#a08d78', red: '#d9473b', gold: '#f2b21b', ground: '#d9c39c', paper: '#f4ead6' }
  const NIGHT = { ink: '#fdf3dc', soft: '#8f97bd', red: '#ff8a7a', gold: '#ffcf4a', ground: '#454d78', paper: '#232845' }
  const luck = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
  const mix = (a, b, k) => a + (b - a) * k

  // boil: 0, 1 or 2. The same drawing, drawn again by the same hand.
  return class Crayon {
    constructor(ctx, colours = DAY) { this.x = ctx, this.c = colours, this.boil = 0 }

    line(pts, o = {}) {
      const { c = this.c.ink, w = 9, seed = 1, k = 1, calm = false } = o, X = this.x, s = seed * 17 + (calm ? 0 : this.boil * 101)
      let long = 0
      const d = pts.map((p, i) => i ? long += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), end = long * Math.min(1, k)
      if (end <= 0) return
      X.save(), X.strokeStyle = c, X.lineCap = X.lineJoin = 'round'
      for (let pass = 0; pass < 3; pass++) {
        X.globalAlpha = [.9, .7, .55][pass], X.lineWidth = w * [.62, .5, .36][pass], X.beginPath()
        for (let i = 0, a = 0; a <= end + .01; a += 11) {
          while (i < pts.length - 2 && d[i + 1] < a) i++
          const q = (a - d[i]) / Math.max(1e-6, d[i + 1] - d[i]), n = Math.floor(a / 11), j = w * .4
          const x = mix(pts[i][0], pts[i + 1][0], q) + (luck(s + n * 3 + pass * 77) - .5) * j + (pass - 1) * w * .17, y = mix(pts[i][1], pts[i + 1][1], q) + (luck(s + n * 5 + pass * 91) - .5) * j + (1 - pass) * w * .15
          a ? X.lineTo(x, y) : X.moveTo(x, y)
        }
        X.stroke()
      }
      X.restore()
    }

    zzz(x, y, t, size = 1) {
      for (let i = 0; i < 3; i++) {
        const k = (t * .35 + i / 3) % 1, s = (9 + 11 * k) * size, a = x + 40 * k * size + Math.sin(k * 7) * 6, b = y - 78 * k * size
        this.x.save(), this.x.globalAlpha = Math.sin(k * Math.PI), this.line([[a, b], [a + s, b], [a, b + s], [a + s, b + s]], { w: 6 * size, c: this.c.soft, seed: i }), this.x.restore()
      }
    }

    // The ground: one yellow line, and a few strokes under it.
    ground(width, y, bend = 10) {
      const p = x => [x, y + bend * ((x / width) * 2 - 1) ** 2], X = this.x
      X.save(), X.strokeStyle = this.c.ground, X.lineWidth = 3.4, X.lineCap = 'round', X.globalAlpha = .8, X.beginPath()
      for (let x = -10, i = 0; x < width + 40; x += 13, i++) { const l = 12 + 26 * luck(i), q = x + luck(i + 9) * 6; X.moveTo(q, p(q)[1] + 9 + 4 * luck(i + 3)), X.lineTo(q - l * .5, p(q)[1] + 9 + l) }
      X.stroke(), X.restore()
      const pts = Array.from({ length: 25 }, (_, i) => p(width * (i / 24 * 1.04 - .02)))
      this.line(pts, { c: this.c.gold, w: 7, calm: true, seed: 90 }), this.line(pts, { c: this.c.gold, w: 5, calm: true, seed: 91 })
    }

    star(x, y, r, seed) { this.line([[x - r, y], [x + r, y]], { w: 3, c: this.c.gold, seed }), this.line([[x, y - r], [x, y + r]], { w: 3, c: this.c.gold, seed: seed + 1 }) }

    static get DAY() { return DAY }
    static get NIGHT() { return NIGHT }
    static luck(n) { return luck(n) }
  }
})()
if (typeof module !== 'undefined') module.exports = Crayon
