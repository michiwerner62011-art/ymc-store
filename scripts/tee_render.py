"""
YMC Studio-Produktbild: T-Shirt flach von vorne auf weißem Hintergrund,
Baumwoll-Jersey-Struktur, Originalprint (unverändert, nur mit Stofflicht belegt).
Aufruf: python3 tee_render.py <print.png> <out_dir>
"""
import sys, math
import numpy as np, cv2, cairocffi as cairo

W, H = 1600, 2000
rng = np.random.default_rng(7)

COLORWAYS = {
    "sky": (126, 180, 228),     # aus den Fotos gemessen, leicht neutralisiert
    "white": (244, 245, 247),
    "black": (27, 28, 31),
}

# ---------- Silhouette (flach liegendes Tee, Frontansicht) ----------
# Geometrie (rechte Hälfte, x relativ zur Mitte)
NK_W, NK_Y = 150, 430          # Halsausschnitt halbe Breite, Oberkante
SH_X, SH_Y = 405, 500          # Schulterpunkt
SL_TX, SL_TY = 640, 770        # Ärmel außen oben
SL_BX, SL_BY = 520, 905        # Ärmel außen unten
AP_X, AP_Y = 400, 820          # Achsel
HM_X, HM_Y = 408, 1545         # Saum außen
HM_C = 1556                    # Saum Mitte

def tee_path(ctx):
    cx = W / 2
    def half(sgn):
        return [
            ("C", (cx + sgn * NK_W * 0.45, NK_Y - 12), (cx + sgn * NK_W * 0.85, NK_Y - 8), (cx + sgn * NK_W, NK_Y)),
            ("C", (cx + sgn * 230, NK_Y + 22), (cx + sgn * 340, NK_Y + 52), (cx + sgn * SH_X, SH_Y)),
            ("C", (cx + sgn * 480, SH_Y + 60), (cx + sgn * 580, SH_Y + 170), (cx + sgn * SL_TX, SL_TY)),
            ("L", (cx + sgn * SL_BX, SL_BY)),
            ("C", (cx + sgn * 470, SL_BY - 30), (cx + sgn * 430, SL_BY - 60), (cx + sgn * AP_X, AP_Y)),
            ("C", (cx + sgn * (AP_X - 4), AP_Y + 220), (cx + sgn * (HM_X - 6), HM_Y - 300), (cx + sgn * HM_X, HM_Y)),
            ("C", (cx + sgn * 260, HM_Y + 8), (cx + sgn * 120, HM_C), (cx, HM_C)),
        ]
    ctx.move_to(cx, NK_Y - 14)
    for p in half(1):
        if p[0] == "C": ctx.curve_to(*p[1], *p[2], *p[3])
        else: ctx.line_to(*p[1])
    # linke Hälfte rückwärts
    L = half(-1)
    pts = [(cx, NK_Y - 14)] + [p[-1] for p in L]
    for i in range(len(L) - 1, -1, -1):
        p = L[i]
        start_pt = pts[i]
        if p[0] == "C":
            ctx.curve_to(*p[2], *p[1], *start_pt)
        else:
            ctx.line_to(*start_pt)
    ctx.close_path()

def front_neck(ctx, inset=0):
    """Vorderer Halsausschnitt (Außenkante, mit inset nach innen versetzt)."""
    cx = W / 2
    d = 118  # Tiefe des vorderen Ausschnitts
    ctx.move_to(cx - NK_W + inset * 0.6, NK_Y + inset * 0.2)
    ctx.curve_to(cx - NK_W + 18 + inset * 0.5, NK_Y + d * 0.7 + inset * 0.6, cx - 70, NK_Y + d + inset, cx, NK_Y + d + inset)
    ctx.curve_to(cx + 70, NK_Y + d + inset, cx + NK_W - 18 - inset * 0.5, NK_Y + d * 0.7 + inset * 0.6, cx + NK_W - inset * 0.6, NK_Y + inset * 0.2)

def mask_from(draw):
    surf = cairo.ImageSurface(cairo.FORMAT_A8, W, H)
    ctx = cairo.Context(surf)
    ctx.set_antialias(cairo.ANTIALIAS_BEST)
    draw(ctx)
    buf = np.frombuffer(surf.get_data(), np.uint8).reshape(H, surf.get_stride())[:, :W]
    return buf.astype(np.float32) / 255.0

def fill(path_fn):
    def d(ctx):
        path_fn(ctx)
        ctx.fill()
    return d

shirt = mask_from(fill(tee_path))

# Halsöffnung: zwischen hinterem Rand und vorderem Ausschnitt
def neck_opening(ctx):
    cx = W / 2
    ctx.move_to(cx - NK_W, NK_Y)
    ctx.curve_to(cx - NK_W * 0.85, NK_Y - 8, cx - NK_W * 0.45, NK_Y - 12, cx, NK_Y - 14)
    ctx.curve_to(cx + NK_W * 0.45, NK_Y - 12, cx + NK_W * 0.85, NK_Y - 8, cx + NK_W, NK_Y)
    d = 118
    ctx.curve_to(cx + NK_W - 18, NK_Y + d * 0.7, cx + 70, NK_Y + d, cx, NK_Y + d)
    ctx.curve_to(cx - 70, NK_Y + d, cx - NK_W + 18, NK_Y + d * 0.7, cx - NK_W, NK_Y)
    ctx.close_path()
    ctx.fill()
opening = mask_from(neck_opening)

# vorderes Bündchen: Band zwischen Außenkante und 30 px weiter innen (unten)
def front_rib(ctx):
    cx = W / 2
    front_neck(ctx, 0)
    d, b = 118, 30
    ctx.line_to(cx + NK_W + 8, NK_Y + 10)
    ctx.curve_to(cx + NK_W - 4, NK_Y + d * 0.75 + b, cx + 70, NK_Y + d + b, cx, NK_Y + d + b)
    ctx.curve_to(cx - 70, NK_Y + d + b, cx - NK_W + 4, NK_Y + d * 0.75 + b, cx - NK_W - 8, NK_Y + 10)
    ctx.close_path()
    ctx.fill()
rib_front = mask_from(front_rib) * (1 - opening)

# hinteres Bündchen, innen sichtbar
def back_rib(ctx):
    cx = W / 2
    ctx.move_to(cx - NK_W, NK_Y)
    ctx.curve_to(cx - NK_W * 0.85, NK_Y - 8, cx - NK_W * 0.45, NK_Y - 12, cx, NK_Y - 14)
    ctx.curve_to(cx + NK_W * 0.45, NK_Y - 12, cx + NK_W * 0.85, NK_Y - 8, cx + NK_W, NK_Y)
    ctx.line_to(cx + NK_W - 10, NK_Y + 26)
    ctx.curve_to(cx + NK_W * 0.7, NK_Y + 16, cx + 50, NK_Y + 12, cx, NK_Y + 12)
    ctx.curve_to(cx - 50, NK_Y + 12, cx - NK_W * 0.7, NK_Y + 16, cx - NK_W + 10, NK_Y + 26)
    ctx.close_path()
    ctx.fill()
rib_back = mask_from(back_rib) * opening
interior = np.clip(opening - rib_back, 0, 1)

# ---------- Höhenfeld: Volumen + Falten ----------
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
m8 = (shirt > 0.5).astype(np.uint8)
dist = cv2.distanceTransform(m8, cv2.DIST_L2, 5)
volume = np.sqrt(np.clip(dist / 60.0, 0, 1)) * 6.0

def ridge(x0, y0, x1, y1, width, amp):
    dx, dy = x1 - x0, y1 - y0
    L2 = dx * dx + dy * dy
    t = np.clip(((xx - x0) * dx + (yy - y0) * dy) / L2, 0, 1)
    px, py = x0 + t * dx, y0 + t * dy
    d2 = (xx - px) ** 2 + (yy - py) ** 2
    taper = np.clip(np.sin(np.pi * t), 0, 1) ** 0.7
    return amp * np.exp(-d2 / (2 * width * width)) * taper

cx = W / 2
folds = np.zeros((H, W), np.float32)
# Achselfalten (diagonal nach innen unten)
folds += ridge(cx - AP_X, AP_Y + 10, cx - 220, AP_Y + 330, 30, 4.5)
folds += ridge(cx + AP_X, AP_Y + 10, cx + 230, AP_Y + 320, 30, 4.2)
folds -= ridge(cx - AP_X + 20, AP_Y + 80, cx - 200, AP_Y + 420, 22, 2.4)
folds -= ridge(cx + AP_X - 20, AP_Y + 80, cx + 210, AP_Y + 410, 22, 2.2)
folds += ridge(cx - 360, AP_Y + 160, cx - 300, AP_Y + 520, 26, 2.2)
# leichte Querwellen über dem Saum
for i, (y, a) in enumerate([(1290, 2.0), (1380, 2.6), (1460, 2.2)]):
    folds += ridge(cx - 330 + 40 * i, y + 18, cx + 300 - 30 * i, y - 20, 24, a)
    folds -= ridge(cx - 320 + 40 * i, y + 52, cx + 290 - 30 * i, y + 14, 16, a * 0.5)
# Ärmelfalten
for sgn in (-1, 1):
    folds += ridge(cx + sgn * 430, SH_Y + 40, cx + sgn * 560, SL_TY + 40, 22, 3.2)
    folds -= ridge(cx + sgn * 420, SH_Y + 120, cx + sgn * 500, SL_BY - 20, 16, 1.8)
    folds += ridge(cx + sgn * (NK_W + 30), NK_Y + 20, cx + sgn * SH_X, SH_Y + 10, 14, 1.4)
# ganz weiche Unebenheiten
low = cv2.GaussianBlur(rng.standard_normal((H // 8, W // 8)).astype(np.float32), (0, 0), 6)
low = cv2.resize(low, (W, H), interpolation=cv2.INTER_CUBIC)
folds += low * 3.2
# Brustbereich etwas glatter (gedruckt liegt flacher)
chest = np.exp(-(((xx - cx) / 300) ** 2 + ((yy - 760) / 220) ** 2))
height = volume + folds * (1 - 0.6 * chest)
height *= shirt

gy, gx = np.gradient(cv2.GaussianBlur(height, (0, 0), 3))
nz = np.ones_like(gx) * 0.9
n = np.stack([-gx, -gy, nz], -1)
n /= np.linalg.norm(n, axis=-1, keepdims=True)
light = np.array([-0.45, -0.6, 0.66]); light /= np.linalg.norm(light)
lam = np.clip((n * light).sum(-1), 0, 1)
flat = float(np.dot([0, 0, 1], light))
shade = 1 + (lam - flat) * 1.35  # ~1 auf glatten Flächen

# Kantenabdunklung für Volumen (stärker bei hellen Stoffen sichtbar)
edge = 1 - np.exp(-dist / 14.0)
ao = 0.9 + 0.1 * edge

# ---------- Baumwoll-Jersey-Struktur ----------
def blur_noise(sig_x, sig_y, scale=1):
    n0 = rng.standard_normal((H, W)).astype(np.float32)
    return cv2.GaussianBlur(n0, (0, 0), sigmaX=sig_x, sigmaY=sig_y)
fine = blur_noise(0.7, 0.7); fine /= fine.std()
wales = np.sin(2 * np.pi * xx / 3.4 + blur_noise(2, 6) * 2.5)  # Maschenstäbchen (vertikal)
courses = np.sin(2 * np.pi * yy / 2.9)                        # Maschenreihen
knit = 0.55 * wales * (0.6 + 0.4 * courses)
slub = blur_noise(7, 0.9); slub /= slub.std()                   # Heather-/Garnstruktur
cotton = 1 + 0.018 * fine + 0.012 * knit + 0.012 * slub

def render(name, rgb):
    base = np.array(rgb[::-1], np.float32) / 255.0  # BGR
    lum = base.mean()
    # Licht: auf dunklen Stoffen eher additiv, sonst multiplikativ
    s = shade[..., None]
    col = base[None, None, :] * s * ao[..., None] * cotton[..., None]
    if lum < 0.3:
        col += (np.clip(lam - flat, 0, 1) * 0.22)[..., None] + (cotton[..., None] - 1) * 0.7 + 0.03 * (s - 1)
    # weicher Studio-Lichtverlauf von oben links
    grad = 1.03 - 0.06 * ((xx - 300) / W * 0.6 + (yy - 300) / H * 0.8)
    col = col * grad[..., None]
    # Innenseite (Rücken innen) dunkler, Bündchen mit Rippstruktur
    rib_tex = 1 + 0.05 * np.sin(2 * np.pi * xx / 4.2)
    # Innenraum: oben (unter dem hinteren Bündchen) Schatten, nach unten etwas heller
    ys = np.clip((yy - NK_Y) / 118.0, 0, 1)[..., None]
    rib_sh = cv2.GaussianBlur(rib_back, (0, 0), 7)[..., None]
    fr_sh = cv2.GaussianBlur(rib_front, (0, 0), 9)[..., None]
    k_in = (0.62 if lum > 0.3 else 0.75) + 0.16 * ys - 0.12 * np.clip(rib_sh * 2, 0, 1) - 0.1 * np.clip(fr_sh * 2, 0, 1) * (1 - ys)
    inside = base[None, None, :] * k_in * cotton[..., None]
    if lum < 0.3:
        inside = inside * 0.85
    col = col * (1 - interior[..., None]) + inside * interior[..., None]
    rib_col = base[None, None, :] * (0.94 if lum > 0.3 else 1.08) * rib_tex[..., None] * cotton[..., None]
    for rm, k in ((rib_back, 0.9), (rib_front, 1.0)):
        col = col * (1 - rm[..., None]) + rib_col * k * rm[..., None]

    # Nähte: Doppelnaht am Saum und Ärmelsaum, Schulternähte, Kragennaht
    seams = np.zeros((H, W), np.float32)
    surf = cairo.ImageSurface(cairo.FORMAT_A8, W, H)
    ctx = cairo.Context(surf)
    ctx.set_line_width(1.6)
    ctx.set_dash([7, 4])
    for off in (24, 34):
        ctx.move_to(cx - HM_X + 2, HM_Y - off)
        ctx.curve_to(cx - 260, HM_Y + 8 - off, cx - 120, HM_C - off, cx, HM_C - off)
        ctx.curve_to(cx + 120, HM_C - off, cx + 260, HM_Y + 8 - off, cx + HM_X - 2, HM_Y - off)
        ctx.stroke()
    for sgn in (-1, 1):
        ax, ay, bx, by = cx + sgn * SL_TX, SL_TY, cx + sgn * SL_BX, SL_BY
        vx, vy = bx - ax, by - ay; L = math.hypot(vx, vy)
        nx, ny = -vy / L, vx / L          # Normale
        if nx * sgn > 0: nx, ny = -nx, -ny  # nach innen (zur Körpermitte)
        for off in (20, 30):
            ctx.move_to(ax + nx * off, ay + ny * off); ctx.line_to(bx + nx * off, by + ny * off); ctx.stroke()
    ctx.set_dash([])
    ctx.set_line_width(1.3)
    for sgn in (-1, 1):  # Schulter- und Armlochnaht
        ctx.move_to(cx + sgn * NK_W, NK_Y + 2); ctx.curve_to(cx + sgn * 230, NK_Y + 24, cx + sgn * 340, NK_Y + 54, cx + sgn * SH_X, SH_Y + 2); ctx.stroke()
        ctx.move_to(cx + sgn * SH_X, SH_Y + 2); ctx.curve_to(cx + sgn * (SH_X + 6), SH_Y + 120, cx + sgn * (AP_X + 8), AP_Y - 140, cx + sgn * AP_X, AP_Y); ctx.stroke()
    ctx.set_dash([6, 4]); ctx.set_line_width(1.4)
    front_neck(ctx, 40); ctx.stroke()  # Steppnaht unter dem Bündchen
    surf.flush()
    seams = np.frombuffer(surf.get_data(), np.uint8).reshape(H, surf.get_stride())[:, :W].astype(np.float32) / 255
    seams *= shirt * (1 - opening)
    if lum > 0.3:
        col = col * (1 - seams[..., None] * 0.22)
    else:
        col = col + seams[..., None] * 0.07

    # ---------- Originalprint ----------
    pr = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED).astype(np.float32) / 255.0
    pw = int(0.48 * 2 * AP_X)  # ≈ 48 % der Brustbreite, wie auf den Fotos
    ph = int(pr.shape[0] * pw / pr.shape[1])
    pr_s = cv2.resize(pr, (pw, ph), interpolation=cv2.INTER_AREA)
    layer = np.zeros((H, W, 4), np.float32)
    px0, py0 = int(cx - pw / 2), int(NK_Y + 0.27 * (HM_C - NK_Y) - ph / 2 + 20)
    layer[py0:py0 + ph, px0:px0 + pw] = pr_s
    # Druck folgt minimal den Falten (Verschiebung ≤ 2 px), Motiv bleibt unverändert
    mx = (xx + np.clip(gx * 6, -2, 2)).astype(np.float32)
    my = (yy + np.clip(gy * 6, -2, 2)).astype(np.float32)
    layer = cv2.remap(layer, mx, my, cv2.INTER_LINEAR)
    a = layer[..., 3:4]
    ink = layer[..., :3] * (0.9 + 0.1 * shade[..., None]) * (1 + (cotton[..., None] - 1) * 0.5)
    col = col * (1 - a) + ink * a

    # ---------- Komposition auf Weiß ----------
    col = np.clip(col, 0, 1)
    sh = cv2.GaussianBlur(shirt, (0, 0), 16)
    sh = np.roll(sh, 12, axis=0) * (0.16 if lum > 0.85 else 0.11)
    bg = np.ones((H, W, 3), np.float32) * (1 - sh[..., None] * 0.9)
    out = bg * (1 - shirt[..., None]) + col * shirt[..., None]
    out8 = (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)
    cv2.imwrite(f"{sys.argv[2]}/studio-{name}.jpg", out8, [cv2.IMWRITE_JPEG_QUALITY, 92])
    print("wrote", name)

for k, v in COLORWAYS.items():
    if len(sys.argv) > 3 and k not in sys.argv[3].split(","):
        continue
    render(k, v)
