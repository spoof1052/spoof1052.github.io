"""Fabrique la texture de chêne de l'établi (public/livre/chene.jpg). Relancer seulement pour changer le bois.
   python3 scripts/texture-table.py   (dépend de numpy et Pillow)"""
import numpy as np
from PIL import Image

N, PLANKS = 2048, 7
rng = np.random.default_rng(12)

def noise(h, w, cy, cx):
    """Bruit lisse : cy × cx cellules, interpolées en cubique jusqu'à h × w."""
    g = rng.random((max(cy, 2), max(cx, 2))).astype(np.float32)
    return np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC))

out = np.zeros((N, N, 3), np.float32)
edges = np.linspace(0, N, PLANKS + 1).astype(int)
light, dark = np.array([224, 199, 160], np.float32), np.array([176, 139, 96], np.float32)
for a, b in zip(edges[:-1], edges[1:]):
    h = b - a
    u = np.linspace(0, 4, N, dtype=np.float32)[None]
    v = np.linspace(0, .57, h, dtype=np.float32)[:, None]
    # Bois massif : la planche coupe des cernes autour du cœur du tronc, d'où les flammes
    centre, depth, slope = rng.uniform(-.1, .67), rng.uniform(.06, .3), rng.uniform(-.07, .07)
    warp = (noise(h, N, 3, 6) - .5) * .11 + (noise(h, N, 9, 22) - .5) * .016
    r = np.sqrt((v - centre) ** 2 + (depth + slope * u + warp) ** 2) + (noise(h, N, 60, 40) - .5) * .003
    ring = (r * 62) % 1
    grain = np.where(ring < .8, ring / .8, (1 - ring) / .2) ** 1.7
    fibre = noise(h, N, h // 2, 90) * .6 + noise(h, N, h, 240) * .4
    pore = np.clip((noise(h, N, h, 420) - .80) * 6, 0, 1) * (.35 + .65 * grain)
    t = .10 + .34 * grain + .34 * (fibre - .5) + .20 * (noise(h, N, 2, 5) - .5)
    col = light + (dark - light) * np.clip(t, 0, 1)[..., None]
    col *= (1 - .32 * pore)[..., None] * rng.uniform(.93, 1.05)
    # Joint entre deux planches, avec un léger chanfrein
    d = np.minimum(np.arange(h), h - 1 - np.arange(h)).astype(np.float32)[:, None, None]
    col *= 1 - .72 * np.exp(-(d / 1.6) ** 2) - .13 * np.exp(-d / 7)
    out[a:b] = col
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save('public/livre/chene.jpg', quality=80, progressive=True)
