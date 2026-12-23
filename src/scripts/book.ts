// Livre 3D de la page d'accueil : les pages (book-pages.ts) sont dessinées dans des canvas,
// puis posées sur le modèle 3D du livre (book-model.ts). Ici : scène, textures, caméra, navigation.
import * as THREE from 'three';
import { createBook, createTable, createRoom, normals, crisp, PAGE_H, TOP_Z } from './book-model';
import { Paper } from './book-paper';
import { createBookPosition, FICHE_STORAGE_KEY } from './book-position';
import { createPages, type Data } from './book-pages';
import { F, rr, PENCIL, PAPER, SLAB, SANS, PW, PH, type Region } from './book-draw';

/* ---------- données envoyées par Book.astro ---------- */
const D: Data = JSON.parse(document.getElementById('book-data')!.textContent!);
const T = D.t;
const imgs: Record<string, HTMLImageElement> = {};
const loadImg = (k: string, src: string) => new Promise<void>((r) => { const im = new Image(); im.onload = () => { imgs[k] = im; im.decode().catch(() => {}).then(() => r()) }; im.onerror = () => r(); im.src = src });
const printed = createPages(D, imgs, () => draft), { pages, pageOf, spreadOf, marks } = printed;
const n = pages.length / 2; // nombre de feuilles

/* ---------- textures ---------- */
const small = matchMedia('(max-width:700px)').matches;
const CW = small ? 768 : 1024, CH = Math.round(PH * CW / PW);

/* ---------- scène ---------- */
const stage = document.getElementById('stage')!, $ = (id: string) => document.getElementById(id)!;
let renderer: THREE.WebGLRenderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }) } catch { location.replace(D.classicHref); throw new Error('webgl') }
// Une seule définition, en mouvement comme à l'arrêt : celle de l'écran, pixel pour pixel. La netteté du texte vient de la
// matière des pages (voir « crisp »). Seule limite : un très grand écran, au-delà de 9 millions de pixels.
// Un téléphone très dense (3 pixels par point) qui peine peut descendre à 2 pendant le mouvement, jamais en dessous.
const area = () => Math.max(1, innerWidth * innerHeight), dpr = () => devicePixelRatio || 1;
const fullRatio = () => Math.max(Math.min(dpr(), 1.25), Math.min(dpr(), 3, Math.sqrt(9e6 / area())));
let effort = 0; // 0 : tout ; 1 : définition 2 pendant le mouvement, sur un téléphone très dense seulement
const motionRatio = () => effort ? Math.min(fullRatio(), Math.max(2, fullRatio() * .66)) : fullRatio();
renderer.setPixelRatio(fullRatio()); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NeutralToneMapping;
stage.prepend(renderer.domElement);
const FOV = 22, TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2)); // champ vertical de la zone du livre
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, .25, 40);
scene.background = new THREE.Color(0xb08d5f); scene.environment = createRoom(renderer); scene.environmentIntensity = .62;
// « pose » incline la table entière (comme si on déplaçait la caméra) ; « inner » place le livre sur la table
const pose = new THREE.Group(), inner = new THREE.Group(); pose.add(inner); scene.add(pose);
const sun = new THREE.DirectionalLight(0xfff4e4, 2.55); sun.position.set(-2, 1.9, 4); sun.castShadow = true;
sun.shadow.mapSize.setScalar(1024); Object.assign(sun.shadow.camera, { left: -1.75, right: 1.75, top: 1.5, bottom: -1.5, near: .5, far: 9 });
sun.shadow.bias = -.0004; sun.shadow.normalBias = .006; sun.shadow.radius = 4;
const table = createTable(); pose.add(sun, sun.target, table.mesh);

const model = createBook(n, marks, PENCIL, printed.drawMark, printed.drawSpine);
inner.add(model.book);
const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy()); // la lecture en quatre points fait le reste
const tex = (cv: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(cv); t.anisotropy = maxAniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t };
const mkCanvas = (w = CW, h = CH) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
// Matière qui porte la page (i, côté) : le plat pour les deux couvertures, la feuille pour les autres
const matOf = (i: number, sd: number) => (i === 0 && !sd ? model.front.face : i === n - 1 && sd ? model.back.face : sd ? model.leaves[i].mB : model.leaves[i].mF).material as THREE.MeshStandardMaterial;
// Une texture par page, à la taille de l'écran. Elles sont toutes dessinées dans la même feuille de brouillon,
// puis envoyées à la carte graphique : une seule grande image en mémoire, au lieu d'une par page.
const draft = mkCanvas(), prints = pages.map((_, pi) => { const t = tex(draft); matOf(pi >> 1, pi % 2).map = t; return t });
const masks = [false, true].map((isBack) => {
  const cv = mkCanvas(1024, PH), t = tex(cv, false), m = matOf(isBack ? n - 1 : 0, +isBack); m.roughnessMap = m.metalnessMap = t;
  return () => { printed.coverMask(isBack, cv); t.needsUpdate = true };
});
function repaint() {
  fresh.fill(false); printed.reset(); masks.forEach((m) => m()); model.repaint(); posed = false; around(); wake();
}
// Les pages sont dessinées à la demande : celles qu'on voit et leurs voisines tout de suite, les autres une par une
// quand le livre est immobile. Le chargement ne bloque pas, et aucune page n'arrive sans son texte.
const fresh: boolean[] = Array(2 * n).fill(false), widths: number[] = Array(2 * n).fill(0);
const maxTex = Math.min(renderer.capabilities.maxTextureSize, 4096), memory = small ? 170e6 : 340e6;
// Largeur d'une page dessinée : deux points par pixel d'écran (jusqu'à 3 par pixel CSS), pour la lecture en quatre points,
// dans la limite de la mémoire prévue pour l'ensemble des pages
function pageWidth(pi: number) {
  const closed = pi === 0 || pi === 2 * n - 1, px = stage.clientHeight * Math.max(fullRatio(), Math.min(dpr() * 2, 3)) / (2 * (distance(closed) - TOP_Z) * TAN);
  const cap = Math.sqrt(memory / (2 * n) / (PH / PW * 4 * 4 / 3));
  return Math.max(256, Math.min(maxTex, cap, Math.ceil(px * 1.03 / 32) * 32)) & ~3;
}
function print(pi: number, over?: (c: CanvasRenderingContext2D) => void) {
  const W = pageWidth(pi), H2 = Math.round(PH * W / PW), t = prints[pi];
  if (draft.width !== W || draft.height !== H2) { draft.width = W; draft.height = H2 }
  printed.paint(pi, draft); over?.(draft.getContext('2d')!);
  if (widths[pi] !== W) { t.dispose(); widths[pi] = W }
  t.needsUpdate = true; renderer.initTexture(t); fresh[pi] = true;
}
function ensure(pi: number) { if (pi >= 0 && pi < 2 * n && !fresh[pi]) print(pi) }
function around() { for (let pi = 2 * reading.cur - 3; pi <= 2 * reading.cur + 2; pi++) ensure(pi) }
let ready = false, preparing = false;
function prepare() {
  const next = fresh.map((ok, pi) => ok ? -1 : pi).filter((pi) => pi >= 0).sort((a, b) => Math.abs(a - 2 * reading.cur) - Math.abs(b - 2 * reading.cur))[0];
  preparing = ready && next !== undefined; if (!preparing) return;
  if (!running && !fly) ensure(next);
  setTimeout(prepare, running ? 150 : 24);
}
// La fenêtre a changé de taille : les pages sont redessinées à leur nouvelle taille une fois le geste fini
let retouch: ReturnType<typeof setTimeout>;
function resize() {
  clearTimeout(retouch); retouch = setTimeout(() => {
    widths.forEach((w, pi) => { if (fresh[pi] && Math.abs(pageWidth(pi) / w - 1) > .04) fresh[pi] = false });
    if (fresh.every(Boolean)) return; around(); wake(); if (!preparing) prepare();
  }, 200);
}
// La carte graphique peut perdre sa mémoire (onglet resté longtemps en arrière-plan) : on redessine tout
renderer.domElement.addEventListener('webglcontextrestored', () => { scene.environment = createRoom(renderer); repaint(); if (!preparing) prepare() });

/* ---------- pose du livre ---------- */
const H = PAGE_H;
const Pp = Array(n).fill(0), V = Array(n).fill(0), Tg = Array(n).fill(0), S = Array(n).fill(1);
// Les feuilles du milieu suivent la simulation du papier ; les deux plats, rigides, un simple ressort.
const sheet = Array.from({ length: n }, () => new Paper()), rigid = (i: number) => i === 0 || i === n - 1;
let drag: { i: number; dir: number; p: number; s: number; y: number } | null = null;
const mq = matchMedia('(max-width:700px)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let q: ReturnType<typeof setInterval>; // tourne plusieurs pages à la suite
const reading = createBookPosition({ pages: pages.length, phone: () => mq.matches });
// [x du livre, y du livre, rotation du livre sur la table, inclinaison de la table, pivot de la table]
const POSES: Record<string, number[]> = {
  closed: [-.47, .02, .17, -.55, .22], back: [.47, .02, -.17, -.55, -.22],
  center: [0, 0, 0, -.1, 0], right: [-.5, 0, 0, -.06, 0], left: [.5, 0, 0, -.06, 0],
};
const pz = [...POSES.closed], vz = Array(pz.length + 1).fill(0), GLIDE = 7; // vitesses (la dernière : distance de la caméra), et raideur du mouvement
function poseName() { if (reading.cur === 0) return 'closed'; if (reading.cur === n) return 'back'; return mq.matches ? reading.side : 'center' }
// Distance de la caméra pour que le livre, fermé ou ouvert, tienne dans la fenêtre
function distance(closed: boolean) {
  const needW = closed ? (mq.matches ? .76 : .68) : mq.matches ? .54 : 1.2, needH = closed ? .8 : mq.matches ? .8 : .83;
  return Math.max(needH / TAN, needW / (TAN * stage.clientWidth / stage.clientHeight)) + TOP_Z;
}
function fit() {
  // Le canvas couvre toute la fenêtre (la table passe sous l'en-tête et les boutons), mais la caméra
  // est cadrée sur la zone du livre : une page qui se soulève n'est donc jamais coupée.
  const w = stage.clientWidth, h = stage.clientHeight, r = stage.getBoundingClientRect(), W = renderer.domElement.clientWidth, H2 = renderer.domElement.clientHeight;
  if (!w || !h) return;
  // Redimensionner recrée toute l'image : seulement si la fenêtre a vraiment changé
  const size = W + 'x' + H2 + '@' + dpr(), resized = size !== lastSize; if (resized) { lastSize = size; setRatio(motionRatio()); renderer.setSize(W, H2, false); resize() }
  camera.aspect = w / h;
  camera.userData.d = distance(reading.cur === 0 || reading.cur === n);
  camera.setViewOffset(w, h, -r.left, -r.top, W, H2);
  wake(); if (resized) draw();
}
let lastSize = '';
camera.userData.d = 5; camera.position.set(0, 0, 5);

/* ---------- animation : on ne calcule d'images que lorsque quelque chose bouge ---------- */
let last = 0, begun = 0, running = false, spent = 0, count = 0, before = 0, slow = 0, locked = false, posed = false;
function wake() { if (!running) { running = true; last = begun = 0; spent = count = 0; setRatio(motionRatio()); requestAnimationFrame(frame) } }
// Redessine sans lancer d'animation (un bouton qui s'enfonce, par exemple)
function touch() { if (!running) draw() }
// Si les images tardent deux fois de suite sur un téléphone très dense, on baisse un peu la définition. Si cela n'accélère rien (téléphone bridé à
// 30 images par seconde pour économiser la batterie), on revient en arrière et on n'y touche plus.
function pace() {
  const mean = spent / count; spent = count = 0; if (locked) return;
  if (before && mean > before * .92) { effort = 0; locked = true } else { before = 0; slow = mean > 21 ? slow + 1 : 0; if (slow > 1 && !effort && fullRatio() > 2) { before = mean; effort = 1 } }
  setRatio(motionRatio());
}
function setRatio(r: number) { if (renderer.getPixelRatio() !== r) renderer.setPixelRatio(r) }
const settled = () => !drag && Pp.every((p, i) => p === Tg[i] && sheet[i].still);

/* ---------- « Lire la fiche » : la page se détache du livre et vient remplir l'écran ----------
   La feuille volante part de la forme exacte de la page (sommet par sommet) et finit à plat devant la caméra.
   Le bord extérieur part en premier : la page se décolle comme si on la tirait. Au retour, on joue le film à l'envers. */
type Fly = { mesh: THREE.Mesh; from: Float32Array; i: number; sd: number; t: number; dir: 1 | -1; done: () => void };
let fly: Fly | null = null;
const veil = $('veil'), FLY = .95;
const blank = (() => { const c = mkCanvas(64, 91), x = c.getContext('2d')!; x.fillStyle = PAPER; x.fillRect(0, 0, 64, 91); return tex(c) })();
const store = { set(k: string, v: string) { try { sessionStorage.setItem(k, v) } catch { /* stockage bloqué : pas d'effet à l'arrivée */ } }, take(k: string) { try { const v = sessionStorage.getItem(k); sessionStorage.removeItem(k); return v } catch { return null } } };
function takeOff(pi: number, dir: 1 | -1, done: () => void) {
  land(); reading.setBusy(true); const i = Math.floor(pi / 2), sd = pi % 2; draw(); // la page est posée : sa géométrie est à jour
  const src = sd ? model.leaves[i].mB : model.leaves[i].mF, mat = matOf(i, sd), geo = src.geometry.clone();
  geo.applyMatrix4(src.matrixWorld);
  const mesh = new THREE.Mesh(geo, crisp(mat.clone())); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  mat.map = blank; fly = { mesh, from: Float32Array.from(geo.attributes.position.array), i, sd, t: dir > 0 ? 0 : 1, dir, done }; wake();
}
const chrome = (o: number) => document.querySelectorAll<HTMLElement>('.book-head, .foot').forEach((e) => { e.style.opacity = o === 1 ? '' : String(o) });
// Retire la feuille volante et remet la page dans le livre
function land() {
  if (!fly) return; const { mesh, i, sd } = fly; fly = null; reading.setBusy(false); posed = false;
  matOf(i, sd).map = (mesh.material as THREE.MeshStandardMaterial).map; scene.remove(mesh); mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); veil.style.opacity = '0'; chrome(1);
}
const corner = new THREE.Vector3(), eye = new THREE.Vector3();
function flap() {
  if (!fly) return; const { mesh, from, sd, t } = fly, pos = mesh.geometry.attributes.position, uv = mesh.geometry.attributes.uv;
  // Rectangle d'arrivée : face à la caméra, juste assez près pour déborder de l'écran
  camera.updateMatrixWorld(); eye.copy(camera.position);
  const at = (x: number, y: number) => { corner.set(x, y, .5).unproject(camera).sub(eye); return [corner.x / -corner.z, corner.y / -corner.z] };
  const [l, b] = at(-1, -1), [r, u] = at(1, 1), q = Math.max(.3, .94 * Math.min(1 / (r - l), H / (u - b))), cx = eye.x + (l + r) / 2 * q, cy = eye.y + (b + u) / 2 * q, cz = eye.z - q;
  for (let k = 0; k < pos.count; k++) {
    const s = uv.getX(k), v = uv.getY(k), x = sd ? .5 - s : s - .5; // s = 0 à la reliure
    const lag = .3 * (1 - s) + .08 * v, e = Math.min(1, Math.max(0, (t * 1.38 - lag))), m = e * e * e * (e * (e * 6 - 15) + 10);
    const wob = Math.sin(Math.PI * m) * .05 * Math.sin(s * 5 + t * 7);
    pos.setXYZ(k, from[k * 3] + (cx + x - from[k * 3]) * m, from[k * 3 + 1] + (cy + (v - .5) * H - from[k * 3 + 1]) * m, from[k * 3 + 2] + (cz - from[k * 3 + 2]) * m + wob + .002);
  }
  pos.needsUpdate = true; normals(mesh.geometry);
  veil.style.opacity = String(Math.min(1, Math.max(0, (t - .68) / .24)));
  chrome(Math.max(0, 1 - t / .3)); // l'en-tête et les boutons s'effacent devant la page
}
function openFiche(r: Region) {
  if (reading.isBusy() || reading.isHeld()) return; const pi = pageOf('p-' + r.fiche), href = r.href!;
  if (reduce.matches || !visible().includes(pi) || !settled()) { location.assign(href); return }
  const pre = document.createElement('link'); pre.rel = 'prefetch'; pre.href = href; document.head.append(pre);
  takeOff(pi, 1, () => {
    store.set(FICHE_STORAGE_KEY, new URL(href, location.href).pathname); store.set('livre-retour', r.fiche!);
    history.replaceState(null, '', '#' + r.fiche); location.assign(href);
  });
}
// Retour d'une fiche : le livre est déjà ouvert à la bonne page, et la feuille vient s'y reposer
function comeBack(slug: string) {
  const pi = pageOf('p-' + slug); if (pi < 0 || reduce.matches) return false;
  if (!fly) { openAt(...spreadOf(pi)); veil.style.opacity = '1'; takeOff(pi, -1, land) } else { fly.dir = -1; fly.done = land; wake() }
  return true;
}
// Livre ouvert d'emblée à un endroit, sans animation
function openAt(at: number, sd: 'left' | 'right') {
  clearInterval(q); reading.openAt(at, sd); for (let i = 0; i < n; i++) { sheet[i].set(Tg[i] = Pp[i] = i < at ? 1 : 0); V[i] = 0 }
  posed = false; ui(); POSES[poseName()].forEach((v, i) => { pz[i] = v }); vz.fill(0); camera.position.z = camera.userData.d;
}
// Un bouton imprimé sur la page s'enfonce brièvement quand on le touche
function press(pi: number, r: Region) {
  if (!settled()) return;
  print(pi, (c) => { c.fillStyle = 'rgba(181,83,46,.45)'; rr(c, r.x, r.y, r.w, r.h, 6); c.fill() }); touch();
  setTimeout(() => { print(pi); touch() }, 190);
}

function step(real: number) {
  // Sur un appareil lent, la physique avance en plusieurs petits pas pour garder la même vitesse
  const steps = Math.ceil(real / .02), dt = real / steps;
  for (let st = 0; st < steps; st++) physics(dt);
  const tg = POSES[poseName()]; let rest = settled();
  // La vue suit un ressort sans rebond : elle prend de la vitesse, glisse, puis ralentit. Si on change d'avis en route,
  // elle repart de sa vitesse du moment, sans à-coup. La formule est exacte, donc la même à 30, 60 ou 120 images par seconde.
  const decay = Math.exp(-GLIDE * real);
  const glide = (i: number, a: number, b: number) => {
    const d = a - b; if (reduce.matches || (Math.abs(d) < .0003 && Math.abs(vz[i]) < .004)) { vz[i] = 0; return b }
    const m = (vz[i] + GLIDE * d) * real; rest = false; vz[i] = (vz[i] - GLIDE * m) * decay; return b + (d + m) * decay;
  };
  for (let i = 0; i < pz.length; i++) pz[i] = glide(i, pz[i], tg[i]);
  camera.position.z = glide(pz.length, camera.position.z, camera.userData.d);
  if (fly) {
    fly.t = Math.min(1, Math.max(0, fly.t + fly.dir * real / FLY)); rest = false;
    if (fly.t === (fly.dir > 0 ? 1 : 0)) { rest = true; const f = fly.done; fly.done = () => {}; f() }
  }
  return rest;
}
function draw() {
  // Formes et ombres ne sont recalculées que si une page ou le livre a bougé depuis la dernière image
  const still = settled(); if (!still || !posed) model.update(Pp, V, S, sheet);
  // L'ombre suit la page à chaque image : en retard d'une seule, la page se ferait de l'ombre à elle-même et clignoterait
  const place = pz[0] + ',' + pz[1] + ',' + pz[2]; if (!posed || !still || fly || place !== lastPlace) renderer.shadowMap.needsUpdate = true;
  posed = still; lastPlace = place;
  inner.position.set(pz[0], pz[1], 0); inner.rotation.z = pz[2]; pose.rotation.set(pz[3], pz[4], 0); flap();
  renderer.render(scene, camera);
}
let lastPlace = '';
function frame(ts: number) {
  if (last && ts - last < 250) { spent += ts - last; count++ }
  // Les premières images d'un mouvement sont parfois plus longues : on ne rattrape pas ce retard, sinon la vue sauterait
  const real = Math.min(begun++ < 4 ? .017 : .07, (ts - (last || ts)) / 1000) || .016; last = ts;
  const rest = step(real);
  if (count >= 14) pace();
  draw();
  if (rest) { running = false; if (renderer.getPixelRatio() !== fullRatio()) { setRatio(fullRatio()); draw() } } else requestAnimationFrame(frame);
}
function physics(dt: number) {
  for (let i = 0; i < n; i++) {
    const held = drag && drag.i === i ? drag : null;
    if (reduce.matches) { if (held) { Pp[i] = held.p; sheet[i].u.fill(held.p) } else sheet[i].set(Pp[i] = Tg[i]); V[i] = 0; S[i] = 1; continue }
    if (!rigid(i)) { if (held) sheet[i].hold(held.s, held.y, held.p); sheet[i].step(dt); continue }
    if (held) {
      const np = Pp[i] + (held.p - Pp[i]) * Math.min(1, dt * 20); V[i] = (np - Pp[i]) / dt; Pp[i] = np;
      S[i] += (-held.dir - S[i]) * Math.min(1, dt * 9);
    } else {
      // Un plat est plus lourd qu'une page : il tourne plus lentement
      V[i] += ((Tg[i] - Pp[i]) * 42 - V[i] * 12) * dt; Pp[i] += V[i] * dt;
      if (Pp[i] < 0) { Pp[i] = 0; V[i] = 0 } if (Pp[i] > 1) { Pp[i] = 1; V[i] = 0 }
      S[i] += ((V[i] >= 0 ? 1 : -1) - S[i]) * Math.min(1, dt * 5);
      if (Math.abs(Tg[i] - Pp[i]) < .001 && Math.abs(V[i]) < .02) { Pp[i] = Tg[i]; V[i] = 0 }
    }
    sheet[i].u.fill(Pp[i]);
  }
  if (reduce.matches) return;
  for (let i = 0; i < n - 1; i++) Paper.separate(sheet[i], sheet[i + 1]);
  for (let i = 1; i < n - 1; i++) { const s = sheet[i]; Pp[i] = s.still ? s.target : s.mean(); V[i] = s.speed() }
}

/* ---------- navigation ---------- */
// Pages visibles : les deux pages de la double page, ou une seule sur téléphone
function visible(): number[] {
  return reading.visible();
}
const linksBox = $('links');
function ui() {
  const vis = visible(); around();
  $('label').textContent = reading.cur === 0 ? T.open : vis.map((p) => pages[p].short).join(' · ');
  $('ctrl').style.setProperty('--done', String(reading.cur === 0 ? 0 : (vis[vis.length - 1] + 1) / pages.length)); // avancée dans le livre
  ($('prev') as HTMLButtonElement).disabled = reading.cur === 0; ($('next') as HTMLButtonElement).disabled = reading.cur === n;
  // Liens de la page visible, aussi en HTML : utilisables au clavier et par les lecteurs d'écran
  linksBox.replaceChildren(...vis.flatMap((p) => {
    const regs = printed.zones(p).filter((r) => r.href && r.label && !(r.mail && r.label.includes('@')));
    if (!regs.length) return [];
    const g = document.createElement('span');
    if (regs[0].group) { const b = document.createElement('b'); b.textContent = pages[p].short + ' :'; g.append(b) }
    g.append(...regs.map((r) => {
      const a = document.createElement('a'); a.textContent = r.label!.replace(' →', '');
      a.href = r.mail ? '#contact' : r.href!; if (/^https?:/.test(r.href!)) { a.target = '_blank'; a.rel = 'noopener' }
      if (r.fiche) a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); openRegion(r) });
      if (r.mail) a.addEventListener('click', (e) => { e.preventDefault(); openRegion(r) });
      return a;
    }));
    return [g];
  }));
  fit();
}
function turn(i: number, t: number) { posed = false; Tg[i] = t; if (!rigid(i)) sheet[i].turn(t); wake() }
function next() { const result = reading.next(); if (result.status === 'refused') return; if (result.turn) turn(result.turn.sheet, result.turn.to); ui() }
function prev() { const result = reading.prev(); if (result.status === 'refused') return; if (result.turn) turn(result.turn.sheet, result.turn.to); ui() }
function go(t: number, sd: 'left' | 'right' = 'left') {
  if (!reading.startTrajet(t, sd)) return; clearInterval(q);
  const step = () => { const result = reading.trajetStep(); if (result.status === 'refused') { clearInterval(q); return } if (result.status === 'step') turn(result.turn.sheet, result.turn.to); else clearInterval(q); ui() };
  step(); q = setInterval(step, reduce.matches ? 0 : 170);
}
const goPage = (pi: number) => { const [t, sd] = spreadOf(pi); go(t, sd) };
function openRegion(r: Region) {
  if (r.go !== undefined) return goPage(r.go);
  if (r.mail) { location.href = `mailto:${D.contact.user}@${D.contact.domain}`; return }
  if (!r.href) return;
  if (r.fiche) return openFiche(r);
  // Un vrai lien cliqué : marche aussi là où window.open est bloqué
  const a = document.createElement('a'); a.href = r.href;
  if (/^https?:/.test(r.href)) { a.target = '_blank'; a.rel = 'noopener' }
  document.body.append(a); a.click(); a.remove();
}
$('next').onclick = next; $('prev').onclick = prev;
addEventListener('keydown', (e) => { if ((e.target as HTMLElement).closest?.('a,button,input')) return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev() });

/* ---------- pointeur : clic, onglets, glisser ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function cast(e: PointerEvent) { const r = renderer.domElement.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera) }
type Hit = { i: number; sd: number; tab?: boolean; reg?: Region };
function pick(e: PointerEvent): Hit | null {
  cast(e); const hit = ray.intersectObjects(model.pickables.filter((o) => o.visible), false)[0]; if (!hit) return null;
  const { i, side: sd, tab, board, spine } = hit.object.userData as { i: number; side: number; tab?: boolean; board?: boolean; spine?: boolean };
  if (spine) return reading.cur === 0 ? { i: 0, sd: 0 } : reading.cur === n ? { i: n - 1, sd: 1 } : null;
  if (tab) return { i, sd, tab: true };
  // Livre ouvert, le bord d'un plat qui dépasse compte comme la page posée dessus
  if (board && reading.cur > 0 && reading.cur < n) return i === 0 ? { i: reading.cur - 1, sd: 1 } : { i: reading.cur, sd: 0 };
  const u = hit.uv!.x, lx = (sd ? 1 - u : u) * PW, ly = (1 - hit.uv!.y) * PH;
  return { i, sd, reg: printed.zones(i * 2 + sd).find((R) => lx >= R.x && lx <= R.x + R.w && ly >= R.y && ly <= R.y + R.h) };
}
function local(e: PointerEvent) {
  cast(e); inner.updateMatrixWorld(); const inv = new THREE.Matrix4().copy(inner.matrixWorld).invert(); const r = ray.ray.clone().applyMatrix4(inv);
  const t = (TOP_Z - r.origin.z) / r.direction.z; return t > 0 ? r.origin.clone().add(r.direction.clone().multiplyScalar(t)) : null;
}
let pd: { x: number; y: number; h: Hit | null; dir: number; i: number; gx: number; gy: number } | null = null;
stage.addEventListener('pointerdown', (e) => {
  if (e.button > 0 || reading.isBusy() || reading.isHeld()) return; const h = pick(e); let dir = 0; const i = h ? h.i : -1;
  if (h && !h.tab) { if (i === reading.cur && reading.cur < n && (!mq.matches || reading.cur === 0 || reading.side === 'right')) dir = 1; else if (i === reading.cur - 1 && (!mq.matches || reading.cur === n || reading.side === 'left')) dir = -1 }
  const L = local(e); pd = { x: e.clientX, y: e.clientY, h, dir, i, gx: L ? Math.max(-.98, Math.min(.98, L.x)) : dir, gy: L ? (L.y + H / 2) / H : .5 }; stage.setPointerCapture(e.pointerId);
});
let hover: PointerEvent | null = null;
stage.addEventListener('pointermove', (e) => {
  if (!pd) {
    // Survol : au plus une recherche par image, et aucune pendant qu'une page tourne
    if (!hover && !running) requestAnimationFrame(() => { const at = hover; hover = null; if (!at || pd || running) return; const h = pick(at); stage.style.cursor = h && (h.tab || h.reg) ? 'pointer' : 'grab' });
    hover = running ? null : e; return;
  }
  const dx = e.clientX - pd.x;
  if (!drag && pd.dir && Math.abs(dx) > 6 && Math.sign(dx) === -pd.dir && reading.grab(pd.i, pd.dir)) { clearInterval(q); drag = { i: pd.i, dir: pd.dir, p: Pp[pd.i], s: Math.abs(pd.gx), y: pd.gy }; wake(); stage.style.cursor = 'grabbing' }
  if (drag) {
    const L = local(e); if (L) {
      // la page suit le doigt depuis l'endroit où on l'a attrapée
      const sg = drag.dir, lx = Math.max(-1, Math.min(1, L.x)) * sg, g0 = Math.acos(pd.gx * sg), qq = Math.max(0, Math.min(1, (Math.acos(lx) - g0) / (Math.PI - g0)));
      drag.p = sg > 0 ? qq : 1 - qq; wake();
    }
  }
});
function release(e: PointerEvent) {
  if (!pd) return; const dx = e.clientX - pd.x, dy = e.clientY - pd.y;
  if (drag) {
    const { i, dir } = drag, p = drag.p; drag = null; stage.style.cursor = 'grab';
    const turned = dir > 0 ? p > .32 || V[i] > 1.1 : p < .68 || V[i] < -1.1;
    const result = reading.release(i, dir, turned); if (result.status === 'refused') return; if (result.turn) turn(result.turn.sheet, result.turn.to); ui();
  } else if (e.type === 'pointerup') {
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev();
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && pd.h) {
      const h = pd.h;
      if (h.tab) goPage(marks[h.i].page);
      else if (h.reg && reading.cur > 0 && reading.cur < n || h.reg && h.reg.mail) { press(h.i * 2 + h.sd, h.reg!); openRegion(h.reg!) }
      else (h.i < reading.cur ? prev : next)();
    }
  }
  pd = null;
}
stage.addEventListener('pointerup', release); stage.addEventListener('pointercancel', release);
new ResizeObserver(fit).observe(stage); addEventListener('resize', fit); mq.addEventListener('change', ui);

/* ---------- liens profonds : /#travaux, /#contact, /#<projet> ---------- */
function fromHash() {
  if (reading.isHeld() || reading.isBusy()) return;
  const h = decodeURIComponent(location.hash.slice(1)); if (!h) return;
  const pi = printed.pageOfLink(h); if (pi >= 0) setTimeout(() => goPage(pi), 450);
}
addEventListener('hashchange', fromHash);

/* ---------- démarrage ---------- */
camera.position.z = 0; repaint(); ui(); camera.position.z = camera.userData.d; $('load').remove();
// Au retour d'une fiche, on attend que les pages soient dessinées avant de reposer la feuille
const retour = store.take('livre-retour'), back = retour && retour === location.hash.slice(1) && pageOf('p-' + retour) >= 0 && !reduce.matches ? retour : null;
if (back) { veil.style.opacity = '1'; openAt(...spreadOf(pageOf('p-' + back))) } else fromHash();
addEventListener('pageshow', (e) => { if (e.persisted && fly) { store.take('livre-retour'); comeBack(pages[fly.i * 2 + fly.sd].id.slice(2)) } });
Promise.all([
  ...[[400, SANS], [700, SANS], [500, SLAB], [700, SLAB]].map(([w, f]) => document.fonts.load(F(+w, 40, f as string))),
  ...D.projects.map((p) => loadImg(p.slug, `/livre/affiches/${p.slug}.svg`)),
  loadImg('chene', '/livre/chene.webp').then(() => { if (imgs.chene) { table.setWood(imgs.chene); wake() } }),
]).catch(() => {}).then(() => {
  repaint(); ui(); if (back) comeBack(back);
  // Montre une fois à la carte graphique les feuilles encore cachées, sans rien en dessiner : elle prépare
  // leurs matières maintenant, et la première page tournée ne l'attend pas
  const hidden = model.leaves.flatMap((l) => [l.mF, l.mB]).filter((m) => !m.visible);
  for (const m of hidden) { m.visible = true; m.geometry.setDrawRange(0, 0) }
  renderer.render(scene, camera);
  for (const m of hidden) { m.visible = false; m.geometry.setDrawRange(0, Infinity) }
  ready = true; prepare();
});
(window as unknown as Record<string, unknown>).__book = { next, prev, go, goPage, pages, Pp,
  // Pour les captures : fige le livre dans un état donné, sans attendre l'animation
  snap(at: number, sd: 'left' | 'right' = 'left', part = 0, vel = 0) {
    openAt(at, sd); if (part) { Pp[at] = part; V[at] = vel; S[at] = 1 } running = true; setRatio(fullRatio()); draw();
  },
  // Avance la simulation d'un certain temps puis dessine une image
  film(sec: number, hold?: [number, number, number, number]) { for (let t = 0; t < sec; t += 1 / 60) { if (hold) sheet[hold[0]].hold(hold[1], hold[2], hold[3]); step(1 / 60) } setRatio(fullRatio()); draw(); return [settled(), ...Pp] },
  // Même chose sans dessiner, et accès au modèle : pour mesurer que rien ne traverse les plats
  advance(sec: number) { for (let t = 0; t < sec - 1e-6; t += 1 / 60) step(1 / 60); model.update(Pp, V, S, sheet); posed = false }, model,
  view: () => [...pz, camera.position.z], comeBack, flyAt(slug: string, t: number) { if (!fly) takeOff(pageOf('p-' + slug), 1, () => {}); fly!.t = t; running = true; draw() } };
