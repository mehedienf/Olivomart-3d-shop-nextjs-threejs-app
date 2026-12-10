"""
OlivoMart realistic shopper characters (run INSIDE Blender, after setting OUT_DIR).

    OUT_DIR = r"<repo>/apps/web/public/models"
    exec(open(r"<repo>/tools/blender/build_characters.py", encoding="utf-8").read())

Exports character_male.glb and character_female.glb. Each GLB holds separate parts named
head, torso, arm, forearm, thigh, shin (+ ponytail for female). Every part is modelled around
its joint pivot in three.js axes (Y up, face looks toward -Z), so the web rig can place each one
at the same joint groups it already animates. Mirror the arm/leg for the other side.
"""
import os, math, json

TOOLS_DIR = os.path.normpath(os.path.join(OUT_DIR, "..", "..", "..", "..", "tools", "blender"))
_src = open(os.path.join(TOOLS_DIR, "build_assets.py"), encoding="utf-8").read()
exec(_src.split("# ------------------------------------------------------------------ products")[0], globals())

MAT_DEFS.update({
    "skin_m": ("#e3ad88", 0.0, 0.55, None, 0), "skin_f": ("#efc2a3", 0.0, 0.52, None, 0),
    "hair_m": ("#2a1d15", 0.0, 0.5, None, 0), "hair_f": ("#4a2a1a", 0.0, 0.42, None, 0),
    "lip_m": ("#a8635c", 0.0, 0.45, None, 0), "lip_f": ("#c4596a", 0.0, 0.38, None, 0),
    "eye_white": ("#f1f1ee", 0.0, 0.2, None, 0), "iris_m": ("#4b2e1a", 0.0, 0.18, None, 0),
    "iris_f": ("#5a3a22", 0.0, 0.18, None, 0), "pupil": ("#050505", 0.0, 0.1, None, 0),
    "brow_m": ("#1d1610", 0.0, 0.7, None, 0), "brow_f": ("#35200f", 0.0, 0.7, None, 0),
    "tee_m": ("#f3f4f6", 0.0, 0.85, None, 0), "jacket_m": ("#0f766e", 0.0, 0.78, None, 0),
    "jtrim_m": ("#115e59", 0.0, 0.7, None, 0), "pants_m": ("#1e293b", 0.0, 0.82, None, 0),
    "belt": ("#111827", 0.0, 0.6, None, 0), "buckle": ("#cbd5e1", 0.8, 0.3, None, 0),
    "bag_m": ("#334155", 0.0, 0.8, None, 0), "strap": ("#1f2937", 0.0, 0.85, None, 0),
    "accent_m": ("#10b981", 0.0, 0.5, None, 0), "accent_f": ("#ec4899", 0.0, 0.5, None, 0),
    "shoe_w": ("#f8fafc", 0.0, 0.5, None, 0), "outsole": ("#111827", 0.0, 0.8, None, 0),
    "top_f": ("#fafaf9", 0.0, 0.85, None, 0), "cardi_f": ("#be185d", 0.0, 0.78, None, 0),
    "ctrim_f": ("#9d174d", 0.0, 0.7, None, 0), "jeans_f": ("#243b5a", 0.0, 0.85, None, 0),
    "bag_f": ("#92400e", 0.0, 0.6, None, 0), "strap_f": ("#78350f", 0.0, 0.6, None, 0),
    "gold": ("#fbbf24", 0.85, 0.25, None, 0),
    "nail": ("#f3d6cb", 0.0, 0.3, None, 0),
})


def loft(self, secs, mat, segs=16, arc=None, caps=True):
    """secs: [(y, rx, rz, cx, cz)] bottom->top. arc=(a0,a1) radians builds an open shell."""
    bm = self.bm
    rings = []
    n = segs if arc is None else segs + 1
    for (y, rx, rz, cx, cz) in secs:
        ring = []
        for i in range(n):
            a = (i / segs) * math.tau if arc is None else arc[0] + (arc[1] - arc[0]) * i / segs
            ring.append(bm.verts.new(T(cx + rx * math.cos(a), y, cz + rz * math.sin(a))))
        rings.append(ring)
    segments = segs
    for k in range(len(rings) - 1):
        a, b = rings[k], rings[k + 1]
        for i in range(segments):
            i2 = (i + 1) % n
            try:
                bm.faces.new((a[i], a[i2], b[i2], b[i]))
            except ValueError:
                pass
    if caps and arc is None:
        for ring in (rings[0], rings[-1]):
            try:
                bm.faces.new(ring)
            except ValueError:
                pass
    self._paint([v for r in rings for v in r], mat, smooth=True)
    return self


Builder.loft = loft


def interp(secs, y):
    if y <= secs[0][0]:
        return secs[0][1:]
    for a, b in zip(secs, secs[1:]):
        if a[0] <= y <= b[0]:
            t = (y - a[0]) / (b[0] - a[0])
            return tuple(a[i] + (b[i] - a[i]) * t for i in range(1, 5))
    return secs[-1][1:]


def face_z(secs, x, y):
    rx, rz, cx, cz = interp(secs, y)
    return cz - rz * math.sqrt(max(0.0, 1 - (x / rx) ** 2))


def grow(secs, dx, dz=None):
    dz = dx if dz is None else dz
    return [(y, rx + dx, rz + dz, cx, cz) for (y, rx, rz, cx, cz) in secs]


def deg(a):
    return math.radians(a)


# ------------------------------------------------------------------ parts
def build_head(g):
    m = g["sfx"]
    f = g["female"]
    s = 0.95 if f else 1.0
    skull = [
        (-0.125 * s, 0.022 * s, 0.03 * s, 0, -0.055 * s), (-0.115 * s, 0.045 * s, 0.055 * s, 0, -0.045 * s),
        (-0.095 * s, 0.064 * s, 0.075 * s, 0, -0.03 * s), (-0.06 * s, 0.074 * s, 0.09 * s, 0, -0.012 * s),
        (-0.02 * s, 0.078 * s, 0.098 * s, 0, 0.0), (0.03 * s, 0.078 * s, 0.1 * s, 0, 0.004),
        (0.07 * s, 0.075 * s, 0.098 * s, 0, 0.008), (0.1 * s, 0.06 * s, 0.08 * s, 0, 0.01),
        (0.118 * s, 0.03 * s, 0.045 * s, 0, 0.01), (0.124 * s, 0.006 * s, 0.012 * s, 0, 0.01),
    ]
    skin = "skin_" + m
    b = Builder("head")
    b.loft(skull, skin, segs=18)

    # eyes
    for sx in (-1, 1):
        ex, ey = sx * 0.034 * s, 0.016 * s
        ez = face_z(skull, ex, ey) + 0.008
        b.ellipsoid((0.0125, 0.0115, 0.0115), (ex, ey, ez), "eye_white", u=10, v=8)
        b.ellipsoid((0.0066, 0.0066, 0.002), (ex, ey, ez - 0.0108), "iris_" + m, u=10, v=6)
        b.ellipsoid((0.0033, 0.0033, 0.0015), (ex, ey, ez - 0.0122), "pupil", u=8, v=4)
        # upper lid line / lashes and brow
        b.tube((ex - 0.0135, ey + 0.0105, ez - 0.003), (ex + 0.0135, ey + 0.0105, ez - 0.003), 0.0026, "brow_" + m, segs=5)
        by = 0.046 * s + (0.004 if f else 0.0)
        bz = face_z(skull, ex, by) - 0.001
        thick = 0.0035 if f else 0.0048
        b.tube((ex - sx * 0.018, by - 0.002, bz), (ex, by + (0.004 if f else 0.0015), bz - 0.001), thick, "brow_" + m, segs=5)
        b.tube((ex, by + (0.004 if f else 0.0015), bz - 0.001), (ex + sx * 0.019, by - (0.0035 if f else 0.001), bz + 0.001), thick * 0.8, "brow_" + m, segs=5)
        # ears
        b.ellipsoid((0.009, 0.025 * s, 0.016), (sx * 0.0795, 0.0, 0.012), skin, u=8, v=6)
        if f:
            b.ellipsoid((0.0055, 0.0055, 0.0055), (sx * 0.083, -0.03, 0.012), "gold", u=6, v=4)

    # nose
    nz = face_z(skull, 0, 0.0)
    b.ellipsoid((0.0085, 0.026, 0.011), (0, -0.004, nz - 0.004), skin, rot=ROT(rx=-0.25), u=8, v=6)
    b.ellipsoid((0.0105, 0.0095, 0.012), (0, -0.032, nz - 0.0125), skin, u=8, v=6)
    for sx in (-1, 1):
        b.ellipsoid((0.0065, 0.0075, 0.0075), (sx * 0.0115, -0.031, nz - 0.0045), skin, u=6, v=4)
    # mouth
    mz = face_z(skull, 0, -0.064 * s)
    lipw = 0.019 if f else 0.021
    b.ellipsoid((lipw, 0.0042, 0.0065), (0, -0.0625 * s, mz - 0.002), "lip_" + m, u=8, v=5)
    b.ellipsoid((lipw * 0.92, 0.0055 if f else 0.0048, 0.0068), (0, -0.0715 * s, face_z(skull, 0, -0.0715 * s) - 0.0015), "lip_" + m, u=8, v=5)

    # hair
    hair = "hair_" + m
    if not f:
        top = [(0.07, 0.083, 0.103, 0, 0.008), (0.1, 0.067, 0.085, 0, 0.01),
               (0.118, 0.036, 0.05, 0, 0.01), (0.128, 0.006, 0.012, 0, 0.01)]
        b.loft(top, hair, segs=18)
        back = [(-0.065, 0.071, 0.085, 0, -0.01), (-0.035, 0.083, 0.1, 0, 0.004),
                (0.03, 0.086, 0.106, 0, 0.004), (0.078, 0.084, 0.104, 0, 0.008)]
        b.loft(back, hair, segs=14, arc=(deg(-12), deg(192)), caps=False)
        b.ellipsoid((0.058, 0.02, 0.04), (0.008, 0.112, -0.062), hair, rot=ROT(rx=0.35, rz=-0.12), u=10, v=6)
        b.ellipsoid((0.05, 0.018, 0.03), (-0.01, 0.1, -0.082), hair, rot=ROT(rx=0.5), u=8, v=5)
    else:
        top = [(0.055, 0.082, 0.106, 0, 0.006), (0.09, 0.07, 0.092, 0, 0.01),
               (0.113, 0.042, 0.058, 0, 0.01), (0.124, 0.008, 0.016, 0, 0.01)]
        b.loft(top, hair, segs=18)
        side = [(-0.1, 0.07, 0.088, 0, 0.012), (-0.07, 0.084, 0.1, 0, 0.012),
                (-0.01, 0.088, 0.108, 0, 0.012), (0.06, 0.086, 0.108, 0, 0.008)]
        b.loft(side, hair, segs=14, arc=(deg(-30), deg(210)), caps=False)
        for sx in (-1, 1):  # side-swept bangs
            b.ellipsoid((0.045, 0.014, 0.05), (sx * 0.03, 0.093, -0.068), hair, rot=ROT(rx=0.5, rz=sx * 0.35), u=8, v=5)
    return b


def build_ponytail():
    b = Builder("ponytail")
    secs = [(0.0, 0.012, 0.012, 0, 0.0), (-0.03, 0.036, 0.036, 0, 0.012), (-0.1, 0.044, 0.04, 0, 0.03),
            (-0.2, 0.036, 0.032, 0, 0.05), (-0.3, 0.02, 0.02, 0, 0.06), (-0.34, 0.004, 0.004, 0, 0.062)]
    b.loft(secs, "hair_f", segs=10)
    b.cyl(0.04, 0.04, 0.018, (0, -0.004, 0.012), "accent_f", segs=10)
    return b


def build_torso(g):
    m = g["sfx"]
    f = g["female"]
    b = Builder("torso")
    skin = "skin_" + m
    if not f:
        body = [(-0.02, 0.17, 0.105, 0, 0), (0.1, 0.172, 0.105, 0, 0), (0.22, 0.186, 0.113, 0, 0),
                (0.34, 0.2, 0.12, 0, -0.004), (0.44, 0.205, 0.118, 0, 0), (0.5, 0.198, 0.106, 0, 0.004),
                (0.525, 0.168, 0.098, 0, 0.005), (0.548, 0.11, 0.082, 0, 0.006), (0.568, 0.07, 0.07, 0, 0.006)]
        neck = [(0.54, 0.066, 0.07, 0, 0.0), (0.6, 0.058, 0.062, 0, -0.004), (0.665, 0.054, 0.058, 0, -0.012)]
        b.loft(neck, skin, segs=12)
        b.loft(body, "tee_m", segs=20)
        jacket_back = grow(body[:-2], 0.014, 0.017)
        b.loft(jacket_back, "jacket_m", segs=22, arc=(deg(-62), deg(242)), caps=False)
        # standing collar
        collar = [(0.53, 0.112, 0.098, 0, 0.012), (0.585, 0.084, 0.086, 0, 0.012)]
        b.loft(collar, "jtrim_m", segs=16, arc=(deg(-70), deg(250)), caps=False)
        # pelvis, belt, backpack
        b.loft([(-0.17, 0.12, 0.09, 0, 0), (-0.1, 0.165, 0.105, 0, 0), (-0.04, 0.173, 0.108, 0, 0), (0.0, 0.176, 0.11, 0, 0)], "pants_m", segs=20)
        b.loft([(0.0, 0.178, 0.112, 0, 0), (0.048, 0.178, 0.112, 0, 0)], "belt", segs=20)
        b.box((0.05, 0.034, 0.012), (0, 0.024, -0.116), "buckle", bevel=0.002)
        b.box((0.27, 0.34, 0.09), (0, 0.29, 0.17), "bag_m", bevel=0.018, segs=2)
        b.box((0.2, 0.05, 0.01), (0, 0.38, 0.218), "accent_m", bevel=0.003)
        for sx in (-1, 1):
            b.tube((sx * 0.095, 0.5, 0.0), (sx * 0.095, 0.47, 0.13), 0.013, "strap", segs=5)
            b.tube((sx * 0.095, 0.5, -0.0), (sx * 0.1, 0.16, -0.112), 0.013, "strap", segs=5)
    else:
        body = [(0.04, 0.152, 0.1, 0, 0), (0.1, 0.13, 0.088, 0, 0), (0.18, 0.138, 0.095, 0, -0.002),
                (0.27, 0.156, 0.108, 0, -0.01), (0.36, 0.158, 0.102, 0, -0.004), (0.43, 0.166, 0.096, 0, 0.0),
                (0.47, 0.15, 0.086, 0, 0.004), (0.495, 0.118, 0.074, 0, 0.004), (0.515, 0.075, 0.06, 0, 0.004), (0.535, 0.056, 0.056, 0, 0.004)]
        neck = [(0.51, 0.052, 0.056, 0, 0.0), (0.57, 0.046, 0.05, 0, -0.004), (0.62, 0.044, 0.048, 0, -0.012)]
        b.loft(neck, skin, segs=12)
        b.loft(body, "top_f", segs=20)
        cardi = grow(body[1:-3], 0.011, 0.014)
        b.loft(cardi, "cardi_f", segs=22, arc=(deg(-64), deg(244)), caps=False)
        collar = [(0.47, 0.1, 0.085, 0, 0.012), (0.51, 0.075, 0.075, 0, 0.012)]
        b.loft(collar, "ctrim_f", segs=16, arc=(deg(-72), deg(252)), caps=False)
        b.loft([(-0.17, 0.12, 0.09, 0, 0), (-0.09, 0.155, 0.104, 0, 0), (-0.06, 0.162, 0.106, 0, 0), (0.0, 0.16, 0.104, 0, 0), (0.06, 0.135, 0.092, 0, 0)], "jeans_f", segs=20)
        b.loft([(0.05, 0.14, 0.096, 0, 0), (0.09, 0.136, 0.092, 0, 0)], "belt", segs=20)
        b.box((0.044, 0.032, 0.012), (0, 0.07, -0.098), "gold", bevel=0.002)
        # crossbody bag
        b.box((0.085, 0.16, 0.17), (-0.18, 0.03, 0.04), "bag_f", bevel=0.02, segs=2)
        b.tube((0.1, 0.47, -0.075), (-0.17, 0.13, -0.09), 0.011, "strap_f", segs=5)
        b.tube((0.1, 0.47, 0.075), (-0.17, 0.13, 0.12), 0.011, "strap_f", segs=5)
    return b


def build_arm(g):
    f = g["female"]
    k = 0.88 if f else 1.0
    UL = g["arm_len"]
    sleeve = "cardi_f" if f else "jacket_m"
    b = Builder("arm")
    secs = [(0.03, 0.058 * k, 0.056 * k, 0, 0), (-0.03, 0.058 * k, 0.057 * k, 0, 0),
            (-UL * 0.4, 0.05 * k, 0.05 * k, 0, 0), (-UL * 0.8, 0.044 * k, 0.045 * k, 0, 0),
            (-UL, 0.04 * k, 0.042 * k, 0, 0)]
    b.loft(secs, sleeve, segs=12)
    b.ellipsoid((0.054 * k, 0.054 * k, 0.054 * k), (0, -0.008, 0), sleeve, u=10, v=7)
    b.ellipsoid((0.04 * k, 0.04 * k, 0.04 * k), (0, -UL, 0), sleeve, u=8, v=5)
    return b


def build_forearm(g):
    f = g["female"]
    k = 0.88 if f else 1.0
    skin = "skin_" + g["sfx"]
    sleeve = "cardi_f" if f else "jacket_m"
    trim = "ctrim_f" if f else "jtrim_m"
    L = g["fore_len"]
    b = Builder("forearm")
    b.loft([(0.0, 0.04 * k, 0.041 * k, 0, 0), (-L * 0.4, 0.038 * k, 0.038 * k, 0, 0),
            (-L * 0.85, 0.033 * k, 0.032 * k, 0, 0), (-L, 0.034 * k, 0.033 * k, 0, 0)], sleeve, segs=12)
    b.loft([(-L + 0.03, 0.036 * k, 0.035 * k, 0, 0), (-L, 0.036 * k, 0.035 * k, 0, 0)], trim, segs=12)
    b.loft([(-L, 0.026 * k, 0.022 * k, 0, 0), (-L - 0.03, 0.025 * k, 0.02 * k, 0, 0)], skin, segs=10)
    return b


# ---- hand: palm + 4 fingers x 3 segments + thumb x 3, each its own node so the web rig can curl them
FINGER_SPEC = [  # (z offset, (len a, b, c), radius)
    (-0.031, (0.038, 0.022, 0.018), 0.0088),
    (-0.0105, (0.042, 0.025, 0.019), 0.0092),
    (0.0105, (0.039, 0.023, 0.018), 0.0086),
    (0.031, (0.031, 0.017, 0.015), 0.0074),
]
THUMB_SPEC = ((0.036, 0.0118), (0.03, 0.0102), (0.026, 0.0092))


def build_segment(name, mat, length, r, tip=False, nailmat=None):
    b = Builder(name)
    rt = r * (0.8 if tip else 0.93)
    b.loft([(0.0, 0.86 * r, r, 0, 0), (-length * 0.5, 0.86 * (r + rt) / 2, (r + rt) / 2, 0, 0),
            (-length, 0.86 * rt, rt, 0, 0)], mat, segs=10)
    b.ellipsoid((0.86 * r, r * 0.95, r), (0, 0, 0), mat, u=8, v=5)
    b.ellipsoid((0.86 * rt, rt * 1.0, rt), (0, -length, 0), mat, u=8, v=5)
    if tip and nailmat:
        b.ellipsoid((0.0025, length * 0.42, rt * 0.7), (0.86 * rt * 0.96, -length * 0.55, 0), nailmat, u=6, v=4)
    return b


def build_hand_parts(g):
    skin = "skin_" + g["sfx"]
    parts = []
    p = Builder("palm")
    p.loft([(0.0, 0.02, 0.03, 0, 0), (-0.02, 0.022, 0.037, 0, 0), (-0.06, 0.02, 0.042, 0, 0),
            (-0.092, 0.0165, 0.042, 0, 0)], skin, segs=14)
    p.ellipsoid((0.016, 0.03, 0.02), (-0.008, -0.045, -0.026), skin, u=8, v=6)   # thenar pad
    p.ellipsoid((0.012, 0.018, 0.036), (0.004, -0.088, 0.0), skin, u=8, v=5)    # knuckle row
    parts.append(p)
    for i, (z, lens, r) in enumerate(FINGER_SPEC):
        for j, ln in enumerate(lens):
            parts.append(build_segment("f%d%s" % (i, "abc"[j]), skin, ln, r * (1 - 0.06 * j),
                                       tip=(j == 2), nailmat="nail"))
    for j, (ln, r) in enumerate(THUMB_SPEC):
        parts.append(build_segment("t%d" % j, skin, ln, r, tip=(j == 2), nailmat="nail"))
    return parts


def build_thigh(g):
    f = g["female"]
    TL = g["thigh_len"]
    mat = "jeans_f" if f else "pants_m"
    k = 0.94 if f else 1.0
    b = Builder("thigh")
    b.loft([(0.03, 0.086 * k, 0.086 * k, 0, 0), (-0.1, 0.083 * k, 0.082 * k, 0, 0),
            (-TL * 0.65, 0.07 * k, 0.07 * k, 0, 0), (-TL, 0.059 * k, 0.06 * k, 0, 0)], mat, segs=14)
    b.ellipsoid((0.06 * k, 0.06 * k, 0.062 * k), (0, -TL, 0), mat, u=8, v=5)
    return b


def build_shin(g):
    f = g["female"]
    m = g["sfx"]
    mat = "jeans_f" if f else "pants_m"
    k = 0.94 if f else 1.0
    SH = g["floor_len"]
    b = Builder("shin")
    b.loft([(0.0, 0.058 * k, 0.06 * k, 0, 0), (-0.08, 0.06 * k, 0.064 * k, 0, 0.006),
            (-0.2, 0.05 * k, 0.05 * k, 0, 0.004), (-SH + 0.09, 0.042 * k, 0.043 * k, 0, 0),
            (-SH + 0.075, 0.046 * k, 0.047 * k, 0, 0)], mat, segs=14)
    # sneaker
    sw = 0.047 * k
    bot = -SH
    b.box((sw * 2 * 1.0, 0.03, 0.27 * k), (0, bot + 0.015, -0.05 * k), "shoe_w", bevel=0.012, segs=2)
    b.box((sw * 2 * 1.02, 0.008, 0.272 * k), (0, bot + 0.004, -0.05 * k), "outsole", bevel=0.003)
    b.ellipsoid((sw * 0.98, 0.04, 0.115 * k), (0, bot + 0.05, -0.045 * k), "shoe_w", u=10, v=6)
    b.ellipsoid((sw * 0.9, 0.032, 0.07 * k), (0, bot + 0.04, -0.12 * k), "shoe_w", u=10, v=6)
    b.ellipsoid((sw * 0.88, 0.04, 0.06 * k), (0, bot + 0.07, 0.01 * k), "shoe_w", u=10, v=6)
    b.ellipsoid((sw * 0.5, 0.012, 0.075 * k), (0, bot + 0.084, -0.06 * k), "accent_" + m, rot=ROT(rx=-0.18), u=8, v=4)
    for sx in (-1, 1):
        b.ellipsoid((0.004, 0.015, 0.09 * k), (sx * sw * 0.97, bot + 0.04, -0.045 * k), "accent_" + m, u=6, v=4)
    b.cyl(0.003, 0.003, 0.09, (0, bot + 0.08, -0.07), "pupil", axis="z", segs=4)
    return b


GENDERS = {
    "male": dict(sfx="m", female=False, arm_len=0.25, fore_len=0.25, thigh_len=0.38, floor_len=0.42),
    "female": dict(sfx="f", female=True, arm_len=0.24, fore_len=0.24, thigh_len=0.37, floor_len=0.41),
}


def smooth_by_angle(ob):
    try:
        with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob],
                                       selected_editable_objects=[ob]):
            bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50))
    except Exception as e:
        LOG["errors"].append("smooth_by_angle: %s" % e)


def export_many(obs, fname):
    for o in bpy.context.scene.objects:
        o.select_set(False)
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    path = os.path.join(OUT_DIR, fname)
    kw = dict(filepath=path, export_format="GLB", use_selection=True, export_apply=True,
              export_yup=True, export_cameras=False, export_lights=False)
    try:
        bpy.ops.export_scene.gltf(export_texcoords=False, **kw)
    except TypeError:
        bpy.ops.export_scene.gltf(**kw)
    tris = sum(len(p.vertices) - 2 for o in obs for p in o.data.polygons)
    return {"bytes": os.path.getsize(path), "tris": tris, "parts": [o.name for o in obs]}


prev_scene = bpy.context.window.scene if bpy.context.window else bpy.context.scene
build_scene = bpy.data.scenes.new("olivo_chars")
if bpy.context.window:
    bpy.context.window.scene = build_scene
try:
    for gname, g in GENDERS.items():
        try:
            builders = [build_head(g), build_torso(g), build_arm(g), build_forearm(g),
                        build_thigh(g), build_shin(g)] + build_hand_parts(g)
            if g["female"]:
                builders.append(build_ponytail())
            obs = []
            for bld in builders:
                ob = bld.build()
                smooth_by_angle(ob)
                obs.append(ob)
            LOG["assets"]["character_%s.glb" % gname] = export_many(obs, "character_%s.glb" % gname)
            for ob in obs:
                me = ob.data
                bpy.data.objects.remove(ob)
                bpy.data.meshes.remove(me)
        except Exception:
            import traceback
            LOG["errors"].append("%s: %s" % (gname, traceback.format_exc()))
finally:
    if bpy.context.window:
        bpy.context.window.scene = prev_scene
    bpy.data.scenes.remove(build_scene)

with open(os.path.join(TOOLS_DIR, "last_characters.json"), "w", encoding="utf-8") as fh:
    json.dump(LOG, fh, indent=2)
print("OLIVO CHARACTERS DONE:", {k: (v["tris"], v["bytes"]) for k, v in LOG["assets"].items()}, "errors:", len(LOG["errors"]))
