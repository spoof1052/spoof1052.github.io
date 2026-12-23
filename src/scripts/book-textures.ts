// État des textures des pages : lesquelles sont à jour, lesquelles redessiner et dans quel ordre, les plus proches d'abord.
export function createTextures(o: {
  count: number;
  current: () => number;
  busy: () => boolean;
  moving: () => boolean;
  width: (pi: number) => number;
  draw: (pi: number, width: number, resized: boolean, over?: (c: CanvasRenderingContext2D) => void) => void;
}) {
  const fresh = Array(o.count).fill(false) as boolean[], widths = Array(o.count).fill(0) as number[];
  let ready = false, preparing = false;
  function print(pi: number, over?: (c: CanvasRenderingContext2D) => void) {
    if (pi < 0 || pi >= o.count) return;
    const width = o.width(pi), resized = widths[pi] !== width;
    o.draw(pi, width, resized, over); widths[pi] = width; fresh[pi] = true;
  }
  function ensure(pi: number) { if (pi >= 0 && pi < o.count && !fresh[pi]) print(pi) }
  function around() { for (let pi = 2 * o.current() - 3; pi <= 2 * o.current() + 2; pi++) ensure(pi) }
  function prepare() {
    const center = 2 * o.current();
    const next = fresh.map((ok, pi) => ok ? -1 : pi).filter((pi) => pi >= 0)
      .sort((a, b) => Math.abs(a - center) - Math.abs(b - center))[0];
    preparing = ready && next !== undefined; if (!preparing) return;
    if (!o.busy()) ensure(next);
    setTimeout(prepare, o.moving() ? 150 : 24);
  }
  function resume() { if (!preparing) prepare() }
  return {
    ensure, around,
    print,
    stale() { fresh.fill(false) },
    start() { ready = true; prepare() },
    resume,
    resized() {
      fresh.forEach((ok, pi) => { const width = widths[pi]; if (ok && Math.abs(o.width(pi) / width - 1) > .04) fresh[pi] = false });
      return !fresh.every(Boolean);
    },
  };
}
