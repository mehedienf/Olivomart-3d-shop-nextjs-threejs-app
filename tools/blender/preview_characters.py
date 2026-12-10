"""Assemble character_*.glb parts at their rig pivots and render a Workbench preview PNG (run in Blender)."""
import bpy, math, os
from mathutils import Vector

def T(x, y, z):
    return Vector((x, -z, y))

RIG = {
    "male": dict(torso=.84, head=.75, sh=(.215, .47), arm=.25, hip=(.11, .8), thigh=.38),
    "female": dict(torso=.82, head=.70, sh=(.175, .43), arm=.24, hip=(.095, .78), thigh=.37),
}
for _o in list(bpy.data.objects):
    if _o.name not in ("Camera", "Light"):
        bpy.data.objects.remove(_o)
for _s in [s for s in bpy.data.scenes if s.name.startswith("olivo_")]:
    bpy.data.scenes.remove(_s)
sc = bpy.data.scenes.new("olivo_preview")
bpy.context.window.scene = sc
for g, xoff in (("male", -0.5), ("female", 0.5)):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(OUT_DIR, "character_%s.glb" % g))
    parts = {o.name.split(".")[0]: o for o in set(bpy.data.objects) - before if o.type == "MESH" and not o.name.startswith("Cube")}
    r = RIG[g]
    for o in list(set(bpy.data.objects) - before):
        if o not in parts.values():
            bpy.data.objects.remove(o)
    def put(name, pos, mirror=False):
        src = parts[name]
        o = src.copy(); o.data = src.data
        sc.collection.objects.link(o)
        p = T(*pos); p.x += xoff
        o.location = p
        if mirror: o.scale.x = -1
        return o
    put("torso", (0, r["torso"], 0))
    hy = r["torso"] + r["head"]
    put("head", (0, hy, 0))
    if "ponytail" in parts: put("ponytail", (0, hy + 0.035, 0.1))
    for sx in (-1, 1):
        shy = r["torso"] + r["sh"][1]
        put("arm", (sx * r["sh"][0], shy, 0), mirror=(sx < 0))
        put("forearm", (sx * r["sh"][0], shy - r["arm"], 0), mirror=(sx < 0))
        put("thigh", (sx * r["hip"][0], r["hip"][1], 0))
        put("shin", (sx * r["hip"][0], r["hip"][1] - r["thigh"], 0))
    for o in list(parts.values()):
        bpy.data.objects.remove(o)
sc.render.engine = "BLENDER_WORKBENCH"
sc.display.shading.light = "STUDIO"
sc.display.shading.color_type = "MATERIAL"
sc.render.resolution_x, sc.render.resolution_y = 1100, 1100
sc.world = bpy.data.worlds.new("w"); sc.world.color = (0.6, 0.65, 0.7)
cam_d = bpy.data.cameras.new("cam"); cam_d.type = "ORTHO"; cam_d.ortho_scale = 2.0
cam = bpy.data.objects.new("cam", cam_d); sc.collection.objects.link(cam); sc.camera = cam
def shot(name, yaw, tz=0.9, scale=2.0, tx=0.0):
    cam_d.ortho_scale = scale
    d = 5.0
    cam.location = Vector((tx + math.sin(yaw) * d, math.cos(yaw) * d, tz))
    cam.rotation_euler = (Vector((tx, 0, tz)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = os.path.join(OUT_DIR, "..", "..", "..", "..", "tools", "blender", "preview_%s.png" % name)
    bpy.ops.render.render(write_still=True)
shot("front", 0.0, scale=2.1)
shot("angle", math.radians(40), scale=2.1)
shot("head", 0.0, tz=1.58, scale=0.9, tx=-0.5)
shot("headf", 0.0, tz=1.52, scale=0.9, tx=0.5)
print("PREVIEW DONE")
