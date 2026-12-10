"""
OlivoMart realistic-but-mobile-friendly asset builder (run INSIDE Blender 4.x/5.x).

Usage (Blender Python console or Text Editor):
    OUT_DIR = r"<repo>/apps/web/public/models"
    exec(open(r"<repo>/tools/blender/build_assets.py", encoding="utf-8").read())

All models are authored in three.js axes (Y up, +Z toward the viewer) and exported as
single-file GLB with PBR materials only (no textures) so they stay tiny and fast on phones.
Material names are a contract with the web app: "body" and "accent" are tinted at runtime.
"""
import bpy, bmesh, math, os, json
from mathutils import Vector, Matrix

try:
    OUT_DIR
except NameError:
    raise RuntimeError("Set OUT_DIR to the apps/web/public/models folder before running")

os.makedirs(OUT_DIR, exist_ok=True)
LOG = {"assets": {}, "errors": []}

# Start from a clean slate: the default scene's Cube (and leftovers from earlier runs) would
# otherwise be exported into every GLB.
for _o in list(bpy.data.objects):
    if _o.name not in ("Camera", "Light"):
        bpy.data.objects.remove(_o)
for _s in [x for x in bpy.data.scenes if x.name.startswith("olivo_")]:
    bpy.data.scenes.remove(_s)


def hexc(h, a=1.0):
    h = h.lstrip("#")
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f(r), f(g), f(b), a)


# name: (hex, metallic, roughness, emissive_hex|None, emissive_strength)
MAT_DEFS = {
    "body": ("#ffffff", 0.0, 0.34, None, 0),
    "accent": ("#ffffff", 0.0, 0.38, None, 0),
    "label": ("#f8fafc", 0.0, 0.5, None, 0),
    "trim": ("#0f172a", 0.0, 0.4, None, 0),
    "cap": ("#1e293b", 0.0, 0.35, None, 0),
    "cap_metal": ("#c9a227", 0.85, 0.3, None, 0),
    "steel": ("#94a3b8", 0.85, 0.36, None, 0),
    "chrome": ("#e5e7eb", 1.0, 0.2, None, 0),
    "shelf": ("#e2e8f0", 0.35, 0.42, None, 0),
    "base": ("#334155", 0.0, 0.7, None, 0),
    "back": ("#f1f5f9", 0.0, 0.62, None, 0),
    "handle": ("#10b981", 0.0, 0.45, None, 0),
    "wheel": ("#0f172a", 0.0, 0.8, None, 0),
    "counter": ("#1e293b", 0.15, 0.42, None, 0),
    "plinth": ("#0b1220", 0.0, 0.6, None, 0),
    "belt": ("#111827", 0.0, 0.88, None, 0),
    "glass": ("#020617", 0.5, 0.1, None, 0),
    "paper": ("#f8fafc", 0.0, 0.9, None, 0),
    "laser": ("#000000", 0.0, 0.5, "#ef4444", 3.0),
    "screen_pos": ("#0b1220", 0.0, 0.3, "#38bdf8", 1.2),
    "screen_pay": ("#0b1220", 0.0, 0.3, "#10b981", 1.2),
    "trim_teal": ("#0f766e", 0.0, 0.4, "#14b8a6", 0.7),
    "diffuser": ("#f8fafc", 0.0, 0.3, "#fffbeb", 1.25),
    "led": ("#e0f2fe", 0.0, 0.3, "#e0f2fe", 4.0),
    "chill_back": ("#cbd5e1", 0.2, 0.5, None, 0),
    "header_blue": ("#0ea5e9", 0.0, 0.4, None, 0),
    "carton_white": ("#f8fafc", 0.0, 0.5, None, 0),
    "carton_blue": ("#38bdf8", 0.0, 0.5, None, 0),
    "carton_green": ("#4ade80", 0.0, 0.5, None, 0),
    "carton_red": ("#f87171", 0.0, 0.5, None, 0),
    "cup_pink": ("#f9a8d4", 0.0, 0.45, None, 0),
    "cup_white": ("#f1f5f9", 0.0, 0.45, None, 0),
    "can_silver": ("#cbd5e1", 0.9, 0.3, None, 0),
    "can_red": ("#dc2626", 0.6, 0.35, None, 0),
    "can_blue": ("#2563eb", 0.6, 0.35, None, 0),
    "pot": ("#e5e7eb", 0.0, 0.35, None, 0),
    "soil": ("#3f2e21", 0.0, 0.95, None, 0),
    "trunk": ("#78350f", 0.0, 0.8, None, 0),
    "leaf_a": ("#15803d", 0.0, 0.55, None, 0),
    "leaf_b": ("#22c55e", 0.0, 0.55, None, 0),
    "leaf_c": ("#16a34a", 0.0, 0.55, None, 0),
}
MATS = {}


def get_mat(name):
    if name in MATS:
        return MATS[name]
    col, met, rough, em, es = MAT_DEFS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hexc(col)
    bsdf.inputs["Metallic"].default_value = met
    bsdf.inputs["Roughness"].default_value = rough
    if em:
        bsdf.inputs["Emission Color"].default_value = hexc(em)
        bsdf.inputs["Emission Strength"].default_value = es
    MATS[name] = m
    return m


def T(x, y, z):
    """three.js (x, y-up, z) -> Blender (x, -z, y)."""
    return Vector((x, -z, y))


def ROT(rx=0.0, ry=0.0, rz=0.0):
    """three.js XYZ euler -> Blender rotation matrix."""
    return (Matrix.Rotation(rx, 4, "X") @ Matrix.Rotation(ry, 4, "Z") @ Matrix.Rotation(-rz, 4, "Y"))


def _cone(bm, r1, r2, depth, segs, caps, M):
    kw = dict(cap_ends=caps, cap_tris=False, segments=segs, depth=depth, matrix=M, calc_uvs=False)
    try:
        return bmesh.ops.create_cone(bm, radius1=r1, radius2=r2, **kw)
    except TypeError:
        return bmesh.ops.create_cone(bm, diameter1=r1, diameter2=r2, **kw)


class Builder:
    def __init__(self, name):
        self.name = name
        self.bm = bmesh.new()
        self.mats = []

    def _mi(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def _paint(self, verts, mat, smooth=True):
        idx = self._mi(mat)
        for f in {f for v in verts for f in v.link_faces}:
            f.material_index = idx
            f.smooth = smooth

    def box(self, size, loc, mat, bevel=0.0, rot=None, segs=1):
        sx, sy, sz = size
        M = Matrix.Translation(T(*loc))
        if rot is not None:
            M = M @ rot
        M = M @ Matrix.Diagonal((sx, sz, sy, 1.0))
        ret = bmesh.ops.create_cube(self.bm, size=1.0, matrix=M, calc_uvs=False)
        verts = ret["verts"]
        self._paint(verts, mat, smooth=False)
        if bevel > 0:
            edges = list({e for v in verts for e in v.link_edges})
            bmesh.ops.bevel(self.bm, geom=edges, offset=bevel, offset_type="OFFSET",
                            segments=segs, profile=0.5, affect="EDGES", clamp_overlap=True)
        return self

    def cyl(self, r1, r2, depth, loc, mat, axis="y", segs=12, caps=True):
        rot = {"y": Matrix.Identity(4),
               "x": Matrix.Rotation(math.radians(90), 4, "Y"),
               "z": Matrix.Rotation(math.radians(90), 4, "X")}[axis]
        M = Matrix.Translation(T(*loc)) @ rot
        ret = _cone(self.bm, r1, r2, depth, segs, caps, M)
        self._paint(ret["verts"], mat, smooth=True)
        return self

    def tube(self, p0, p1, r, mat, segs=6):
        a, c = T(*p0), T(*p1)
        d = c - a
        if d.length < 1e-6:
            return self
        M = Matrix.Translation((a + c) / 2) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4()
        ret = _cone(self.bm, r, r, d.length, segs, True, M)
        self._paint(ret["verts"], mat, smooth=True)
        return self

    def lathe(self, profile, loc, mat, segs=20):
        """profile: [(radius, y)] in three axes, spun around the Y axis."""
        bm = self.bm
        before = set(bm.verts)
        vs = [bm.verts.new(Vector((r, 0.0, y))) for r, y in profile]
        es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
        bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), dvec=(0, 0, 0),
                       angle=math.tau, steps=segs, use_merge=True, use_normal_flip=False,
                       use_duplicate=False)
        new = [v for v in bm.verts if v not in before]
        bmesh.ops.translate(bm, vec=T(*loc), verts=new)
        bmesh.ops.remove_doubles(bm, verts=new, dist=1e-5)
        new = [v for v in new if v.is_valid]
        self._paint(new, mat, smooth=True)
        return self

    def ellipsoid(self, radii, loc, mat, rot=None, u=6, v=4):
        """radii/loc in three axes; rot is a Blender-space rotation matrix applied about the centre."""
        M = Matrix.Translation(T(*loc))
        if rot is not None:
            M = M @ rot
        M = M @ Matrix.Diagonal((radii[0], radii[2], radii[1], 1.0))
        kw = dict(u_segments=u, v_segments=v, matrix=M, calc_uvs=False)
        try:
            ret = bmesh.ops.create_uvsphere(self.bm, radius=1.0, **kw)
        except TypeError:
            ret = bmesh.ops.create_uvsphere(self.bm, diameter=1.0, **kw)
        self._paint(ret["verts"], mat, smooth=True)
        return self

    def build(self):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces[:])
        me = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(get_mat(m))
        ob = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(ob)
        return ob


# ------------------------------------------------------------------ products
def build_box():
    b = Builder("product_box")
    b.box((0.24, 0.34, 0.30), (0, 0, 0), "body", bevel=0.006)
    b.box((0.246, 0.15, 0.258), (0, 0.01, 0), "label", bevel=0.002)
    b.box((0.248, 0.032, 0.276), (0, 0.115, 0), "trim", bevel=0.002)
    b.box((0.2, 0.004, 0.012), (0, 0.171, 0), "trim")           # top flap seam
    for sx in (-1, 1):                                           # barcode patches
        b.box((0.003, 0.045, 0.07), (sx * 0.1235, -0.095, 0.0), "label")
        for i in range(5):
            b.box((0.0036, 0.03, 0.004), (sx * 0.1237, -0.095, -0.024 + i * 0.012), "trim")
    return b


def build_bottle():
    b = Builder("product_bottle")
    prof = [(0.0, -0.15), (0.07, -0.15), (0.094, -0.142), (0.1, -0.12), (0.1, 0.055),
            (0.097, 0.09), (0.085, 0.12), (0.062, 0.145), (0.042, 0.158), (0.04, 0.172), (0.0, 0.172)]
    b.lathe(prof, (0, 0, 0), "body", segs=18)
    b.cyl(0.1015, 0.1015, 0.13, (0, -0.01, 0), "label", segs=18)
    for y in (0.058, -0.078):
        b.cyl(0.1022, 0.1022, 0.01, (0, y, 0), "trim", segs=18)
    b.cyl(0.05, 0.048, 0.05, (0, 0.18, 0), "cap", segs=14)
    b.cyl(0.052, 0.052, 0.008, (0, 0.162, 0), "cap", segs=14)
    return b


def build_jar():
    b = Builder("product_jar")
    prof = [(0.0, -0.1), (0.07, -0.1), (0.083, -0.092), (0.086, -0.075), (0.086, 0.07),
            (0.08, 0.092), (0.074, 0.1), (0.0, 0.1)]
    b.lathe(prof, (0, 0, 0), "body", segs=18)
    b.cyl(0.0875, 0.0875, 0.04, (0, 0.118, 0), "cap_metal", segs=18)
    b.cyl(0.0885, 0.0885, 0.006, (0, 0.108, 0), "cap_metal", segs=18)
    b.cyl(0.0872, 0.0872, 0.11, (0, -0.005, 0), "label", segs=18)
    return b


def build_bag():
    b = Builder("product_bag")
    b.box((0.12, 0.30, 0.27), (0, 0, 0), "body", bevel=0.035)
    b.box((0.128, 0.17, 0.19), (0, 0.0, 0), "label", bevel=0.006)
    for y in (0.162, -0.162):                                   # crimped seals
        b.box((0.07, 0.034, 0.27), (0, y, 0), "body")
        for i in range(10):
            b.box((0.074, 0.03, 0.009), (0, y, -0.117 + i * 0.026), "trim")
    return b


# --------------------------------------------------------------------- shelf
TIERS = (0.35, 0.92, 1.48, 2.04)


def build_shelf_bay():
    W, L, H = 1.5, 1.0, 2.5
    b = Builder("shelf_bay")
    b.box((W, 0.30, L), (0, 0.15, 0), "base", bevel=0.01)
    b.box((W + 0.004, 0.022, L - 0.01), (0, 0.305, 0), "accent")
    b.box((W - 0.06, 0.06, L - 0.06), (0, 0.03, 0), "plinth")
    b.box((0.12, H, L - 0.02), (0, H / 2, 0), "back")
    for sz in (-1, 1):
        b.box((0.16, H, 0.04), (0, H / 2, sz * (L / 2 - 0.02)), "steel")
    for ty in TIERS:
        b.box((W - 0.06, 0.04, L - 0.06), (0, ty, 0), "shelf", bevel=0.004)
        for sx in (-1, 1):
            b.box((0.022, 0.07, L - 0.06), (sx * (W / 2 - 0.04), ty + 0.03, 0), "accent")
            b.box((0.012, 0.045, L - 0.1), (sx * (W / 2 - 0.028), ty - 0.045, 0), "label")
            for sz in (-1, 1):
                b.box((0.3, 0.035, 0.02), (sx * 0.4, ty - 0.036, sz * (L / 2 - 0.05)), "steel")
    b.box((W, 0.06, L), (0, H - 0.03, 0), "base", bevel=0.01)
    return b


# ---------------------------------------------------------------------- cart
def build_cart():
    b = Builder("shopping_cart")
    rw = 0.0055
    lerp = lambda a, c, t: a + (c - a) * t

    def rect(y):
        t = (y - 0.52) / 0.40
        return lerp(0.25, 0.29, t), lerp(-0.39, -0.44, t), lerp(0.32, 0.40, t)

    def loop(y, r, segs=5):
        x, zf, zr = rect(y)
        for p0, p1 in (((-x, y, zf), (x, y, zf)), ((x, y, zf), (x, y, zr)),
                       ((x, y, zr), (-x, y, zr)), ((-x, y, zr), (-x, y, zf))):
            b.tube(p0, p1, r, "chrome", segs)

    for y in (0.52, 0.62, 0.72, 0.82):
        loop(y, rw)
    loop(0.92, 0.011, 6)
    xb, zfb, zrb = rect(0.52)
    xt, zft, zrt = rect(0.92)
    for i in range(9):
        s = i / 8
        for sx in (-1, 1):
            b.tube((sx * xb, 0.52, lerp(zfb, zrb, s)), (sx * xt, 0.92, lerp(zft, zrt, s)), rw, "chrome", 5)
    for i in range(7):
        s = i / 6
        b.tube((lerp(-xb, xb, s), 0.52, zfb), (lerp(-xt, xt, s), 0.92, zft), rw, "chrome", 5)
    for i in range(8):
        x = -0.25 + 0.5 * i / 7
        b.tube((x, 0.52, -0.39), (x, 0.52, 0.32), rw, "chrome", 5)
    for j in range(6):
        z = -0.39 + 0.71 * j / 5
        b.tube((-0.25, 0.52, z), (0.25, 0.52, z), rw, "chrome", 5)
    # lower tray
    for p0, p1 in (((-0.25, 0.17, -0.39), (0.25, 0.17, -0.39)), ((0.25, 0.17, -0.39), (0.25, 0.17, 0.35)),
                   ((0.25, 0.17, 0.35), (-0.25, 0.17, 0.35)), ((-0.25, 0.17, 0.35), (-0.25, 0.17, -0.39))):
        b.tube(p0, p1, 0.009, "chrome", 6)
    for x in (-0.125, 0.0, 0.125):
        b.tube((x, 0.17, -0.39), (x, 0.17, 0.35), 0.006, "chrome", 5)
    for sx in (-1, 1):
        b.tube((sx * 0.25, 0.52, -0.39), (sx * 0.25, 0.17, -0.39), 0.0095, "chrome", 6)
        b.tube((sx * 0.25, 0.52, 0.32), (sx * 0.25, 0.17, 0.35), 0.0095, "chrome", 6)
        b.tube((sx * 0.29, 0.92, 0.40), (sx * 0.31, 0.98, 0.46), 0.011, "chrome", 6)
    b.tube((-0.31, 0.98, 0.46), (0.31, 0.98, 0.46), 0.02, "handle", 8)
    b.box((0.22, 0.09, 0.006), (0, 0.77, -0.428), "handle", bevel=0.002)
    for sx in (-1, 1):
        for z in (-0.39, 0.35):
            x = sx * 0.25
            b.tube((x, 0.17, z), (x, 0.11, z), 0.009, "chrome", 6)
            for ox in (-0.019, 0.019):
                b.box((0.006, 0.075, 0.032), (x + ox, 0.075, z), "steel")
            b.cyl(0.055, 0.055, 0.028, (x, 0.055, z), "wheel", axis="x", segs=12)
    return b


# ------------------------------------------------------------ checkout counter
def build_counter():
    b = Builder("checkout_counter")
    b.box((1.34, 0.92, 4.25), (0, 0.46, 0), "counter", bevel=0.02)
    b.box((1.38, 0.08, 4.29), (0, 0.04, 0), "plinth", bevel=0.01)
    b.box((1.28, 0.03, 1.45), (0, 0.935, 1.35), "steel", bevel=0.004)
    b.box((0.76, 0.045, 2.4), (0, 0.94, -0.65), "belt")
    for i in range(24):                                          # belt slat ridges
        b.box((0.74, 0.008, 0.012), (0, 0.9655, -1.79 + i * 0.1), "trim")
    for sx in (-1, 1):
        b.box((0.03, 0.06, 2.4), (sx * 0.395, 0.955, -0.65), "steel", bevel=0.004)
    b.cyl(0.028, 0.028, 0.78, (0, 0.94, -1.86), "steel", axis="x", segs=12)
    b.box((0.38, 0.02, 0.34), (0, 0.95, 0.68), "glass", bevel=0.004)
    b.box((0.24, 0.006, 0.02), (0, 0.962, 0.68), "laser")
    b.box((0.14, 0.18, 0.06), (-0.44, 1.04, 0.72), "cap", bevel=0.008, rot=ROT(0.35, 0.3, 0))
    b.box((0.1, 0.08, 0.004), (-0.42, 1.07, 0.7), "screen_pay", rot=ROT(0.35, 0.3, 0))
    b.box((0.04, 0.1, 4.26), (-0.68, 0.84, 0), "trim_teal")
    b.cyl(0.035, 0.025, 0.24, (0.28, 1.05, 0.95), "steel", segs=10)
    b.box((0.42, 0.3, 0.05), (0.28, 1.24, 0.92), "cap", bevel=0.006, rot=ROT(-0.18, -0.4, 0))
    b.box((0.36, 0.24, 0.004), (0.28, 1.24, 0.89), "screen_pos", rot=ROT(-0.18, -0.4, 0))
    b.box((0.18, 0.1, 0.2), (0.47, 1.0, 0.52), "cap", bevel=0.01)
    b.box((0.12, 0.002, 0.08), (0.47, 1.052, 0.5), "paper")
    b.box((0.5, 0.012, 0.3), (-0.2, 0.95, 1.7), "glass", bevel=0.003)
    return b


def build_ceiling_light():
    b = Builder("ceiling_light")
    b.box((3.4, 0.09, 1.2), (0, 0, 0), "steel", bevel=0.012)
    b.box((3.28, 0.012, 1.08), (0, -0.047, 0), "diffuser")
    for z in (-0.18, 0.18):
        b.box((3.28, 0.016, 0.02), (0, -0.048, z), "steel")
    return b


def build_chiller():
    W, D = 2.5, 0.9
    b = Builder("chiller_unit")
    b.box((W, 0.12, D), (0, 0.06, 0), "plinth")
    b.box((W, 0.2, D - 0.02), (0, 0.22, 0), "counter", bevel=0.01)
    b.box((W - 0.1, 1.75, 0.04), (0, 1.1, -D / 2 + 0.04), "chill_back")
    for sx in (-1, 1):
        b.box((0.04, 1.85, D - 0.04), (sx * (W / 2 - 0.02), 1.12, 0), "steel")
    b.box((W, 0.3, D - 0.04), (0, 1.86, -0.02), "counter", bevel=0.012)
    b.box((W - 0.1, 0.2, 0.02), (0, 1.9, D / 2 - 0.03), "header_blue")
    b.box((W - 0.14, 0.012, 0.05), (0, 1.71, D / 2 - 0.14), "led")
    kinds = [
        ("can", ["can_silver", "can_red", "can_blue"]),
        ("carton", ["carton_white", "carton_blue", "carton_green"]),
        ("cup", ["cup_pink", "cup_white"]),
        ("carton", ["carton_green", "carton_red", "carton_white"]),
    ]
    for si, sy in enumerate((0.55, 0.9, 1.25, 1.6)):
        b.box((W - 0.1, 0.025, D - 0.12), (0, sy, 0.0), "shelf", bevel=0.003)
        b.box((W - 0.1, 0.04, 0.015), (0, sy - 0.0, D / 2 - 0.06), "label")
        kind, cols = kinds[si]
        pitch = {"can": 0.078, "carton": 0.115, "cup": 0.085}[kind]
        n = int((W - 0.3) / pitch)
        for zi, z in enumerate((D / 2 - 0.16, D / 2 - 0.34)):
            for i in range(n):
                x = -((n - 1) * pitch) / 2 + i * pitch
                mat = cols[(i + zi) % len(cols)]
                if kind == "can":
                    b.cyl(0.033, 0.033, 0.12, (x, sy + 0.0125 + 0.06, z), mat, segs=8)
                elif kind == "carton":
                    b.box((0.095, 0.21, 0.07), (x, sy + 0.0125 + 0.105, z), mat, bevel=0.004)
                else:
                    b.cyl(0.036, 0.03, 0.065, (x, sy + 0.0125 + 0.0325, z), mat, segs=8)
    return b


def build_plant():
    import random
    rnd = random.Random(7)
    b = Builder("potted_plant")
    prof = [(0.0, 0.0), (0.15, 0.0), (0.19, 0.04), (0.26, 0.38), (0.275, 0.42), (0.245, 0.42), (0.235, 0.36), (0.0, 0.36)]
    b.lathe(prof, (0, 0, 0), "pot", segs=16)
    b.cyl(0.236, 0.236, 0.03, (0, 0.37, 0), "soil", segs=16)
    b.tube((0, 0.38, 0), (0.02, 1.0, 0.03), 0.024, "trunk", 7)
    leaf_mats = ["leaf_a", "leaf_b", "leaf_c"]
    n = 46
    for i in range(n):
        t = i / (n - 1)
        a = i * 2.39996
        y = 0.72 + t * 0.85
        rr = 0.12 + 0.34 * math.sin(math.pi * min(1.0, t * 1.15 + 0.1))
        x, z = math.cos(a) * rr, math.sin(a) * rr
        if i % 6 == 0:
            b.tube((0.02, y - 0.1, 0.03), (x * 0.6, y - 0.02, z * 0.6), 0.008, "trunk", 5)
        rot = Matrix.Rotation(-a, 4, "Z") @ Matrix.Rotation(-0.35 - 0.3 * rnd.random(), 4, "Y")
        b.ellipsoid((0.15, 0.075, 0.02), (x, y, z), leaf_mats[i % 3], rot=rot)
    return b


ASSETS = [
    ("product_box.glb", build_box), ("product_bottle.glb", build_bottle),
    ("product_jar.glb", build_jar), ("product_bag.glb", build_bag),
    ("shelf_bay.glb", build_shelf_bay), ("shopping_cart.glb", build_cart),
    ("checkout_counter.glb", build_counter),
    ("ceiling_light.glb", build_ceiling_light), ("chiller_unit.glb", build_chiller),
    ("potted_plant.glb", build_plant),
]


def smooth_by_angle(ob):
    try:
        with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob],
                                       selected_editable_objects=[ob]):
            bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38))
    except Exception as e:  # keep going with flat/smooth flags as authored
        LOG["errors"].append("smooth_by_angle: %s" % e)


def export(ob, fname):
    for o in bpy.context.scene.objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    path = os.path.join(OUT_DIR, fname)
    kw = dict(filepath=path, export_format="GLB", use_selection=True, export_apply=True,
              export_yup=True, export_cameras=False, export_lights=False)
    try:
        bpy.ops.export_scene.gltf(export_texcoords=False, **kw)
    except TypeError:
        bpy.ops.export_scene.gltf(**kw)
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    return {"bytes": os.path.getsize(path), "tris": tris, "materials": [m.name for m in ob.data.materials]}


prev_scene = bpy.context.window.scene if bpy.context.window else bpy.context.scene
build_scene = bpy.data.scenes.new("olivo_build")
if bpy.context.window:
    bpy.context.window.scene = build_scene
try:
    for fname, fn in ASSETS:
        try:
            ob = fn().build()
            smooth_by_angle(ob)
            LOG["assets"][fname] = export(ob, fname)
            me = ob.data
            bpy.data.objects.remove(ob)
            bpy.data.meshes.remove(me)
        except Exception as e:
            import traceback
            LOG["errors"].append("%s: %s" % (fname, traceback.format_exc()))
finally:
    if bpy.context.window:
        bpy.context.window.scene = prev_scene
    bpy.data.scenes.remove(build_scene)

log_dir = os.path.normpath(os.path.join(OUT_DIR, "..", "..", "..", "..", "tools", "blender"))
with open(os.path.join(log_dir, "last_build.json"), "w", encoding="utf-8") as fh:
    json.dump(LOG, fh, indent=2)
print("OLIVO BUILD DONE:", {k: (v["tris"], v["bytes"]) for k, v in LOG["assets"].items()}, "errors:", len(LOG["errors"]))
