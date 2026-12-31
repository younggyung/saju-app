"""
먹물 정령 3D 렌더 — Blender 헤드리스 스크립트.

사용: npm run mascot   (scripts/mascot/render.mjs 가 Blender를 찾아 이 파일을 실행)
출력: assets/mascot/{default,happy,surprised,sleepy}.webp  (투명 배경, 512x512)

모든 형태를 코드로 만든다 → 표정마다 같은 캐릭터가 보장되고, 색/모양 수정 후 다시 뽑기 쉽다.
좌표계: 카메라는 -Y 쪽에서 +Y를 본다. 얼굴은 몸의 -Y 면. x=좌우, z=위아래.
"""

import math
import os
import sys

import bpy  # pip으로 받은 bpy는 bmesh보다 먼저 불러와야 한다
import bmesh
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_DIR = os.path.join(ROOT, "assets", "mascot")
MOODS = ["default", "happy", "surprised", "sleepy"]
SIZE = 512
SAMPLES = int(os.environ.get("MASCOT_SAMPLES", "96"))

# 디자인 토큰과 같은 색 (src/design/tokens.ts)
INK_BODY = "#211C29"
INK_DARK = "#16131C"
EYE_WHITE = "#FFFFFF"
BLUSH = "#FF8FA3"
ZZZ = "#5B5566"


# ---------- 유틸 ----------

def srgb_to_linear(hex_color):
    h = hex_color.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i : i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


def set_input(node, names, value):
    """Blender 버전마다 소켓 이름이 달라서, 있는 이름에만 넣는다"""
    for n in names if isinstance(names, (list, tuple)) else [names]:
        if n in node.inputs:
            node.inputs[n].default_value = value
            return


def material(name, hex_color, roughness=0.4, coat=0.0, emission=0.0, sss=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    rgba = srgb_to_linear(hex_color)
    set_input(bsdf, "Base Color", rgba)
    set_input(bsdf, "Roughness", roughness)
    set_input(bsdf, ["Coat Weight", "Clearcoat"], coat)
    set_input(bsdf, ["Coat Roughness", "Clearcoat Roughness"], 0.08)
    set_input(bsdf, ["Subsurface Weight", "Subsurface"], sss)
    if emission > 0:
        set_input(bsdf, ["Emission Color", "Emission"], rgba)
        set_input(bsdf, "Emission Strength", emission)
    return mat


def link(obj, collection):
    for c in obj.users_collection:
        c.objects.unlink(obj)
    collection.objects.link(obj)


def new_collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def smooth(obj):
    for p in obj.data.polygons:
        p.use_smooth = True


# ---------- 장면 ----------

def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.resolution_x = SIZE
    scene.render.resolution_y = SIZE
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "Standard"  # 토큰 hex와 색이 맞도록 (AgX는 채도를 바꿈)
    scene.view_settings.look = "None"

    world = bpy.data.worlds.new("World")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = srgb_to_linear("#FBF7F0")  # 한지색 환경광
    bg.inputs["Strength"].default_value = 0.2
    scene.world = world
    return scene


def add_camera(scene):
    cam_data = bpy.data.cameras.new("Camera")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = 3.2
    cam = bpy.data.objects.new("Camera", cam_data)
    scene.collection.objects.link(cam)
    cam.location = (0, -10, 0.45)
    cam.rotation_euler = (math.radians(90), 0, 0)
    scene.camera = cam


def add_area_light(scene, name, location, energy, size, color="#FFFFFF"):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.size = size
    data.color = srgb_to_linear(color)[:3]
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = location
    # 원점(정령)을 바라보게
    direction = Vector((0, 0, 0.3)) - Vector(location)
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return obj


def add_lights(scene):
    """
    광택은 오른쪽 위 하나만(Gloss). 나머지 조명은 밝기만 주고 몸에 비치지 않는다.
    가장자리에 비친 흰빛은 밝은 배경에 묻혀 몸이 파인 것처럼 보인다.
    """
    soft = [
        add_area_light(scene, "Key", (-3.5, -5, 4.5), 650, 2.5),         # 왼쪽 위 앞: 메인 광
        add_area_light(scene, "Fill", (4, -4, 0.5), 250, 5, "#FFE9E4"),  # 오른쪽: 따뜻한 보조광
        add_area_light(scene, "Rim", (2.5, 4, 3), 700, 3),               # 뒤: 윤곽을 살리는 테두리광
    ]
    for light in soft:
        light.visible_glossy = False
    # 사각형 조명은 네모난 창문처럼 비쳐서, 길쭉한 타원으로 물방울 곡선을 따라가게 한다
    gloss = add_area_light(scene, "Gloss", (4, -3.6, 6.8), 320, 1.8)
    gloss.data.shape = "ELLIPSE"
    gloss.data.size_y = 4


# ---------- 몸 ----------

def build_body(base_col, ink):
    mesh = bpy.data.meshes.new("Body")
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=48, radius=1.0)
    for v in bm.verts:
        x, y, z = v.co
        if z > 0:
            t = z
            s = 1 - 0.42 * t ** 2.2  # 위쪽만 살짝 모아서 통통한 물방울
            x, y, z = x * s, y * s, z * (1 + 0.3 * t ** 2)
        else:
            z = z * 0.85  # 바닥은 살짝 눌린 말랑한 느낌
        v.co = (x * 1.06, y * 0.9, z)
    bm.to_mesh(mesh)
    bm.free()

    body = bpy.data.objects.new("Body", mesh)
    base_col.objects.link(body)
    smooth(body)
    body.data.materials.append(ink)

    # 붓끝 삐침: 꼭대기에서 위로 솟다가 오른쪽으로 말리는 곡선, 끝으로 갈수록 가늘게
    curve = bpy.data.curves.new("Tip", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.2
    curve.bevel_resolution = 8
    curve.use_fill_caps = True
    spline = curve.splines.new("BEZIER")
    # 몸 안쪽(z=1.05)에서 시작해 이음새 없이 솟았다가, 끝이 오른쪽으로 살짝 말리며 가늘어진다
    pts = [((0, 0, 1.05), 1.0), ((0, 0, 1.38), 0.62), ((0.1, 0, 1.6), 0.32), ((0.3, 0, 1.66), 0.12)]
    spline.bezier_points.add(len(pts) - 1)
    for bp, (co, r) in zip(spline.bezier_points, pts):
        bp.co = co
        bp.radius = r
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    tip = bpy.data.objects.new("Tip", curve)
    base_col.objects.link(tip)
    tip.data.materials.append(ink)
    return body


def on_surface(body, x, z, offset=0.0):
    """얼굴 평면 좌표(x, z)를 몸 표면 위 점과 바깥 방향 법선으로 바꾼다"""
    hit, loc, normal, _ = body.ray_cast(Vector((x, -5, z)), Vector((0, 1, 0)))
    if not hit:
        raise RuntimeError(f"얼굴 좌표 ({x}, {z})가 몸 밖이에요")
    return loc + normal * offset, normal


# ---------- 얼굴 부품 ----------

def ellipsoid(name, col, mat, location, normal, scale):
    """법선 방향으로 납작한 타원체 (local Y = 두께)"""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=1.0)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    smooth(obj)
    obj.data.materials.append(mat)
    obj.location = location
    obj.rotation_euler = normal.to_track_quat("-Y", "Z").to_euler()
    obj.scale = scale
    return obj


def stroke(name, col, mat, body, points_xz, thickness=0.035, lift=0.025):
    """얼굴 표면을 따라가는 둥근 선 (눈웃음, 입)"""
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = thickness
    curve.bevel_resolution = 6
    curve.use_fill_caps = True
    spline = curve.splines.new("POLY")
    spline.points.add(len(points_xz) - 1)
    for p, (x, z) in zip(spline.points, points_xz):
        loc, _ = on_surface(body, x, z, lift)
        p.co = (*loc, 1.0)
    obj = bpy.data.objects.new(name, curve)
    col.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def arc(cx, cz, half_width, height, n=24):
    """(cx, cz) 중심, 폭 2*half_width 의 포물선. height>0 이면 위로 볼록 (^), <0 이면 아래로 (u)"""
    pts = []
    for i in range(n + 1):
        t = -1 + 2 * i / n
        pts.append((cx + t * half_width, cz + height * (1 - t * t)))
    return pts


EYE_X, EYE_Z = 0.36, 0.0
MOUTH_Z = -0.3
BLUSH_X, BLUSH_Z = 0.64, -0.22
EYE_SIZE = 1.3  # 기본 눈 크기 배율


def build_blush(body, col, mat):
    for sx in (-1, 1):
        loc, n = on_surface(body, sx * BLUSH_X, BLUSH_Z, 0.0)
        ellipsoid(f"Blush{sx}", col, mat, loc, n, (0.13, 0.025, 0.075))


def build_open_eyes(body, col, white, pupil, sparkle, eye_scale=1.0, pupil_scale=1.0):
    k = EYE_SIZE * eye_scale
    for sx in (-1, 1):
        x = sx * EYE_X
        loc, n = on_surface(body, x, EYE_Z, 0.0)
        ellipsoid(f"Eye{sx}", col, white, loc, n, (0.15 * k, 0.05, 0.18 * k))
        ploc, pn = on_surface(body, x, EYE_Z - 0.035 * k, 0.045)
        ellipsoid(f"Pupil{sx}", col, pupil, ploc, pn, (0.1 * k * pupil_scale, 0.03, 0.11 * k * pupil_scale))
        sloc, sn = on_surface(body, x + 0.045 * k, EYE_Z + 0.01 * k, 0.075)
        ellipsoid(f"Sparkle{sx}", col, sparkle, sloc, sn, (0.035 * k, 0.015, 0.035 * k))


def build_mood(mood, body, col, m):
    if mood == "default":
        build_open_eyes(body, col, m["white"], m["pupil"], m["sparkle"])
        stroke("Mouth", col, m["white"], body, arc(0, MOUTH_Z, 0.09, -0.06), 0.026)
    elif mood == "happy":
        for sx in (-1, 1):
            stroke(f"EyeArc{sx}", col, m["white"], body, arc(sx * EYE_X, EYE_Z - 0.05, 0.15, 0.13), 0.04)
        stroke("Mouth", col, m["white"], body, arc(0, MOUTH_Z + 0.02, 0.13, -0.1), 0.034)
    elif mood == "surprised":
        build_open_eyes(body, col, m["white"], m["pupil"], m["sparkle"], eye_scale=1.15, pupil_scale=0.75)
        loc, n = on_surface(body, 0, MOUTH_Z - 0.06, 0.0)
        ellipsoid("Mouth", col, m["white"], loc, n, (0.075, 0.03, 0.095))
    elif mood == "sleepy":
        for sx in (-1, 1):
            stroke(f"EyeLid{sx}", col, m["white"], body, arc(sx * EYE_X, EYE_Z - 0.03, 0.14, -0.05), 0.04)
        stroke("Mouth", col, m["white"], body, arc(0, MOUTH_Z - 0.02, 0.05, -0.02), 0.022)
        for i, (x, z, size) in enumerate([(0.85, 1.0, 0.34), (1.15, 1.35, 0.24)]):
            bpy.ops.object.text_add(location=(x, -0.3, z), rotation=(math.radians(90), 0, math.radians(-8)))
            t = bpy.context.object
            t.name = f"Z{i}"
            t.data.body = "z"
            t.data.size = size
            t.data.extrude = 0.025
            t.data.bevel_depth = 0.008
            t.data.materials.append(m["zzz"])
            link(t, col)
    build_blush(body, col, m["blush"])


# ---------- 실행 ----------

def main():
    scene = reset_scene()
    add_camera(scene)
    add_lights(scene)

    mats = {
        "ink": material("Ink", INK_BODY, roughness=0.32, coat=1.0, sss=0.0),
        "white": material("EyeWhite", EYE_WHITE, roughness=0.35, emission=0.25),
        "pupil": material("Pupil", INK_DARK, roughness=0.15, coat=1.0),
        "sparkle": material("Sparkle", EYE_WHITE, roughness=0.2, emission=2.0),
        "blush": material("Blush", BLUSH, roughness=0.6, emission=0.15),
        "zzz": material("Zzz", ZZZ, roughness=0.5),
    }

    base = new_collection("Base")
    body = build_body(base, mats["ink"])

    mood_cols = {}
    for mood in MOODS:
        col = new_collection(f"Mood_{mood}")
        build_mood(mood, body, col, mats)
        mood_cols[mood] = col

    os.makedirs(OUT_DIR, exist_ok=True)
    only = [a for a in sys.argv[sys.argv.index("--") + 1 :]] if "--" in sys.argv else []
    for mood in MOODS:
        if only and mood not in only:
            continue
        for name, col in mood_cols.items():
            col.hide_render = name != mood
        scene.render.image_settings.file_format = "WEBP"
        scene.render.image_settings.color_mode = "RGBA"
        scene.render.image_settings.quality = 90
        scene.render.filepath = os.path.join(OUT_DIR, f"{mood}.webp")
        bpy.ops.render.render(write_still=True)
        print(f"[mascot] {mood} → {scene.render.filepath}")


main()
