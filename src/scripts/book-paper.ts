// Le papier : chaque feuille est une petite grille de points qui tournent autour de la reliure.
// u = 0 : le point est couché à droite ; u = 1 : couché à gauche. Une main tire la feuille par un point (le coin,
// ou l'endroit saisi au doigt) ; le reste suit par la souplesse du papier, son poids et la résistance de l'air.
// C'est ce qui donne le coin qui se lève d'abord, la feuille qui se cambre, puis qui retombe de la reliure vers le bord.
export const K = 8, M = 5;                    // points de la reliure au bord, et du bas au haut de la page
const BEND = 900, TWIST = 330;                // raideur du papier dans la largeur, dans la hauteur
const WEIGHT = 10, AIR = 5, AIR_EDGE = 11;  // poids ; frottement de l'air, plus fort vers le bord
const HAND = 620, PULL = 44;                  // force de la main ; entraînement du reste de la feuille
const SWEEP = .92, STEP = 1 / 240;            // durée du geste automatique, pas de calcul (s)
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export class Paper {
  u = new Float32Array(K * M); v = new Float32Array(K * M); private f = new Float32Array(K * M);
  target = 0; still = true;
  /** Fermeté du papier : 1 = papier fin, plus haut = la feuille se cambre et se vrille moins */
  firm = 1;
  private hand: { k: number; m: number; from: number; h: number; t: number; held: boolean } | null = null;
  private time = 0;
  /** Pose la feuille d'un côté (ou à une position donnée), sans mouvement */
  set(p: number) { this.u.fill(p); this.v.fill(0); this.target = p; this.hand = null; this.still = true }
  /** Une main invisible tourne la feuille vers la droite (0) ou la gauche (1), par le coin du bas ou par le point déjà tenu */
  turn(to: number) {
    this.target = to; const k = this.hand?.k ?? K - 1, m = this.hand?.m ?? .35;
    this.hand = { k, m, from: this.at(k, m), h: 0, t: 0, held: false }; this.still = false;
  }
  /** Le doigt tient la feuille : s le long de la page, y dans la hauteur (0 en bas), h la position voulue */
  hold(s: number, y: number, h: number) {
    if (!this.hand?.held) this.hand = { k: clamp(s, .3, 1) * (K - 1), m: clamp(y, 0, 1) * (M - 1), from: h, h, t: 0, held: true };
    this.hand.h = h; this.still = false;
  }
  at(k: number, m: number) {
    const a = Math.min(K - 2, Math.floor(k)), b = Math.min(M - 2, Math.floor(m)), x = k - a, y = m - b, o = b * K + a, u = this.u;
    return (u[o] * (1 - x) + u[o + 1] * x) * (1 - y) + (u[o + K] * (1 - x) + u[o + K + 1] * x) * y;
  }
  mean() { let a = 0; for (const x of this.u) a += x; return a / (K * M) }
  speed() { let a = 0; for (const x of this.v) a += x; return a / (K * M) }
  step(dt: number) {
    if (this.still) return;
    const { u, v, f } = this, bend = BEND * this.firm, twist = TWIST * this.firm, sub = Math.ceil(dt / STEP), h = dt / sub;
    for (let q = 0; q < sub; q++) {
      this.time += h; const hd = this.hand; let grip = 0, pull = PULL;
      if (hd) {
        if (hd.held) grip = 1;
        else { hd.t += h; const e = Math.min(1, hd.t / SWEEP); hd.h = hd.from + (this.target - hd.from) * ease(e); grip = 1 - ease(clamp((e - .52) / .26, 0, 1)); pull = PULL * ease(clamp(e / .7, 0, 1)); if (e >= 1) this.hand = null }
      }
      const vm = Math.abs(this.speed());
      for (let m = 0; m < M; m++) for (let k = 0; k < K; k++) {
        const o = m * K + k, x = u[o], s = k / (K - 1);
        let a = -WEIGHT * Math.cos(Math.PI * x) * (.35 + .65 * s) + (hd?.held ? 0 : pull * (this.target - x)) - (AIR + AIR_EDGE * s) * v[o];
        // Souplesse : chaque point est rappelé vers ses voisins ; près de la reliure, le papier est retenu
        if (k > 0) a += bend * (u[o - 1] - x); if (k < K - 1) a += bend * (u[o + 1] - x);
        if (m > 0) a += twist * (u[o - K] - x); if (m < M - 1) a += twist * (u[o + K] - x);
        a += vm * 3.4 / this.firm * s * Math.sin(this.time * 21 + m * 1.7 - k * .8); // frémissement dans l'air
        if (hd && grip > 0) { const d = (k - hd.k) ** 2 / 1.7 + (m - hd.m) ** 2 / 1.3; a += HAND * grip * Math.exp(-d) * 2.2 * (hd.h - x) }
        f[o] = a;
      }
      for (let o = 0; o < K * M; o++) {
        v[o] += f[o] * h; u[o] += v[o] * h;
        if (u[o] < 0) { u[o] = 0; if (v[o] < 0) v[o] = 0 } else if (u[o] > 1) { u[o] = 1; if (v[o] > 0) v[o] = 0 }
      }
    }
    if (!this.hand) { let far = 0; for (let o = 0; o < K * M; o++) far = Math.max(far, Math.abs(u[o] - this.target), Math.abs(v[o]) * .05); if (far < .002) this.set(this.target) }
  }
  /** Deux feuilles ne se traversent pas : celle du dessous (a, déjà plus à gauche) reste devant l'autre (b) */
  static separate(a: Paper, b: Paper) {
    if (a.still && b.still) return;
    for (let o = 0; o < K * M; o++) if (b.u[o] > a.u[o]) {
      const w = a.still ? 0 : b.still ? 1 : .5, d = b.u[o] - a.u[o], vm = (a.v[o] + b.v[o]) / 2; a.u[o] += d * w; b.u[o] -= d * (1 - w); if (!a.still) a.v[o] = vm; if (!b.still) b.v[o] = vm;
    }
  }
  /** Position le long de la page (s de 0 à 1) à la hauteur y (0 à 1), lissée entre les points */
  sample(s: number, y: number) {
    const fy = y * (M - 1), b = Math.min(M - 2, Math.floor(fy)), t = fy - b, row = (m: number) => {
      const fx = s * (K - 1), a = Math.min(K - 2, Math.floor(fx)), x = fx - a, g = (k: number) => this.u[clamp(m, 0, M - 1) * K + clamp(k, 0, K - 1)];
      return spline(g(a - 1), g(a), g(a + 1), g(a + 2), x);
    };
    return clamp(spline(row(b - 1), row(b), row(b + 1), row(b + 2), t), 0, 1);
  }
}
const spline = (a: number, b: number, c: number, d: number, t: number) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
