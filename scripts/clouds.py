"""Cumulus-Wolken im Stil der Wolken aus dem YMC-Logo: viele beleuchtete Bausche,
weiß mit kühlem, blaugrauem Eigenschatten. Ausgabe: transparente WebP."""
import sys, numpy as np, cv2

out = sys.argv[1]
SHADOW = np.array([206, 220, 240], np.float32)[::-1] / 255  # BGR, kühles Blau-Grau
MID = np.array([238, 243, 250], np.float32)[::-1] / 255
L = np.array([-0.35, -0.85, 0.4]); L /= np.linalg.norm(L)

def noise(h, w, s, rng):
    n = rng.standard_normal((h // s + 3, w // s + 3)).astype(np.float32)
    return cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC)[:h, :w]

def periodic(n):
    """Macht ein Rauschfeld horizontal nahtlos kachelbar (Überblendung mit halb verschobener Kopie)."""
    per = n.shape[1]
    x = np.arange(per, dtype=np.float32)
    m = 1 - np.abs(2 * x / (per - 1) - 1)
    return n * m + np.roll(n, per // 2, axis=1) * (1 - m)

def render(w, h, billows, rng, base_y=None, base_soft=18, period=None, pad=0):
    rgb = np.ones((h, w, 3), np.float32)
    a = np.zeros((h, w), np.float32)
    if period:
        en = periodic(noise(h, period, 14, rng) * 0.55 + noise(h, period, 6, rng) * 0.2)
        en = np.tile(en, (1, w // period + 2))
        edge_n = np.roll(en, pad, axis=1)[:, :w]
    else:
        edge_n = noise(h, w, 14, rng) * 0.55 + noise(h, w, 6, rng) * 0.2
    # hinten/oben zuerst, vorne/unten zuletzt
    for (bx, by, r) in sorted(billows, key=lambda b: b[1] + b[2] * 0.3):
        x0, x1 = int(max(0, bx - r - 4)), int(min(w, bx + r + 5))
        y0, y1 = int(max(0, by - r - 4)), int(min(h, by + r + 5))
        if x1 <= x0 or y1 <= y0:
            continue
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        dx, dy = (xx - bx) / r, (yy - by) / r
        d = np.sqrt(dx * dx + dy * dy) + edge_n[y0:y1, x0:x1] * 0.06
        inside = np.clip((1 - d) * r / 7.0, 0, 1)  # weiche Kante
        dz = np.sqrt(np.clip(1 - dx * dx - dy * dy, 0, 1))
        nd = np.clip(dx * L[0] + dy * L[1] + dz * L[2], 0, 1)
        lightv = 0.42 + 0.7 * nd
        lightv = np.clip(lightv, 0, 1)
        # Farbe: Schatten → Mitte → Weiß
        c = np.where(lightv[..., None] < 0.55,
                     SHADOW + (MID - SHADOW) * (lightv[..., None] / 0.55),
                     MID + (1 - MID) * ((lightv[..., None] - 0.55) / 0.45))
        # untere Hälfte jedes Bausches bekommt etwas Kontaktschatten
        c = c * (1 - 0.06 * np.clip(dy, 0, 1)[..., None])
        m = inside[..., None]
        rgb[y0:y1, x0:x1] = rgb[y0:y1, x0:x1] * (1 - m) + c * m
        a[y0:y1, x0:x1] = np.maximum(a[y0:y1, x0:x1], inside)
    if base_y is not None:
        yy = np.arange(h, dtype=np.float32)[:, None]
        cut = np.clip((base_y - yy) / base_soft + 1, 0, 1)
        a *= cut
        # flache, leicht schattige Unterseite
        rgb = rgb * (1 - 0.1 * np.clip((yy - (base_y - 40)) / 40, 0, 1)[..., None])
    # innere Übergänge zwischen den Bauschen weich zeichnen, Silhouette bleibt
    soft = cv2.GaussianBlur(rgb * a[..., None], (0, 0), w * 0.008)
    wsum = cv2.GaussianBlur(a, (0, 0), w * 0.008)[..., None] + 1e-4
    rgb = rgb * 0.45 + (soft / wsum) * 0.55
    # feine Wolkenstruktur
    if period:
        t0 = periodic(noise(h, period, 5, rng) * 0.006 + noise(h, period, 20, rng) * 0.018)
        tex = np.roll(np.tile(t0, (1, w // period + 2)), pad, axis=1)[:, :w]
    else:
        tex = noise(h, w, 5, rng) * 0.006 + noise(h, w, 20, rng) * 0.018
    rgb = rgb + tex[..., None]
    a = cv2.GaussianBlur(a, (0, 0), 1.2)
    return np.dstack([(np.clip(rgb, 0, 1) * 255).astype(np.uint8), (a * 255).astype(np.uint8)])

def mound(rng, w, h, n, cx, width, top, base, rmin, rmax):
    """Billows in Hügelform: Mitte höher, Ränder flacher."""
    bs = []
    for _ in range(n):
        t = rng.uniform(-1, 1)
        x = cx + t * width / 2
        prof = (1 - t * t) ** 0.8
        r = rng.uniform(rmin, rmax) * (0.55 + 0.45 * prof)
        y = base - r * 0.55 - prof * (base - top - r) * rng.uniform(0.55, 1.0)
        bs.append((x, y, r))
    # Grundreihe für eine geschlossene Unterkante
    x = cx - width / 2
    while x < cx + width / 2:
        t = (x - cx) / (width / 2)
        r = rmin * (0.7 + 0.5 * (1 - t * t)) * rng.uniform(0.85, 1.15)
        bs.append((x, base - r * 0.65, r))
        x += r * 0.9
    # Mittelreihe schließt Lücken zwischen Kuppe und Basis
    x = cx - width * 0.4
    while x < cx + width * 0.4:
        t = (x - cx) / (width / 2)
        r = rmax * 0.55 * (0.6 + 0.4 * (1 - t * t)) * rng.uniform(0.85, 1.1)
        bs.append((x, base - rmin * 1.1 - r * 0.5 * (1 - t * t), r))
        x += r * 0.8
    return bs

rng = np.random.default_rng(21)
specs = {
    "cloud-a": (1400, 620, dict(n=34, cx=700, width=1180, top=90, base=540, rmin=60, rmax=170)),
    "cloud-b": (1000, 560, dict(n=24, cx=500, width=800, top=80, base=480, rmin=55, rmax=160)),
    "cloud-c": (760, 420, dict(n=16, cx=380, width=600, top=60, base=360, rmin=45, rmax=120)),
}
for name, (w, h, p) in specs.items():
    img = render(w, h, mound(rng, w, h, **p), rng, base_y=p["base"])
    cv2.imwrite(f"{out}/{name}.webp", img, [cv2.IMWRITE_WEBP_QUALITY, 84])
    cv2.imwrite(f"/tmp/{name}.png", img)

# Wolkenband für Abschnittsübergänge: horizontal kachelbar, unten deckend weiß
w, h, P = 2400, 460, 300
bs = []
x = 0
while x < w:
    r = rng.uniform(70, 150)
    bs.append((x, rng.uniform(250, 330), r))
    if rng.random() < 0.6:
        bs.append((x + rng.uniform(-30, 30), rng.uniform(170, 230), r * rng.uniform(0.6, 0.9)))
    x += r * rng.uniform(1.0, 1.5)
for i in range(60):
    bs.append((rng.uniform(0, w), rng.uniform(360, 440), rng.uniform(90, 140)))
# periodisch fortsetzen und auf breiterer Fläche rendern
wide = [(bx + k * w + P, by, r) for (bx, by, r) in bs for k in (-1, 0, 1)]
band = render(w + 2 * P, h, wide, rng, period=w, pad=P)[:, P:P + w]
yy = np.arange(h, dtype=np.float32)[:, None]
fill = np.clip((yy - 330) / 80, 0, 1)
band_rgb = band[..., :3].astype(np.float32) / 255
band_rgb = band_rgb * (1 - fill[..., None]) + fill[..., None]
band_a = np.maximum(band[..., 3].astype(np.float32) / 255, fill)
band = np.dstack([(band_rgb * 255).astype(np.uint8), (band_a * 255).astype(np.uint8)])
cv2.imwrite(f"{out}/cloud-band.webp", band, [cv2.IMWRITE_WEBP_QUALITY, 84])
cv2.imwrite("/tmp/cloud-band.png", band)
print("ok")
