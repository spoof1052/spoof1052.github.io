// Le modèle 3D du livre : un relié toilé posé à plat sur un établi.
// Tout est construit ici, sans fichier de modèle : plats en carton biseautés, dos souple avec ses mors,
// corps d'ouvrage dont les pages plongent dans la reliure, feuilles souples, onglets, tranchefiles et signet.
//
// Repère : x vers la droite, y vers le haut de la page, z vers le lecteur. La table est en z = 0 et la reliure en x = 0.
// L'état du livre tient dans P[i] : 0 = feuille i à droite, 1 = feuille i tournée à gauche. La feuille 0 entraîne
// le premier plat, la dernière feuille entraîne le second.
import * as THREE from 'three';
import type { Paper } from './book-paper';

export const PAGE_H = 1.42;                      // hauteur d'une page (sa largeur vaut 1)
const T = .115, B = .021;                        // épaisseur du corps d'ouvrage, d'un plat
const GAP = .036, OVER = .03;                    // mors (creux entre dos et plat), débord des plats sur les pages
const BOARD_W = 1 - GAP + OVER, BOARD_H = PAGE_H + OVER * 2;
const SPINE_L = T + B * 1.4 + .017;              // largeur de toile du dos
const HEAVY = .17;                               // part du corps d'ouvrage qui suit chaque plat
const COLS = 52, ROWS = 18, EPS = .0005;
export const TOP_Z = B + T;                      // hauteur du livre au-dessus de la table, hors plat supérieur

export type Mark = { label: string; col: string; x: number; page: number };
export const TAB_W = .19, TAB_H = .12;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const smooth = (t: number) => t * t * (3 - 2 * t);

/* ---------- petites textures calculées ---------- */
function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb: boolean, repeat = false) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// Toile de reliure : fils croisés, d'épaisseur un peu irrégulière (relief en niveaux de gris)
function linen() {
  const S = 256, N = 20, step = S / N;
  return canvasTex(S, S, (c) => {
    const im = c.createImageData(S, S), rx = Array.from({ length: N }, () => .72 + Math.random() * .28), ry = Array.from({ length: N }, () => .72 + Math.random() * .28);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = Math.floor(x / step), j = Math.floor(y / step), a = Math.sin(Math.PI * (x / step % 1)), b = Math.sin(Math.PI * (y / step % 1));
      const over = (i + j) % 2, h = over ? a * (.55 + .45 * b) * rx[i] : b * (.55 + .45 * a) * ry[j], k = (y * S + x) * 4;
      im.data[k] = im.data[k + 1] = im.data[k + 2] = 40 + 200 * h + Math.random() * 14; im.data[k + 3] = 255;
    }
    c.putImageData(im, 0, 0);
  }, false, true);
}
// Tranche : des centaines de feuilles serrées, vues par le côté
function pageEdges() {
  return canvasTex(256, 512, (c) => {
    c.fillStyle = '#efe6d3'; c.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 512; y += 2) {
      const d = Math.random(); c.fillStyle = `rgba(96,70,40,${d < .12 ? .42 : d * .24})`; c.fillRect(0, y, 256, 1);
      if (d > .8) { c.fillStyle = 'rgba(90,66,38,.09)'; c.fillRect(Math.random() * 200, y, 30 + Math.random() * 140, 1) }
    }
  }, true, true);
}
// Papier de garde : petits chevrons, comme un parquet
function endpaper() {
  return canvasTex(128, 128, (c) => {
    c.fillStyle = '#cdb48c'; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(78,63,44,.5)'; c.lineWidth = 3;
    for (let x = 0; x < 128; x += 32) for (let y = -32; y < 160; y += 16) { const s = (x / 32) % 2 ? 1 : -1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 32, y + s * 16); c.stroke() }
  }, true, true);
}

// Texte imprimé toujours net : au lieu de calculer toute la scène en plus grand puis de la réduire, on lit la page en
// quatre points à l'intérieur de chaque pixel de l'écran, dans une version deux fois plus fine, et on en fait la moyenne
// (sur des valeurs proches de la perception, pour garder la graisse des lettres). Même netteté à chaque image, page en
// mouvement comprise, pour un coût limité aux pages. La lueur du papier en l'air réutilise la même lecture.
export function crisp<M extends THREE.MeshStandardMaterial>(m: M): M {
  m.onBeforeCompile = printed; return m;
}
function printed(s: THREE.WebGLProgramParametersWithUniforms) {
  s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `
    vec2 du = dFdx( vMapUv ), dv = dFdy( vMapUv );
    vec4 sampledDiffuseColor = sqrt( texture2D( map, vMapUv + du * .125 + dv * .375, -1. ) ) + sqrt( texture2D( map, vMapUv - du * .125 - dv * .375, -1. ) )
      + sqrt( texture2D( map, vMapUv + du * .375 - dv * .125, -1. ) ) + sqrt( texture2D( map, vMapUv - du * .375 + dv * .125, -1. ) );
    sampledDiffuseColor *= sampledDiffuseColor * .0625;
    diffuseColor *= sampledDiffuseColor;`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= sampledDiffuseColor.rgb;');
}

// Ombres sans grain. three.js tire au hasard, pour chaque pixel, l'endroit où il lit l'ombre : cela laisse une trame visible
// sur le papier. On lit à la place neuf points fixes, pondérés vers le centre : le bord de l'ombre est lisse.
const PENUMBRA = /float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \([^;]*;/;
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(PENUMBRA, `
  radius *= .45; shadow = 0.;
  for ( int i = -1; i <= 1; i ++ ) for ( int j = -1; j <= 1; j ++ )
    shadow += float( ( 2 - abs( i ) ) * ( 2 - abs( j ) ) ) * texture( shadowMap, vec3( shadowCoord.xy + vec2( i, j ) * radius, shadowCoord.z ) );
  shadow *= .0625;`);

/* ---------- grille de sommets recalculée à chaque mouvement ---------- */
type Put = (k: number, x: number, y: number, z: number) => void;
// Normales d'un maillage, calculées directement dans les tableaux : même résultat que computeVertexNormals de three.js,
// en bien moins de temps (c'était les trois quarts du calcul de chaque image)
export function normals(geo: THREE.BufferGeometry) {
  const p = geo.attributes.position.array, ix = geo.index!.array;
  if (!geo.attributes.normal) geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(p.length), 3));
  const at = geo.attributes.normal, o = at.array; o.fill(0);
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3, bx = p[b], by = p[b + 1], bz = p[b + 2];
    const ux = p[c] - bx, uy = p[c + 1] - by, uz = p[c + 2] - bz, vx = p[a] - bx, vy = p[a + 1] - by, vz = p[a + 2] - bz;
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    o[a] += x; o[a + 1] += y; o[a + 2] += z; o[b] += x; o[b + 1] += y; o[b + 2] += z; o[c] += x; o[c + 1] += y; o[c + 2] += z;
  }
  for (let k = 0; k < o.length; k += 3) { const l = 1 / (Math.sqrt(o[k] * o[k] + o[k + 1] * o[k + 1] + o[k + 2] * o[k + 2]) || 1); o[k] *= l; o[k + 1] *= l; o[k + 2] *= l }
  at.needsUpdate = true;
}
class Grid {
  geo = new THREE.BufferGeometry(); pos: Float32Array; uv: Float32Array;
  constructor(public nu: number, public nv: number, flip = false) {
    const N = (nu + 1) * (nv + 1), ix: number[] = [];
    this.pos = new Float32Array(N * 3); this.uv = new Float32Array(N * 2);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      ix.push(...(flip ? [a, d, b, a, c, d] : [a, b, d, a, d, c]));
      }
    this.geo.setIndex(ix);
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.geo.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = (j * (nu + 1) + i) * 2; this.uv[k] = i / nu; this.uv[k + 1] = j / nv }
    this.geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3); // tout le livre tient dedans : inutile de la recalculer
  }
  put: Put = (k, x, y, z) => { this.pos[k * 3] = x; this.pos[k * 3 + 1] = y; this.pos[k * 3 + 2] = z };
  done() { this.geo.attributes.position.needsUpdate = true; normals(this.geo) }
}
// Abscisses le long d'une page : plus serrées près de la reliure, là où elle se courbe
const SS = Array.from({ length: COLS + 1 }, (_, c) => Math.pow(c / COLS, 1.7));
type Curve = { x: Float32Array; z: Float32Array };
const curve = (): Curve => ({ x: new Float32Array(COLS + 1), z: new Float32Array(COLS + 1) });

export type Leaf = { mF: THREE.Mesh; mB: THREE.Mesh; grid: Grid };
export type BookModel = ReturnType<typeof createBook>;

export function createBook(n: number, marks: Record<number, Mark>, cloth: string, drawTab: (c: CanvasRenderingContext2D, m: Mark, w: number, h: number) => void, drawSpine: (c: CanvasRenderingContext2D, w: number, h: number, mask: boolean) => void) {
  const book = new THREE.Group(), pickables: THREE.Mesh[] = [];
  const weave = linen(), add = (m: THREE.Mesh, cast = true) => { m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; book.add(m); return m };
  const weaveAt = (rx: number, ry: number) => { const t = weave.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t };
  // Le décalage empêche les chants des plats, vus par la tranche, de percer en fins traits à travers les pages
  const clothMat = new THREE.MeshStandardMaterial({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, color: cloth, roughness: .86, bumpMap: weaveAt(9, 9), bumpScale: .9 });

  /* plats : carton biseauté gainé de toile, une face imprimée à l'extérieur, une garde à l'intérieur */
  const r = .012, bev = .0055, shape = (w: number, h: number, rad: number) => {
    const s = new THREE.Shape(); s.moveTo(rad, -h / 2); s.lineTo(w - rad, -h / 2); s.quadraticCurveTo(w, -h / 2, w, -h / 2 + rad); s.lineTo(w, h / 2 - rad);
    s.quadraticCurveTo(w, h / 2, w - rad, h / 2); s.lineTo(rad, h / 2); s.quadraticCurveTo(0, h / 2, 0, h / 2 - rad); s.lineTo(0, -h / 2 + rad); s.quadraticCurveTo(0, -h / 2, rad, -h / 2); return s;
  };
  const bodyGeo = new THREE.ExtrudeGeometry(shape(BOARD_W - bev * 2, BOARD_H - bev * 2, r), { depth: B - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 5 });
  bodyGeo.translate(bev, 0, bev);
  const end = endpaper(); end.repeat.set(9, 13);
  const board = (front: boolean) => {
    const g = new THREE.Group(), body = new THREE.Mesh(bodyGeo, clothMat); if (!front) body.position.z = -B;
    const w = BOARD_W - bev * 2, h = BOARD_H - bev * 2, fg = new THREE.PlaneGeometry(w, h); fg.translate(w / 2 + bev, 0, 0);
    const face = new THREE.Mesh(fg, crisp(new THREE.MeshStandardMaterial({ side: front ? THREE.FrontSide : THREE.BackSide, roughness: 1, metalness: 1, bumpMap: weaveAt(9, 13), bumpScale: .7 })));
    face.position.z = front ? B + .0004 : -B - .0004;
    const ig = new THREE.PlaneGeometry(1 - GAP, PAGE_H); ig.translate((1 - GAP) / 2, 0, 0);
    const inside = new THREE.Mesh(ig, new THREE.MeshStandardMaterial({ map: end, roughness: .9, side: front ? THREE.BackSide : THREE.FrontSide })); inside.position.z = front ? -.0004 : .0004;
    for (const m of [body, face, inside]) { m.receiveShadow = true; g.add(m) } body.castShadow = true;
    face.userData = body.userData = { i: front ? 0 : n - 1, side: front ? 0 : 1, board: true }; pickables.push(face, body);
    book.add(g); return { g, face: face as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial> };
  };
  const front = board(true), back = board(false);

  /* dos : une bande de toile qui va d'un plat à l'autre en passant par les deux mors */
  const SN = 34, spine = new Grid(SN, 1), spTex = (mask: boolean) => canvasTex(256, 1536, (c) => drawSpine(c, 256, 1536, mask), !mask);
  const spineMat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, side: THREE.DoubleSide, bumpMap: weaveAt(2, 13), bumpScale: .7 });
  const spineMesh = add(new THREE.Mesh(spine.geo, spineMat)); spineMesh.userData = { spine: true }; pickables.push(spineMesh);
  const paintSpine = () => { spineMat.map?.dispose(); spineMat.metalnessMap?.dispose(); spineMat.map = spTex(false); spineMat.metalnessMap = spineMat.roughnessMap = spTex(true); spineMat.needsUpdate = true };

  /* corps d'ouvrage : à droite et à gauche, tranche de gouttière, de tête et de queue */
  const edge = pageEdges(); edge.anisotropy = 8; const edgeMat = new THREE.MeshStandardMaterial({ map: edge, roughness: .95, side: THREE.DoubleSide });
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xf3ead9, roughness: .95, side: THREE.DoubleSide });
  const VN = 10;
  const block = () => {
    const fore = new Grid(1, VN), head = new Grid(COLS, VN), tail = new Grid(COLS, VN), top = new Grid(COLS, 1);
    const ms = [fore, head, tail].map((g) => add(new THREE.Mesh(g.geo, edgeMat))); ms.push(add(new THREE.Mesh(top.geo, paperMat)));
    return { fore, head, tail, top, ms, bot: curve(), up: curve() };
  };
  const R = block(), L = block();

  /* tranchefiles : petit bourrelet rayé en tête et en queue du dos */
  const bandTex = canvasTex(64, 8, (c) => { for (let x = 0; x < 64; x += 8) { c.fillStyle = x % 16 ? '#f4ebdd' : '#b5532e'; c.fillRect(x, 0, 8, 8) } }, true, true); bandTex.repeat.set(3, 1);
  const bands = [1, -1].map((sg) => { const g = new Grid(12, 6); add(new THREE.Mesh(g.geo, new THREE.MeshStandardMaterial({ map: bandTex, roughness: .7, side: THREE.DoubleSide }))); return { g, sg } });

  /* signet : ruban qui sort des pages et retombe sur la table */
  const ribbon = new Grid(3, 26); add(new THREE.Mesh(ribbon.geo, new THREE.MeshStandardMaterial({ color: 0x9c3c20, roughness: .55, side: THREE.DoubleSide })));

  /* feuilles souples */
  const leaves: Leaf[] = [];
  for (let i = 0; i < n; i++) {
    const grid = new Grid(COLS, ROWS);
    for (let j = 0; j <= ROWS; j++) for (let c = 0; c <= COLS; c++) grid.uv[(j * (COLS + 1) + c) * 2] = SS[c];
    const mat = (side: THREE.Side) => crisp(new THREE.MeshStandardMaterial({ side, roughness: .93, emissive: 0xffe0b0, emissiveIntensity: 0 }));
    const mF = add(new THREE.Mesh(grid.geo, mat(THREE.FrontSide))), mB = add(new THREE.Mesh(grid.geo, mat(THREE.BackSide)));
    mF.renderOrder = mB.renderOrder = -1; // d'abord les pages : ce qu'elles cachent n'est pas calculé pour rien
    mF.userData = { i, side: 0 }; mB.userData = { i, side: 1 }; pickables.push(mF, mB); leaves.push({ mF, mB, grid });
  }

  /* onglets collés au bord des feuilles */
  const tabs = Object.entries(marks).map(([k, mk]) => {
    const i = +k, g = new Grid(8, 1), cv = document.createElement('canvas'); cv.width = 384; cv.height = Math.round(384 * (TAB_H + .02) / TAB_W);
    // Deux textures distinctes : un clone partagerait sa source et raterait la mise à jour après le chargement des polices
    const [tF, tB] = [0, 1].map(() => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }); tB.wrapS = THREE.RepeatWrapping; tB.repeat.x = -1;
    const ms = [[tF, THREE.FrontSide], [tB, THREE.BackSide]].map(([t, side]) => { const m = add(new THREE.Mesh(g.geo, crisp(new THREE.MeshStandardMaterial({ map: t as THREE.Texture, side: side as THREE.Side, alphaTest: .5, roughness: .6 })))); m.userData = { i, side: side === THREE.BackSide ? 1 : 0, tab: true }; pickables.push(m); return m });
    const paint = () => { const c = cv.getContext('2d')!; c.clearRect(0, 0, cv.width, cv.height); drawTab(c, mk, cv.width, cv.height); tF.needsUpdate = tB.needsUpdate = true };
    return { i, mk, g, ms, paint };
  });

  /* ombre de contact, floue, sous le livre. Seule l'ombre du rectangle tombe dans l'image : Safari ne connaît pas ctx.filter */
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: canvasTex(256, 256, (c) => { c.shadowColor = 'rgba(29,17,8,.85)'; c.shadowBlur = 32; c.shadowOffsetX = 600; c.fillStyle = '#000'; c.fillRect(38 - 600, 38, 180, 180) }, true) }));
  contact.position.z = .0012; book.add(contact);

  /* ---------- mise en forme ---------- */
  const w = Array.from({ length: n }, (_, i) => (i === 0 || i === n - 1) ? HEAVY : (1 - 2 * HEAVY) / (n - 2));
  const cum = [0]; w.forEach((x) => cum.push(cum[cum.length - 1] + x)); // cum[k] = part des feuilles 0 … k-1
  const tR = new Float32Array(COLS + 1), tL = new Float32Array(COLS + 1); let zg = 0;
  const fade = new Float32Array(COLS + 1), wave = new Float32Array(COLS + 1);
  // Profil d'une page au repos : elle sort de la reliure avec un angle A, puis se couche. A est cherché pour finir à la bonne hauteur.
  function profile(out: Float32Array, rise: number, open: number) {
    const lam = .062 + .35 * Math.abs(rise), sag = .055 * open;
    let lo = -1.45, hi = 1.45, A = 0;
    for (let c = 1; c <= COLS; c++) { const s = (SS[c] + SS[c - 1]) / 2; fade[c] = Math.exp(-s / lam); wave[c] = sag * Math.cos(Math.PI * s) }
    for (let it = 0; it < 22; it++) {
      A = (lo + hi) / 2; let z = 0;
      for (let c = 1; c <= COLS; c++) z += Math.sin(A * fade[c] + wave[c]) * (SS[c] - SS[c - 1]);
      if (z < rise) lo = A; else hi = A;
    }
    for (let c = 1; c <= COLS; c++) out[c] = A * fade[c] + wave[c];
  }
  // Feuille en l'air : mélange des deux profils de repos, moins la courbure due au mouvement
  function sweep(o: Curve, p: number, bend: number) {
    let x = 0, z = zg; o.x[0] = 0; o.z[0] = z;
    for (let c = 1; c <= COLS; c++) {
      const s = (SS[c] + SS[c - 1]) / 2, a = tR[c], b = Math.PI - tL[c];
      const th = clamp(lerp(a, b, p) - bend * Math.pow(s, 1.6), Math.min(a, b), Math.max(a, b)), ds = SS[c] - SS[c - 1];
      x += Math.cos(th) * ds; z += Math.sin(th) * ds; o.x[c] = x; o.z[c] = z;
    }
  }
  /* contact avec les plats en mouvement */
  type Pt = { x: number; z: number };
  const boards: { h: Pt; d: number[]; inn: number[]; t: Float32Array }[] = [], thick = new Float32Array(COLS + 1);
  // Épaisseur de la pile le long de la page, telle qu'elle est au repos
  function thickness(prof: Float32Array, full: number) {
    let z = zg - B; thick[0] = 0;
    for (let c = 1; c <= COLS; c++) { z += Math.sin(prof[c]) * (SS[c] - SS[c - 1]); thick[c] = Math.max(.0012, Math.min(z, full) * .92) }
  }
  // Repousse vers l'intérieur les points d'une courbe passés derrière un plat ; la marge s'annule dans la reliure
  function keepInside(o: Curve, extra: number) {
    for (const b of boards) for (let c = 1; c <= COLS; c++) {
      const x = o.x[c] - b.h.x, z = o.z[c] - b.h.z, along = x * b.d[0] + z * b.d[1], dist = x * b.inn[0] + z * b.inn[1];
      const need = (b.t[c] + extra) * smooth(clamp((along + GAP) / (GAP * 1.6), 0, 1)) - dist; if (need > 0 && along > -GAP) { o.x[c] += b.inn[0] * need; o.z[c] += b.inn[1] * need }
    }
  }
  // Et elle ne gonfle pas non plus : au-delà de la reliure, les pages d'un plat restent serrées contre lui
  function flatten(o: Curve, b: typeof boards[number]) {
    for (let c = 1; c <= COLS; c++) {
      const x = o.x[c] - b.h.x, z = o.z[c] - b.h.z, along = x * b.d[0] + z * b.d[1], dist = x * b.inn[0] + z * b.inn[1];
      const over = dist - b.t[c] * 1.25 - .003; if (over > 0) { const k = over * smooth(clamp((along + GAP * .6) / (GAP * 1.8), 0, 1)); o.x[c] -= b.inn[0] * k; o.z[c] -= b.inn[1] * k }
    }
  }
  // De combien relever la charnière pour que le plat passe au-dessus de la pile posée
  function overlap(h: Pt, d: number[], pile: Curve, gap: number) {
    let up = 0; const slope = d[1] / d[0];
    for (let c = 0; c <= COLS; c++) { const x = pile.x[c] - h.x; if (x * d[0] >= -GAP * .5) up = Math.max(up, pile.z[c] + gap - (h.z + Math.max(0, x * Math.sign(d[0])) * Math.sign(d[0]) * slope)) }
    return up;
  }
  const setBlock = (b: typeof R, sgn: number, amount: number, hollow: number) => {
    const on = amount > .004; b.ms.forEach((m) => { m.visible = on }); if (!on) return;
    const { bot, up } = b, y1 = PAGE_H / 2, K = COLS + 1, dx = bot.x[COLS] - bot.x[COLS - 1], dz = bot.z[COLS] - bot.z[COLS - 1], dl = Math.hypot(dx, dz);
    for (let v = 0; v <= VN; v++) {
      const t = v / VN, cut = hollow * Math.sin(Math.PI * t);
      for (let c = 0; c <= COLS; c++) {
        const e = c === COLS ? cut : 0, x = lerp(bot.x[c], up.x[c], t) - dx / dl * e, z = lerp(bot.z[c], up.z[c], t) - dz / dl * e - EPS, k = v * K + c;
        b.head.put(k, x, y1, z); b.tail.put(k, x, -y1, z);
        b.head.uv[k * 2] = b.tail.uv[k * 2] = SS[c] * 2; b.head.uv[k * 2 + 1] = b.tail.uv[k * 2 + 1] = t * amount;
        if (v === VN) { b.top.put(c, x, -y1, z); b.top.put(K + c, x, y1, z) }
        if (c === COLS) { b.fore.put(v * 2, x, -y1, z); b.fore.put(v * 2 + 1, x, y1, z); for (const q of [0, 1]) { b.fore.uv[(v * 2 + q) * 2] = q * 2.5; b.fore.uv[(v * 2 + q) * 2 + 1] = t * amount } }
      }
    }
    for (const g of [b.fore, b.head, b.tail, b.top]) { g.geo.attributes.uv.needsUpdate = true; g.done() }
  };
  // Feuille souple : chaque rangée suit la simulation du papier
  const rows = Array.from({ length: ROWS + 1 }, curve), ys = Array.from({ length: ROWS + 1 }, () => new Float32Array(COLS + 1));
  function drape(sheet: Paper) {
    for (let j = 0; j <= ROWS; j++) {
      const o = rows[j]; let x = 0, z = zg; o.x[0] = 0; o.z[0] = z;
      for (let c = 1; c <= COLS; c++) {
        const s = (SS[c] + SS[c - 1]) / 2, th = lerp(tR[c], Math.PI - tL[c], sheet.sample(s, j / ROWS)), ds = SS[c] - SS[c - 1];
        x += Math.cos(th) * ds; z += Math.sin(th) * ds; o.x[c] = x; o.z[c] = z;
      }
    }
    for (const o of rows) keepInside(o, .002);
    // Le papier ne s'étire pas : quand la feuille se vrille, ses rangées se rapprochent
    const mid = ROWS / 2, dy = PAGE_H / ROWS;
    for (let c = 0; c <= COLS; c++) {
      ys[mid][c] = 0;
      for (const sg of [1, -1]) for (let j = 1; j <= mid; j++) {
        const a = mid + sg * (j - 1), b = mid + sg * j, d = Math.hypot(rows[b].x[c] - rows[a].x[c], rows[b].z[c] - rows[a].z[c]);
        ys[b][c] = ys[a][c] + sg * Math.sqrt(Math.max(dy * dy * .3, dy * dy - d * d));
      }
    }
  }
  const tmp = curve();
  const pt = { x: 0, z: 0 };
  // Point d'un corps d'ouvrage : s le long de la page, v dans l'épaisseur
  const at = (b: typeof R, s: number, v: number) => { const c = clamp(Math.round(Math.pow(s, 1 / 1.7) * COLS), 0, COLS); pt.x = lerp(b.bot.x[c], b.up.x[c], v); pt.z = lerp(b.bot.z[c], b.up.z[c], v); return pt };
  // Courbe d'une feuille posée, à sa hauteur dans la pile de droite ou de gauche (résultat dans tmp)
  function lie(i: number, right: boolean, P: number[], hR: number, hL: number) {
    const b = right ? R : L, h = right ? hR : hL, own = right ? Math.min(hR, B + T * (1 - cum[Math.max(0, i - 1)])) : Math.min(hL, B + T * cum[Math.min(n, i + 2)]);
    // Dès que sa voisine se soulève, la feuille remonte en haut de la pile : elle ne reste pas cachée dessous
    const nb = right ? (i ? P[i - 1] : 1) : (i < n - 1 ? 1 - P[i + 1] : 1);
    const v = lerp(h > B + 1e-4 ? clamp((own - B) / (h - B), 0, 1) : 1, 1, smooth(clamp(nb / .2, 0, 1)));
    for (let c = 0; c <= COLS; c++) { tmp.x[c] = lerp(b.bot.x[c], b.up.x[c], v); tmp.z[c] = lerp(b.bot.z[c], b.up.z[c], v) }
  }
  const extent = { l: 0, r: 1 };

  function update(P: number[], V: number[], S: number[], sheets: Paper[]) {
    const p0 = P[0], p1 = P[n - 1], open = smooth(Math.min(p0, 1 - p1));
    let f = 0; for (let i = 0; i < n; i++) f += w[i] * P[i];
    const hR = B + T * (1 - f), hL = B + T * f;
    zg = lerp(B + T, B + .014, open);
    profile(tR, hR - zg, open); profile(tL, hL - zg, open);

    /* plats : ils s'ouvrent un peu en avance sur les pages qu'ils entraînent */
    const k0 = 1 - Math.pow(1 - p0, 1.14), k1 = Math.pow(p1, 1.14), span = SPINE_L + 2 * GAP, sh = .5 + (f - .5) * .5;
    const phi = Math.PI * k0, psi = Math.PI * k1;
    const F = { x: lerp(lerp(GAP, -span * sh, k0), -GAP, k1), z: lerp(B + T, B, k0) }, K = { x: lerp(lerp(GAP, span * (1 - sh), k0), -GAP, k1), z: lerp(B, B + T, k1) };
    const dF = [Math.cos(phi), Math.sin(phi)], dK = [Math.cos(psi), Math.sin(psi)];
    /* pages entraînées par un plat, et contact entre les deux : rien ne traverse la couverture */
    const flex = (i: number, k: number) => Math.sin(Math.PI * P[i]) * (.75 + Math.min(1.1, Math.abs(V[i]) * .42)) * S[i] * k;
    sweep(R.up, p1, flex(n - 1, .16)); sweep(L.up, p0, flex(0, .16));
    const inF = [dF[1], -dF[0]], inK = [-dK[1], dK[0]]; // normales vers les pages
    boards.length = 0;
    // Le plat qui se rabat passe au-dessus de la pile déjà posée, avec ses propres pages entre les deux
    if (p0 > 0 && p0 < 1 && dF[0] > 0) F.z += overlap(F, dF, R.up, T * f + .003 * Math.min(1, k0 * 20));
    if (p1 > 0 && p1 < 1 && dK[0] < 0) K.z += overlap(K, dK, L.up, T * (1 - f) + .003 * Math.min(1, (1 - k1) * 20));
    // Une pile ne s'écrase pas : ses pages restent au moins à leur épaisseur du plat
    if (p0 > 0 && p0 < 1) { thickness(tL, T * f); boards.push({ h: F, d: dF, inn: inF, t: thick.slice() }) }
    if (p1 > 0 && p1 < 1) { thickness(tR, T * (1 - f)); boards.push({ h: K, d: dK, inn: inK, t: thick.slice() }) }
    if (p0 > 0 && p0 < 1) { keepInside(L.up, 0); flatten(L.up, boards[0]) }
    if (p1 > 0 && p1 < 1) { keepInside(R.up, 0); flatten(R.up, boards[boards.length - 1]) }
    front.g.position.set(F.x, 0, F.z); front.g.rotation.y = -phi; back.g.position.set(K.x, 0, K.z); back.g.rotation.y = -psi;

    /* dos */
    const nF = [-dF[1], dF[0]], nK = [dK[1], -dK[0]]; // vers l'extérieur du livre
    const on = (h: { x: number; z: number }, d: number[], nn: number[], a: number, o: number): [number, number] => [h.x + d[0] * a + nn[0] * o, h.z + d[1] * a + nn[1] * o];
    const pts: [number, number][] = [on(F, dF, nF, .004, B * .97), on(F, dF, nF, -GAP * .28, B * .42), on(F, dF, nF, -GAP * .62, B * .42)];
    const a = on(F, dF, nF, -GAP, B * .85), b = on(K, dK, nK, -GAP, B * .85), cx = b[0] - a[0], cz = b[1] - a[1], ch = Math.hypot(cx, cz) || 1e-4;
    const sag = Math.sqrt(Math.max(0, .375 * ch * (SPINE_L - ch))), nx = cz / ch, nz = -cx / ch, sg = Math.sign(nx * (closedSide(p0, p1)) || 1) * (closedSide(p0, p1) ? 1 : 0);
    for (let i = 0; i <= 10; i++) { const t = i / 10, q = 4 * t * (1 - t) * sag * sg; pts.push([a[0] + cx * t + nx * q, Math.max(.0015, a[1] + cz * t + nz * q)]) }
    pts.push(on(K, dK, nK, -GAP * .62, B * .42), on(K, dK, nK, -GAP * .28, B * .42), on(K, dK, nK, .004, B * .97));
    const cr = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), v3 = new THREE.Vector3();
    for (let i = 0; i <= SN; i++) { cr.getPoint(i / SN, v3); spine.put(i, v3.x, -BOARD_H / 2 + .002, v3.z); spine.put(SN + 1 + i, v3.x, BOARD_H / 2 - .002, v3.z) } spine.done();

    /* corps d'ouvrage */
    for (let c = 0; c <= COLS; c++) { const s = SS[c] - GAP; R.bot.x[c] = K.x + dK[0] * s; R.bot.z[c] = K.z + dK[1] * s; L.bot.x[c] = F.x + dF[0] * s; L.bot.z[c] = F.z + dF[1] * s }
    const hol = lerp(.016, .004, open); setBlock(R, 1, 1 - f, hol); setBlock(L, -1, f, hol);

    /* tranchefiles */
    const main = f < .5 ? R : L;
    for (const { g, sg: ys } of bands) {
      for (let j = 0; j <= 6; j++) for (let i = 0; i <= 12; i++) {
        const q = at(main, 0, i / 12), th = j / 6 * Math.PI * 2, out = (f < .5 ? -1 : 1) * .004; g.put(j * 13 + i, q.x + out + Math.cos(th) * .006, ys * (PAGE_H / 2 + .001) + Math.sin(th) * .0065, q.z);
      } g.done(); }

    /* feuilles : la première et la dernière suivent leur plat ; celles du milieu ondulent */
    for (let i = 0; i < n; i++) {
      const lf = leaves[i], p = P[i], restR = p <= .0005, restL = p >= .9995;
      const seen = restR ? (i === 0 || P[i - 1] > .0005) : restL ? (i === n - 1 || P[i + 1] < .9995) : true;
      lf.mF.visible = lf.mB.visible = seen; if (!seen && !marks[i]) continue;
      const stiff = i === 0 || i === n - 1, air = !restR && !restL && !stiff;
      if (air) {
        drape(sheets[i]);
        // La feuille part de sa place dans la pile, pas du dessus : l'écart s'efface pendant qu'elle se lève
        const near = Math.min(p, 1 - p) / .08;
        if (near < 1) {
          const right = p < .5, up = (right ? R : L).up, k = 1 - smooth(near); lie(i, right, P, hR, hL);
          for (const o of rows) for (let c = 0; c <= COLS; c++) { o.x[c] += (tmp.x[c] - up.x[c]) * k; o.z[c] += (tmp.z[c] - up.z[c]) * k }
        }
      }
      // En l'air, la feuille laisse passer un peu de lumière
      const glow = air ? .2 * Math.sin(Math.PI * p) : 0;
      for (const m of [lf.mF, lf.mB]) (m.material as THREE.MeshStandardMaterial).emissiveIntensity = glow;
      // Sous une autre page, seul le bord supérieur sert : il porte l'onglet
      for (let j = seen ? 0 : ROWS; j <= ROWS; j++) {
        const yn = j / ROWS, y = (yn - .5) * PAGE_H; let cv = tmp, dz: number;
        if (restR || restL) {
          cv = tmp; dz = EPS * (restR ? n - i : i + 1) * .5; if (j === 0 || !seen) lie(i, restR, P, hR, hL);
        } else {
          // Les plats sont rigides : leur feuille reste collée au corps d'ouvrage
          dz = EPS * lerp(n - i, i + 1, p) * .5;
          cv = stiff ? (i === 0 ? L.up : R.up) : rows[j];
        }
        for (let c = 0; c <= COLS; c++) lf.grid.put(j * (COLS + 1) + c, cv.x[c], air ? ys[j][c] : y, cv.z[c] + dz);
      }
      if (seen) lf.grid.done();
    }
    /* onglets : ils suivent le bord supérieur de leur feuille */
    for (const t of tabs) {
      const q = leaves[t.i].grid.pos, o = ROWS * (COLS + 1);
      // Sous une autre page, l'onglet s'arrête au bord : sinon son pied percerait la page du dessus
      const seen = leaves[t.i].mF.visible, y0 = PAGE_H / 2 - (seen ? .02 : 0), up = seen ? EPS * 2 : 0;
      // Le dessin est coupé avec le pied, pas tassé : le nom de l'onglet ne bouge pas quand une page le recouvre
      const foot = seen ? 0 : .02 / (TAB_H + .02);
      if (t.g.uv[1] !== foot) { for (let c = 0; c <= 8; c++) t.g.uv[c * 2 + 1] = foot; t.g.geo.attributes.uv.needsUpdate = true }
      for (let c = 0; c <= 8; c++) {
        const s = Math.pow(t.mk.x + TAB_W * c / 8, 1 / 1.7) * COLS, c0 = Math.min(COLS - 1, Math.floor(s)), u = s - c0, k = (o + c0) * 3;
        const x = lerp(q[k], q[k + 3], u), z = lerp(q[k + 2], q[k + 5], u) + up, dy = lerp(q[k + 1], q[k + 4], u) - PAGE_H / 2; t.g.put(c, x, y0 + dy, z); t.g.put(9 + c, x, PAGE_H / 2 + TAB_H + dy, z);
      } t.g.done();
    }
    /* signet */
    const rb = f < .5 || p1 < .5 ? R : L, q0 = { ...at(rb, .3, .55) }, q1 = { x: q0.x + (rb === R ? -.028 : .028), z: q0.z }, yT = -PAGE_H / 2;
    for (let j = 0; j <= 26; j++) {
      const t = j / 26 * .22, over = Math.max(0, t - .035), fall = smooth(clamp(over / .085, 0, 1)), wv = Math.sin(over * 22) * .02;
      for (let c = 0; c <= 3; c++) { const u = c / 3, z = lerp(q0.z, q1.z, u); ribbon.put(j * 4 + c, lerp(q0.x, q1.x, u) + wv, yT + .02 - t * (1 - .25 * fall) + (j === 26 ? Math.abs(u - .5) * .03 : 0), lerp(z, .003 + .0025 * Math.sin(t * 40), fall)) }
    } ribbon.done();

    /* ombre de contact, ajustée à l'emprise du livre sur la table */
    extent.l = Math.min(F.x + Math.min(0, dF[0]) * BOARD_W, K.x + Math.min(0, dK[0]) * BOARD_W, -.03); extent.r = Math.max(k0 < .5 ? K.x : F.x, K.x + Math.max(0, dK[0]) * BOARD_W, .03);
    contact.scale.set((extent.r - extent.l) / .74, BOARD_H / .74, 1); contact.position.x = (extent.l + extent.r) / 2 + .012; contact.position.y = -.014;
  }
  // Côté vers lequel le dos s'arrondit : à gauche livre fermé, à droite livre retourné
  function closedSide(p0: number, p1: number) { return p1 > .001 ? 1 : p0 < .999 ? -1 : 0 }

  return { book, leaves, front, back, tabs, pickables, update, extent, repaint() { paintSpine(); tabs.forEach((t) => t.paint()) } };
}

/* ---------- table et lumière ---------- */
export function createTable() {
  const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(5, 5); t.offset.set(.13, .31); t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ map: t, roughness: .6 }));
  m.receiveShadow = true; m.renderOrder = 1; // en dernier : le bois caché par le livre n'est pas calculé
  return { mesh: m, setWood(im: HTMLImageElement) { t.image = im; t.needsUpdate = true } };
}
// Une pièce sombre avec une grande fenêtre et deux panneaux clairs : c'est ce qui se reflète dans la dorure
export function createRoom(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x6e6254);
  const panel = (x: number, y: number, z: number, w: number, h: number, col: number, k: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m) };
  panel(-5, 4, 5, 5, 5, 0xfff1dc, 7); panel(4, 3, 7, 4, 3, 0xffe2b8, 3); panel(0, -6, 5, 8, 2, 0xd9e6ff, 1.4); panel(0, 0, 9, 7, 7, 0xffffff, 1);
  const g = new THREE.PMREMGenerator(renderer), rt = g.fromScene(s, .03); g.dispose(); return rt.texture;
}
