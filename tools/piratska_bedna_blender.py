# Pirátská bedna s pokladem – low-poly model pro Planetu followerů
# Blender 4.x / 5.x: Scripting → Open → tenhle soubor → Run Script (Alt+P)
#
# Co vznikne:
#   Bedna_Telo   – truhla (dřevěná prkna, železné pásy, zlaté rohy, zámek s lebkou)
#   Bedna_Viko   – oblé víko, počátek je v pantech vzadu → otevře se otočením kolem osy X
#   Bedna_Poklad – zlaťáky a drahokamy uvnitř (jde vypnout)
# Ve hře: díl „Bedna_Viko“ stačí otočit o −70° kolem X a bedna je otevřená.
# Na konci se volitelně uloží GLB (EXPORT_GLB = True) vedle .blend souboru nebo na plochu.

import bpy, bmesh, math, os, random
from mathutils import Vector

# ---------------- nastavení ----------------
SIRKA, HLOUBKA, VYSKA = 1.0, 0.62, 0.48   # rozměry těla bedny v metrech
VIKO_OTEVRENO = 0        # úhel otevření víka ve stupních (0 = zavřeno, 70 = otevřeno)
POKLAD = True            # zlaťáky a drahokamy uvnitř
SMAZAT_SCENU = True      # před stavbou smazat všechny objekty ve scéně
EXPORT_GLB = True        # uložit bedna_piratu.glb
SEED = 7
random.seed(SEED)

# ---------------- pomocné funkce ----------------
def mat(name, color, metal=0.0, rough=0.7, emit=None):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if emit:
        for k in ("Emission Color", "Emission"):
            if k in b.inputs: b.inputs[k].default_value = (*emit, 1); break
        if "Emission Strength" in b.inputs: b.inputs["Emission Strength"].default_value = 1.5
    m.diffuse_color = (*color, 1)
    return m

M_DREVO  = mat("Bedna_Drevo",  (0.36, 0.20, 0.09), 0.0, 0.85)
M_DREVO2 = mat("Bedna_Drevo_tmave", (0.24, 0.12, 0.05), 0.0, 0.9)
M_ZELEZO = mat("Bedna_Zelezo", (0.13, 0.13, 0.15), 0.8, 0.45)
M_ZLATO  = mat("Bedna_Zlato",  (1.0, 0.72, 0.18), 1.0, 0.25)
M_KOST   = mat("Bedna_Kost",   (0.92, 0.88, 0.76), 0.0, 0.6)
M_CERNA  = mat("Bedna_Cerna",  (0.02, 0.02, 0.02), 0.0, 0.8)
M_RUBIN  = mat("Bedna_Rubin",  (0.85, 0.05, 0.12), 0.2, 0.15, emit=(0.5, 0.0, 0.05))
M_SMARAG = mat("Bedna_Smaragd", (0.05, 0.75, 0.3), 0.2, 0.15, emit=(0.0, 0.35, 0.1))

def give(obj, m):
    obj.data.materials.clear(); obj.data.materials.append(m); return obj

def box(name, size, loc, m, bevel=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = o.modifiers.new("Bevel", "BEVEL"); mod.width = bevel; mod.segments = 1
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return give(o, m)

def cyl(name, r, depth, loc, m, rot=(0, 0, 0), verts=12):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; return give(o, m)

def half_cyl(name, r, length, center, m, verts=14):
    """Půlválec ležící podél osy X, oblou stranou nahoru, rovná strana dole v center.z."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    pts = [(math.cos(math.pi * i / verts), math.sin(math.pi * i / verts)) for i in range(verts + 1)]
    L = [bm.verts.new((-length / 2, r * c, r * s)) for c, s in pts]
    R = [bm.verts.new((length / 2, r * c, r * s)) for c, s in pts]
    for i in range(verts): bm.faces.new((L[i], L[i + 1], R[i + 1], R[i]))
    bm.faces.new(L[::-1]); bm.faces.new(R)
    bm.faces.new((L[0], R[0], R[-1], L[-1]))  # spodní deska
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.location = center; return give(o, m)

def join(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join(); o = bpy.context.active_object; o.name = name; o.data.name = name
    for p in o.data.polygons: p.use_smooth = False   # low-poly ploché stínování
    return o

# ---------------- scéna ----------------
if SMAZAT_SCENU:
    bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete()

W, D, H = SIRKA, HLOUBKA, VYSKA
T = 0.035  # tloušťka kování

# ---------------- tělo ----------------
telo = []
# prkna: 4 vodorovná prkna na každé straně (drobné spáry dávají dřevu strukturu)
PRKNA = 4
for i in range(PRKNA):
    z = H * (i + 0.5) / PRKNA; ph = H / PRKNA - 0.012
    m = M_DREVO if i % 2 == 0 else M_DREVO2
    telo.append(box(f"prkno_p{i}", (W, 0.04, ph), (0, -D / 2 + 0.02, z), m, 0.006))   # přední
    telo.append(box(f"prkno_z{i}", (W, 0.04, ph), (0, D / 2 - 0.02, z), m, 0.006))    # zadní
    telo.append(box(f"prkno_l{i}", (0.04, D - 0.08, ph), (-W / 2 + 0.02, 0, z), m, 0.006))
    telo.append(box(f"prkno_r{i}", (0.04, D - 0.08, ph), (W / 2 - 0.02, 0, z), m, 0.006))
telo.append(box("dno", (W - 0.02, D - 0.02, 0.04), (0, 0, 0.02), M_DREVO2))
telo.append(box("vnitrek", (W - 0.09, D - 0.09, 0.02), (0, 0, H - 0.08), M_CERNA))  # tmavé dno pod pokladem

# železné pásy kolem těla (svislé, 2×) a lem nahoře i dole
for x in (-W * 0.3, W * 0.3):
    telo.append(box("pas_p", (0.07, T, H), (x, -D / 2 - T / 2 + 0.005, H / 2), M_ZELEZO))
    telo.append(box("pas_z", (0.07, T, H), (x, D / 2 + T / 2 - 0.005, H / 2), M_ZELEZO))
for z in (0.03, H - 0.02):
    telo.append(box("lem_p", (W + 0.02, T, 0.05), (0, -D / 2 - T / 2 + 0.005, z), M_ZELEZO))
    telo.append(box("lem_z", (W + 0.02, T, 0.05), (0, D / 2 + T / 2 - 0.005, z), M_ZELEZO))
    telo.append(box("lem_l", (T, D + 0.02, 0.05), (-W / 2 - T / 2 + 0.005, 0, z), M_ZELEZO))
    telo.append(box("lem_r", (T, D + 0.02, 0.05), (W / 2 + T / 2 - 0.005, 0, z), M_ZELEZO))

# zlaté rohové kování (8 rohů) a nýty
for sx in (-1, 1):
    for sy in (-1, 1):
        for z in (0.06, H - 0.06):
            telo.append(box("roh", (0.09, 0.09, 0.12), (sx * (W / 2 - 0.03), sy * (D / 2 - 0.03), z), M_ZLATO, 0.012))
for x in (-W * 0.3, W * 0.3):
    for z in (H * 0.25, H * 0.5, H * 0.75):
        telo.append(cyl("nyt", 0.014, 0.02, (x, -D / 2 - T, z), M_ZLATO, rot=(math.pi / 2, 0, 0), verts=8))

# zámek s lebkou vpředu
telo.append(box("zamek", (0.16, 0.035, 0.18), (0, -D / 2 - 0.03, H - 0.1), M_ZLATO, 0.01))
telo.append(cyl("lebka", 0.045, 0.03, (0, -D / 2 - 0.055, H - 0.07), M_KOST, rot=(math.pi / 2, 0, 0), verts=10))
telo.append(box("celist", (0.05, 0.03, 0.03), (0, -D / 2 - 0.055, H - 0.115), M_KOST))
for x in (-0.017, 0.017):
    telo.append(cyl("oko", 0.011, 0.012, (x, -D / 2 - 0.071, H - 0.066), M_CERNA, rot=(math.pi / 2, 0, 0), verts=6))
telo.append(cyl("klicova_dirka", 0.012, 0.01, (0, -D / 2 - 0.05, H - 0.16), M_CERNA, rot=(math.pi / 2, 0, 0), verts=8))
telo.append(box("klicova_dirka2", (0.01, 0.01, 0.025), (0, -D / 2 - 0.05, H - 0.175), M_CERNA))

# madla po stranách (kruhy z železa)
for sx in (-1, 1):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.06, minor_radius=0.012, major_segments=10, minor_segments=5,
                                     location=(sx * (W / 2 + 0.035), 0, H * 0.6), rotation=(0, math.pi / 2, 0))
    o = bpy.context.active_object; o.name = "madlo"; telo.append(give(o, M_ZELEZO))
    telo.append(box("madlo_drzak", (0.03, 0.05, 0.04), (sx * (W / 2 + 0.015), 0, H * 0.6 + 0.06), M_ZELEZO))

TELO = join(telo, "Bedna_Telo")

# ---------------- víko (oblé) ----------------
R = D / 2
viko = []
viko.append(half_cyl("viko_drevo", R, W, (0, 0, 0), M_DREVO))
for x in (-W * 0.3, W * 0.3):                       # železné pásy přes víko
    viko.append(half_cyl("viko_pas", R + 0.012, 0.075, (x, 0, 0), M_ZELEZO))
for x in (-W / 2 + 0.02, W / 2 - 0.02):              # zlaté lemy na bocích víka
    viko.append(half_cyl("viko_lem", R + 0.015, 0.05, (x, 0, 0), M_ZLATO))
viko.append(box("viko_jazyk", (0.1, 0.03, 0.09), (0, -R - 0.02, 0.02), M_ZLATO, 0.008))  # jazýček zámku
VIKO = join(viko, "Bedna_Viko")
# počátek víka do pantů (zadní horní hrana), aby se otvíralo kolem osy X
VIKO.location = (0, 0, H)
bpy.context.scene.cursor.location = (0, D / 2, H)
bpy.ops.object.select_all(action="DESELECT"); VIKO.select_set(True); bpy.context.view_layer.objects.active = VIKO
bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
bpy.context.scene.cursor.location = (0, 0, 0)
VIKO.rotation_euler.x = -math.radians(VIKO_OTEVRENO)
VIKO.parent = TELO
VIKO.matrix_parent_inverse = TELO.matrix_world.inverted()

# ---------------- poklad ----------------
if POKLAD:
    poklad = []
    base_z = H - 0.07
    for i in range(70):                              # hromada zlaťáků
        r = random.random() ** 0.7
        x = random.uniform(-W / 2 + 0.1, W / 2 - 0.1); y = random.uniform(-D / 2 + 0.08, D / 2 - 0.08)
        z = base_z + 0.05 * (1 - abs(x) / (W / 2)) * (1 - abs(y) / (D / 2)) + random.uniform(0, 0.03)
        c = cyl("zlatak", 0.03, 0.008, (x, y, z), M_ZLATO,
                rot=(random.uniform(-0.5, 0.5), random.uniform(-0.5, 0.5), 0), verts=8)
        poklad.append(c)
    for i, m in enumerate([M_RUBIN, M_SMARAG, M_RUBIN]):  # drahokamy
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.035,
                                              location=(-0.25 + 0.25 * i, random.uniform(-0.1, 0.1), base_z + 0.08))
        o = bpy.context.active_object; o.name = "drahokam"; o.scale.z = 1.4; poklad.append(give(o, m))
    POKLAD_OBJ = join(poklad, "Bedna_Poklad")
    POKLAD_OBJ.parent = TELO

bpy.ops.object.select_all(action="DESELECT")
TELO.select_set(True); bpy.context.view_layer.objects.active = TELO
print("Pirátská bedna hotová: Bedna_Telo, Bedna_Viko" + (", Bedna_Poklad" if POKLAD else ""))

# ---------------- export GLB ----------------
if EXPORT_GLB:
    folder = os.path.dirname(bpy.data.filepath) if bpy.data.filepath else os.path.join(os.path.expanduser("~"), "Desktop")
    path = os.path.join(folder, "bedna_piratu.glb")
    try:
        bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=False, export_apply=True)
        print("Uloženo:", path)
    except Exception as e:
        print("Export GLB se nepovedl:", e)
