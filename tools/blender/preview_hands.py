"""Assemble the hand nodes of character_male.glb in two poses and render a closeup (run in Blender)."""
import bpy, math, os
from mathutils import Vector
def T(x, y, z): return Vector((x, -z, y))
FING = [(-0.031, (0.038, 0.022, 0.018)), (-0.0105, (0.042, 0.025, 0.019)), (0.0105, (0.039, 0.023, 0.018)), (0.031, (0.031, 0.017, 0.015))]
THUMB = (0.036, 0.03, 0.026)
for _o in list(bpy.data.objects):
    if _o.name not in ("Camera", "Light"): bpy.data.objects.remove(_o)
sc = bpy.data.scenes.new("olivo_hand"); bpy.context.window.scene = sc
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=os.path.join(OUT_DIR, "character_male.glb"))
parts = {o.name.split(".")[0]: o for o in set(bpy.data.objects) - before if o.type == "MESH"}
for o in set(bpy.data.objects) - before:
    if o not in parts.values(): bpy.data.objects.remove(o)
def inst(name, parent, loc):
    o = parts[name].copy(); o.data = parts[name].data
    sc.collection.objects.link(o)
    o.parent = parent; o.location = T(*loc); o.rotation_mode = 'XYZ'
    return o
def hand(xoff, curl, thumb, yaw=0.0):
    root = bpy.data.objects.new("root", None); sc.collection.objects.link(root)
    root.location = T(xoff, 0, 0)
    palm = inst("palm", root, (0, 0, 0))
    for i, (z, lens) in enumerate(FING):
        prev = palm; off = (0, -0.092, z)
        for j, ln in enumerate("abc"):
            seg = inst("f%d%s" % (i, ln), prev, off)
            ang = (1.35, 1.55, 1.1)[j] * curl * (1 + 0.06 * i)
            seg.rotation_euler.y = ang       # three -Z rot == Blender +Y rot
            prev = seg; off = (0, -lens[j], 0)
    t0 = inst("t0", palm, (-0.012, -0.022, -0.03))
    t0.rotation_euler = (math.radians(-20) , thumb * 0.5, 0)
    t1 = inst("t1", t0, (0, -THUMB[0], 0)); t1.rotation_euler.y = thumb * 0.9
    t2 = inst("t2", t1, (0, -THUMB[1], 0)); t2.rotation_euler.y = thumb * 0.8
    return root
hand(-0.12, 0.25, 0.1); hand(0.0, 0.7, 0.5); hand(0.12, 1.0, 0.8)
for o in list(parts.values()): bpy.data.objects.remove(o)
sc.render.engine = "BLENDER_WORKBENCH"; sc.display.shading.light = "STUDIO"; sc.display.shading.color_type = "MATERIAL"
sc.render.resolution_x, sc.render.resolution_y = 1000, 700
sc.world = bpy.data.worlds.new("w"); sc.world.color = (0.6, 0.65, 0.7)
cd = bpy.data.cameras.new("c"); cd.type = "ORTHO"; cd.ortho_scale = 0.42
cam = bpy.data.objects.new("c", cd); sc.collection.objects.link(cam); sc.camera = cam
def shot(name, yaw):
    d = 3.0
    cam.location = Vector((math.sin(yaw) * d, -math.cos(yaw) * d, -0.09))
    cam.location.x += 0.0
    tgt = Vector((0, 0, -0.09))
    cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = os.path.join(OUT_DIR, "..", "..", "..", "..", "tools", "blender", "preview_%s.png" % name)
    bpy.ops.render.render(write_still=True)
# palm faces -X (three) == -X blender: view from the -X side (yaw -90deg), and from the back
shot("hand_palm", math.radians(-90)); shot("hand_side", math.radians(-20))
print("HAND PREVIEW DONE")
