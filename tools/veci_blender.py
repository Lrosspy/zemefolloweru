# 30 low-poly věcí do editoru dungeonů – Planeta followerů
# Blender 4.x / 5.x: Scripting → Open → Run Script. Každá věc se postaví a uloží jako models/veci/<id>.glb.
# Spuštění bez okna: blender -b -P veci_blender.py -- <výstupní složka>
# Rozměry jsou v metrech (postava hráče ~1,8 m), počátek uprostřed dole, předek kouká do −Y (ve hře +Z).
import bpy, math, os, sys, random

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.join(os.path.dirname(bpy.data.filepath) or os.path.expanduser('~/Desktop'), 'veci')
os.makedirs(OUT, exist_ok=True)
PI = math.pi

# ---------- materiály ----------
def mat(name, c, metal=0.0, rough=.75, emit=None, alpha=1.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    if emit:
        for k in ('Emission Color', 'Emission'):
            if k in b.inputs: b.inputs[k].default_value = (*emit, 1); break
        if 'Emission Strength' in b.inputs: b.inputs['Emission Strength'].default_value = 2.0
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        try: m.surface_render_method = 'BLENDED'
        except Exception: m.blend_method = 'BLEND'
    m.diffuse_color = (*c, alpha); return m
DREVO = mat('V_drevo', (.36, .2, .09), 0, .85); DREVO2 = mat('V_drevo_tm', (.22, .12, .05), 0, .9)
ZELEZO = mat('V_zelezo', (.14, .14, .16), .8, .45); ZLATO = mat('V_zlato', (1, .72, .18), 1, .25)
MOSAZ = mat('V_mosaz', (.75, .55, .22), 1, .35); KOST = mat('V_kost', (.9, .86, .74), 0, .65)
CERNA = mat('V_cerna', (.02, .02, .02), 0, .8); LATKA = mat('V_latka', (.75, .68, .52), 0, .95)
CERVENA = mat('V_cervena', (.55, .06, .05), 0, .8); ZELENA = mat('V_zelena', (.08, .45, .15), 0, .6)
MODRA = mat('V_modra', (.1, .3, .7), 0, .6); ZLUTA = mat('V_zluta', (.95, .78, .1), 0, .6)
SKLO = mat('V_sklo', (.25, .55, .35), 0, .1, alpha=.55); SKLO2 = mat('V_sklo_cire', (.75, .85, .95), 0, .05, alpha=.3)
KAMEN = mat('V_kamen', (.42, .41, .4), 0, .95); PAPIR = mat('V_papir', (.86, .78, .58), 0, .9)
PLAMEN = mat('V_plamen', (1, .6, .15), 0, .5, emit=(1, .5, .1)); RUBIN = mat('V_rubin', (.85, .05, .12), .2, .15, emit=(.5, 0, .05))
SMARAG = mat('V_smaragd', (.05, .75, .3), .2, .15, emit=(0, .35, .1)); PISEK = mat('V_pisek', (.9, .75, .45), 0, .9)
RYBA = mat('V_ryba', (.55, .58, .5), .3, .5); PAVOUK = mat('V_pavouk', (.08, .06, .07), 0, .7); OKO = mat('V_oko', (1, .1, .1), 0, .3, emit=(1, 0, 0))
PERI = mat('V_peri_cervene', (.85, .08, .05), 0, .7)

# ---------- primitiva ----------
P = []
def _fin(o, m, name):
    o.name = name; o.data.materials.clear(); o.data.materials.append(m); P.append(o); return o
def box(sx, sy, sz, x=0, y=0, z=0, m=DREVO, r=(0, 0, 0), n='box'):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=r); o = bpy.context.active_object; o.scale = (sx, sy, sz); return _fin(o, m, n)
def cyl(rad, h, x=0, y=0, z=0, m=DREVO, r=(0, 0, 0), v=12, r2=None, n='cyl'):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=rad, depth=h, location=(x, y, z), rotation=r)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=rad, radius2=r2, depth=h, location=(x, y, z), rotation=r)
    return _fin(bpy.context.active_object, m, n)
def sph(rad, x=0, y=0, z=0, m=KOST, s=(1, 1, 1), sub=1, n='sph', uv=False):
    if uv: bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=rad, location=(x, y, z))
    else: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=rad, location=(x, y, z))
    o = bpy.context.active_object; o.scale = s; return _fin(o, m, n)
def tor(R, r, x=0, y=0, z=0, m=ZELEZO, rot=(0, 0, 0), seg=12, n='tor'):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=5, location=(x, y, z), rotation=rot)
    return _fin(bpy.context.active_object, m, n)

def barrel(x, y, z, h=.9, rad=.33, rot=(0, 0, 0), m=DREVO):
    cyl(rad * .92, h, x, y, z, m, rot, 12);
    import mathutils
    for t in (-.38, 0, .38):  # boule uprostřed + obruče
        rr = rad if t == 0 else rad * .96
        d = mathutils.Euler(rot).to_matrix() @ mathutils.Vector((0, 0, t * h))
        cyl(rr * (1.02 if t else 1.0), h * (.3 if t == 0 else .05), x + d.x, y + d.y, z + d.z, m if t == 0 else ZELEZO, rot, 12)

def coin_pile(x, y, z, r=.35, n=40, h=.2):
    for i in range(n):
        a = random.uniform(0, 2 * PI); d = r * math.sqrt(random.random())
        zz = z + h * (1 - d / r) * random.uniform(.6, 1)
        cyl(.045, .012, x + d * math.cos(a), y + d * math.sin(a), zz, ZLATO, (random.uniform(-.5, .5), random.uniform(-.5, .5), 0), 8)

# ---------- 30 věcí ----------
def truhla_otevrena():
    box(.8, .5, .42, 0, 0, .21, DREVO); box(.82, .52, .05, 0, 0, .44, ZELEZO)
    for x in (-.26, .26): box(.06, .52, .44, x, 0, .22, ZELEZO)
    coin_pile(0, 0, .42, .3, 35, .1); sph(.05, -.12, .05, .5, RUBIN); sph(.05, .15, -.05, .49, SMARAG)
    l = box(.8, .06, .42, 0, .3, .62, DREVO, (-.35, 0, 0)); box(.06, .07, .43, -.26, .3, .62, ZELEZO, (-.35, 0, 0)); box(.06, .07, .43, .26, .3, .62, ZELEZO, (-.35, 0, 0))
def hromada_zlata():
    coin_pile(0, 0, .03, .7, 140, .45)
    for i, (x, y) in enumerate([(-.2, .1), (.25, -.15), (0, .3), (.1, -.35)]): sph(.06, x, y, .35 - abs(x) * .3, RUBIN if i % 2 else SMARAG)
    cyl(.12, .3, .35, .25, .15, ZLATO, (0, 0, 0), 10, .06)  # pohár
    box(.25, .18, .12, -.4, -.25, .06, ZLATO, (0, 0, .4))  # zlatá cihla
def sud_rumu():
    box(.08, .6, .28, -.32, 0, .14, DREVO2); box(.08, .6, .28, .32, 0, .14, DREVO2)
    barrel(0, 0, .52, .95, .34, (0, PI / 2, 0)); cyl(.04, .12, 0, -.0, .52, MOSAZ, (0, PI / 2, 0))
    cyl(.025, .1, .52, 0, .45, MOSAZ, (0, 0, 0), 8)
def sud_prachu():
    barrel(0, 0, .35, .7, .27);
    import mathutils
    for i in range(6): cyl(.012, .06, .02 + i * .025, .02 * math.sin(i), .72 + i * .015, CERNA, (0, .6, 0), 6)
    sph(.035, .17, .02, .82, PLAMEN); box(.3, .02, .14, 0, -.27, .4, LATKA)
def delove_koule():
    r = .1; z0 = r
    for layer, n in enumerate([3, 2, 1]):
        for i in range(n):
            for j in range(n):
                sph(r, (i - (n - 1) / 2) * 2 * r, (j - (n - 1) / 2) * 2 * r, z0 + layer * r * 1.45, CERNA, sub=2)
def lahve_rumu():
    for i, (x, y) in enumerate([(-.12, 0), (.05, .08), (.14, -.06)]):
        cyl(.06, .26, x, y, .13, SKLO if i != 1 else DREVO2, v=10); cyl(.022, .1, x, y, .31, SKLO, v=8); cyl(.025, .03, x, y, .37, DREVO2, v=8)
        box(.08, .005, .08, x, y - .06, .14, PAPIR)
    box(.04, .26, .05, .05, -.2, .025, SKLO, (0, 0, .7))  # rozbitá ležící láhev
def bedna_lahvi():
    box(.7, .5, .32, 0, 0, .16, DREVO); box(.72, .52, .04, 0, 0, .3, DREVO2)
    for i in range(3):
        for j in range(2): cyl(.05, .3, -.22 + i * .22, -.11 + j * .22, .42, SKLO, v=8); cyl(.02, .08, -.22 + i * .22, -.11 + j * .22, .6, SKLO, v=6)
def dalekohled():
    for a in (0, 2.1, 4.2): box(.03, .03, 1.15, .22 * math.cos(a), .22 * math.sin(a), .55, DREVO2, (.2 * math.sin(a), -.2 * math.cos(a), 0))
    cyl(.05, 1.0, 0, -.1, 1.2, MOSAZ, (1.25, 0, 0), 12, .035); cyl(.055, .06, 0, -.55, 1.38, ZELEZO, (1.25, 0, 0)); sph(.06, 0, 0, 1.12, MOSAZ)
def globus():
    cyl(.22, .05, 0, 0, .025, DREVO2); cyl(.04, .7, 0, 0, .38, DREVO2, v=8); sph(.25, 0, 0, .95, MODRA, sub=2)
    for i in range(5): sph(.08 + .03 * (i % 2), .25 * math.cos(i * 1.3) * .8, .25 * math.sin(i * 1.3) * .8, .95 + .1 * math.sin(i * 2), ZELENA, (1, 1, .6), sub=1)
    tor(.28, .015, 0, 0, .95, MOSAZ, (PI / 2, 0, .4))
def presypaci_hodiny():
    for z in (.02, .62): cyl(.17, .04, 0, 0, z, DREVO2)
    for a in (0, 2.1, 4.2): cyl(.015, .6, .14 * math.cos(a), .14 * math.sin(a), .32, DREVO2, v=6)
    cyl(.11, .27, 0, 0, .18, SKLO2, v=10, r2=.015); cyl(.015, .27, 0, 0, .46, SKLO2, v=10, r2=.11); cyl(.08, .06, 0, 0, .08, PISEK, v=10, r2=.04)
def lodni_zvon():
    for x in (-.35, .35): box(.07, .07, 1.3, x, 0, .65, DREVO)
    box(.8, .08, .08, 0, 0, 1.3, DREVO); box(.8, .4, .06, 0, 0, .03, DREVO2)
    cyl(.22, .32, 0, 0, 1.06, MOSAZ, v=14, r2=.12); cyl(.23, .04, 0, 0, .9, MOSAZ, v=14); sph(.04, 0, 0, .87, ZELEZO); cyl(.01, .4, 0, 0, .7, LATKA, v=6)
def kreslo_kapitana():
    box(.6, .55, .08, 0, 0, .45, DREVO); box(.56, .5, .05, 0, 0, .5, CERVENA)
    for x in (-.26, .26):
        for y in (-.22, .22): cyl(.035, .45, x, y, .22, DREVO2, v=8)
        box(.06, .5, .05, x, 0, .72, DREVO2); box(.05, .05, .25, x, -.22, .6, DREVO2)
    box(.6, .07, .75, 0, .25, .85, DREVO); box(.5, .03, .6, 0, .22, .85, CERVENA); sph(.06, -.25, .25, 1.25, ZLATO); sph(.06, .25, .25, 1.25, ZLATO)
def stul_s_mapou():
    box(1.4, .9, .07, 0, 0, .8, DREVO)
    for x in (-.6, .6):
        for y in (-.36, .36): box(.08, .08, .78, x, y, .39, DREVO2)
    box(.8, .55, .005, 0, 0, .84, PAPIR, (0, 0, .1)); box(.04, .04, .005, .1, .05, .845, CERVENA)
    cyl(.07, .03, .45, -.25, .85, MOSAZ, v=12); cyl(.03, .14, -.5, .25, .9, KOST, v=8); sph(.025, -.5, .25, 1.0, PLAMEN)
    cyl(.02, .35, .3, .3, .86, PAPIR, (0, PI / 2, .3), 8)
def pult_s_knihou():
    cyl(.05, .9, 0, 0, .45, DREVO2, v=8); box(.4, .35, .05, 0, 0, .02, DREVO2)
    box(.55, .4, .05, 0, -.02, .95, DREVO, (-.4, 0, 0))
    box(.24, .32, .04, -.13, -.03, 1.0, PAPIR, (-.4, 0, .05)); box(.24, .32, .04, .13, -.03, 1.0, PAPIR, (-.4, 0, -.05)); box(.5, .34, .02, 0, -.0, .975, CERVENA, (-.4, 0, 0))
def stojan_mecu():
    box(1.0, .3, .06, 0, 0, .03, DREVO2); box(1.0, .06, .06, 0, .08, .75, DREVO2)
    for x in (-.45, .45): box(.06, .06, .78, x, .08, .39, DREVO2)
    for i in range(4):
        x = -.3 + i * .2; box(.035, .012, .75, x, 0, .5, ZELEZO, (.12, 0, 0)); box(.15, .03, .03, x, .03, .9, ZLATO); cyl(.018, .14, x, .04, 1.0, DREVO2, (.12, 0, 0), 6)
def erb_stit():
    box(.04, .08, 1.4, -0, .05, .7, DREVO2)
    cyl(.32, .05, 0, 0, 1.2, CERVENA, (PI / 2, 0, 0), 16); tor(.32, .025, 0, -.02, 1.2, ZLATO, (PI / 2, 0, 0), 16); sph(.07, 0, -.04, 1.2, ZLATO)
    for s in (-1, 1): box(.04, .01, .9, 0, -.05, 1.2, ZELEZO, (0, s * .75, 0)); box(.15, .03, .03, s * .3, -.05, .88, ZLATO, (0, s * .75, 0))
def hrob_kriz():
    box(.6, .9, .12, 0, .1, .06, KAMEN); box(.07, .05, 1.0, 0, -.3, .5, DREVO2); box(.5, .05, .07, 0, -.3, .75, DREVO2)
    sph(.12, .1, .3, .2, KOST, (1, 1.1, .9)); box(.25, .03, .2, 0, -.33, .7, LATKA, (0, .2, 0))
def lebka_svicka():
    sph(.15, 0, 0, .14, KOST, (1, 1.1, .95), 2); box(.14, .1, .07, 0, -.06, .05, KOST)
    for x in (-.05, .05): sph(.035, x, -.13, .17, CERNA)
    cyl(.04, .22, 0, 0, .38, PAPIR, v=8); sph(.03, 0, 0, .52, PLAMEN, (1, 1, 1.6))
    for i in range(3): sph(.025, .03 * i - .03, -.02 * i, .3 - .04 * i, PAPIR, (1, 1, 1.8))
def papousek_bidlo():
    cyl(.25, .04, 0, 0, .02, DREVO2); cyl(.03, 1.3, 0, 0, .65, DREVO2, v=8); box(.5, .04, .04, 0, 0, 1.3, DREVO2)
    sph(.09, 0, 0, 1.45, PERI, (1, 1.1, 1.5)); sph(.065, 0, -.02, 1.6, PERI); cyl(.025, .07, 0, -.08, 1.58, ZLUTA, (PI / 2 + .4, 0, 0), 6, .002)
    for s in (-1, 1): sph(.05, s * .08, .02, 1.45, MODRA, (.5, 1.2, 1.6)); sph(.012, s * .04, -.06, 1.63, CERNA)
    box(.05, .02, .25, 0, .08, 1.26, ZLUTA, (.3, 0, 0))
def lodni_lucerna():
    cyl(.05, 1.4, 0, 0, .7, DREVO2, v=8); box(.4, .05, .05, .15, 0, 1.4, DREVO2); cyl(.22, .05, 0, 0, .02, DREVO2)
    cyl(.01, .15, .3, 0, 1.32, ZELEZO, v=6); box(.17, .17, .24, .3, 0, 1.1, SKLO2); box(.19, .19, .03, .3, 0, 1.23, ZELEZO); box(.19, .19, .03, .3, 0, .97, ZELEZO)
    for dx in (-.08, .08):
        for dy in (-.08, .08): box(.015, .015, .24, .3 + dx, dy, 1.1, ZELEZO)
    sph(.04, .3, 0, 1.08, PLAMEN, (1, 1, 1.4))
def kladka_lano():
    for x in (-.4, .4): box(.08, .08, 1.6, x, 0, .8, DREVO)
    box(.9, .08, .08, 0, 0, 1.6, DREVO); cyl(.12, .06, 0, 0, 1.4, DREVO2, (0, PI / 2, 0), 12); box(.03, .1, .22, 0, 0, 1.48, ZELEZO)
    cyl(.012, 1.1, -.12, 0, .85, LATKA, v=6); cyl(.012, .9, .12, 0, .95, LATKA, v=6); box(.25, .25, .25, .12, 0, .38, DREVO)
    for i in range(5): tor(.18 - i * .005, .02, -.25, -.25, .03 + i * .035, LATKA)
def lodni_okno():
    box(.9, .12, .9, 0, 0, 1.2, DREVO2); cyl(.3, .14, 0, -.0, 1.2, MOSAZ, (PI / 2, 0, 0), 16); cyl(.24, .16, 0, 0, 1.2, SKLO2, (PI / 2, 0, 0), 16)
    for a in range(8): sph(.025, .27 * math.cos(a * PI / 4), -.08, 1.2 + .27 * math.sin(a * PI / 4), MOSAZ)
def zlomeny_stozar():
    cyl(.18, 1.6, 0, 0, .8, DREVO, v=10, r2=.15); cyl(.15, .2, 0, 0, 1.68, DREVO2, (.3, .2, 0), 7, .02)
    cyl(.13, 1.2, .55, .2, .1, DREVO, (0, PI / 2 - .1, .35), 10)
    box(1.0, .02, .8, .1, -.22, .75, LATKA, (.2, 0, .2)); box(.5, .02, .4, .5, -.3, .3, LATKA, (1.1, .3, .4))
    for i in range(6): tor(.2, .03, 0, 0, .25 + i * .04, LATKA)
def stojan_harpun():
    box(.9, .35, .06, 0, 0, .03, DREVO2); box(.9, .05, .08, 0, .12, 1.0, DREVO2)
    for x in (-.4, .4): box(.06, .06, 1.0, x, .12, .5, DREVO2)
    for i in range(3):
        x = -.22 + i * .22; cyl(.02, 1.5, x, .05, .78, DREVO, (.08, 0, 0), 6); cyl(.045, .2, x, .0, 1.6, ZELEZO, (.08, 0, 0), 6, .0)
        box(.1, .01, .05, x, .0, 1.5, ZELEZO, (.08, 0, 0))
def kostky_stul():
    cyl(.4, .05, 0, 0, .7, DREVO, v=14); cyl(.05, .68, 0, 0, .34, DREVO2, v=8); cyl(.25, .04, 0, 0, .02, DREVO2, v=10)
    for i, (x, y) in enumerate([(-.1, .05), (.05, -.1)]): box(.06, .06, .06, x, y, .76, KOST, (0, 0, i))
    for i in range(5): box(.07, .1, .004, .15 + i * .015, .1 - i * .02, .73 + i * .004, PAPIR if i % 2 else CERVENA, (0, 0, i * .3))
    coin_pile(-.2, -.15, .73, .08, 8, .03); lahve_mini = cyl(.035, .18, .22, -.18, .82, SKLO, v=8)
def susene_ryby():
    for x in (-.5, .5): box(.06, .06, 1.6, x, 0, .8, DREVO)
    box(1.1, .05, .05, 0, 0, 1.5, DREVO2)
    for i in range(5):
        x = -.36 + i * .18; cyl(.006, .15, x, 0, 1.42, LATKA, v=4)
        sph(.06, x, 0, 1.2, RYBA, (.6, .35, 2.2)); cyl(.06, .08, x, 0, 1.03, RYBA, (PI, 0, 0), 4, .0)
def obri_pavouk():
    sph(.32, 0, .15, .35, PAVOUK, (1, 1.3, .8), 2); sph(.2, 0, -.3, .3, PAVOUK, (1, 1, .8), 2)
    for x in (-.07, .07):
        for z in (.36, .42): sph(.03, x, -.48, z, OKO)
    for s in (-1, 1):
        for i in range(4):
            a = -.6 + i * .4
            cyl(.03, .55, s * .35, -.15 + i * .12, .45, PAVOUK, (0, s * 1.0, a * s), 6)
            cyl(.025, .6, s * .62, -.2 + i * .16, .22, PAVOUK, (0, -s * .5, a * s), 6)
def vitrina_mec():
    box(.9, .4, .8, 0, 0, .4, DREVO2); box(.9, .4, .5, 0, 0, 1.05, SKLO2); box(.94, .44, .05, 0, 0, 1.32, DREVO2)
    for x in (-.43, .43):
        for y in (-.18, .18): box(.04, .04, .5, x, y, 1.05, DREVO2)
    box(.7, .25, .02, 0, 0, .81, CERVENA); box(.62, .04, .015, .05, 0, .84, ZELEZO); box(.04, .18, .03, -.26, 0, .84, ZLATO); cyl(.018, .14, -.34, 0, .84, DREVO2, (0, PI / 2, 0), 6)
    sph(.04, -.42, 0, .84, RUBIN)
def kostlivec_lezici():
    sph(.11, -.7, 0, .1, KOST, (1, 1.15, .95), 2); box(.08, .06, .05, -.6, -.0, .04, KOST)
    box(.5, .05, .04, -.3, 0, .05, KOST)  # páteř
    for i in range(5): tor(.1, .012, -.45 + i * .07, 0, .08, KOST, (0, PI / 2, 0), 8)
    box(.12, .22, .06, -.02, 0, .05, KOST)  # pánev
    for s in (-1, 1):
        box(.5, .035, .035, .3, s * .08, .03, KOST, (0, 0, s * .08)); box(.42, .03, .03, -.35, s * .25, .03, KOST, (0, 0, s * .6))
        box(.12, .06, .03, .58, s * .1, .03, KOST)
    box(.02, .55, .01, -.1, .45, .02, ZELEZO, (0, 0, .6))
def kostlivec_v_retezech():
    box(1.0, .2, 2.0, 0, .15, 1.0, KAMEN)
    for x in (-.32, .32): tor(.05, .015, x, .03, 1.75, ZELEZO, (PI / 2, 0, 0), 8); cyl(.01, .35, x, 0, 1.55, ZELEZO, v=4)
    sph(.11, 0, -.02, 1.55, KOST, (1, 1, 1.1), 2); box(.06, .04, .5, 0, -.02, 1.2, KOST)
    for i in range(4): tor(.11 - i * .01, .012, 0, -.02, 1.35 - i * .06, KOST, (0, 0, 0), 8)
    for s in (-1, 1): box(.035, .035, .45, s * .25, -.02, 1.5, KOST, (0, s * .5, 0)); box(.035, .035, .6, s * .09, -.02, .7, KOST, (0, s * .08, 0))
def sud_vody_kbelik():
    barrel(0, 0, .45, .9, .33); cyl(.3, .02, 0, 0, .91, mat('V_voda', (.1, .3, .45), 0, .05))
    cyl(.15, .22, .5, -.2, .11, DREVO, v=10, r2=.12); tor(.13, .008, .5, -.2, .3, ZELEZO, (PI / 2, 0, 0), 10)
    cyl(.035, .5, -.1, .1, .95, DREVO2, (.5, 0, .3), 6); cyl(.07, .05, .02, .22, 1.15, DREVO2, (.5, 0, .3), 8)

VECI = [
  ('truhla_otevrena', 'Otevřená truhla s pokladem', truhla_otevrena), ('hromada_zlata', 'Hromada zlata', hromada_zlata),
  ('sud_rumu', 'Sud rumu na stojanu', sud_rumu), ('sud_prachu', 'Sud střelného prachu', sud_prachu),
  ('delove_koule', 'Dělové koule', delove_koule), ('lahve_rumu', 'Láhve rumu', lahve_rumu), ('bedna_lahvi', 'Bedna s láhvemi', bedna_lahvi),
  ('dalekohled', 'Dalekohled na stojanu', dalekohled), ('globus', 'Globus', globus), ('presypaci_hodiny', 'Přesýpací hodiny', presypaci_hodiny),
  ('lodni_zvon', 'Lodní zvon', lodni_zvon), ('kreslo_kapitana', 'Křeslo kapitána', kreslo_kapitana), ('stul_s_mapou', 'Stůl s mapou', stul_s_mapou),
  ('pult_s_knihou', 'Pult s knihou', pult_s_knihou), ('stojan_mecu', 'Stojan s meči', stojan_mecu), ('erb_stit', 'Štít se zkříženými meči', erb_stit),
  ('hrob_kriz', 'Hrob s křížem', hrob_kriz), ('lebka_svicka', 'Lebka se svíčkou', lebka_svicka), ('papousek_bidlo', 'Papoušek na bidle', papousek_bidlo),
  ('lodni_lucerna', 'Lodní lucerna', lodni_lucerna), ('kladka_lano', 'Kladka s lanem', kladka_lano), ('lodni_okno', 'Lodní okno', lodni_okno),
  ('zlomeny_stozar', 'Zlomený stožár', zlomeny_stozar), ('stojan_harpun', 'Stojan s harpunami', stojan_harpun), ('kostky_stul', 'Stolek s kostkami a kartami', kostky_stul),
  ('susene_ryby', 'Sušené ryby', susene_ryby), ('obri_pavouk', 'Obří pavouk', obri_pavouk), ('vitrina_mec', 'Vitrína s mečem', vitrina_mec),
  ('kostlivec_lezici', 'Ležící kostlivec', kostlivec_lezici), ('kostlivec_v_retezech', 'Kostlivec v řetězech', kostlivec_v_retezech),
  ('sud_vody_kbelik', 'Sud vody s kbelíkem', sud_vody_kbelik),
]

def build_all(only=None):
    info = {}
    for vid, nazev, fn in VECI:
        if only and vid not in only: continue
        bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
        P.clear(); random.seed(hash(vid) & 0xffff); fn()
        objs = [o for o in P if o.scale.length > .01] + [o for o in P if o.scale.length <= .01]
        bpy.ops.object.select_all(action='DESELECT')
        for o in P: o.select_set(True)
        bpy.context.view_layer.objects.active = P[0]
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        bpy.ops.object.join(); o = bpy.context.active_object; o.name = vid
        for p in o.data.polygons: p.use_smooth = False
        # počátek doprostřed dole
        import mathutils
        bb = [o.matrix_world @ mathutils.Vector(c) for c in o.bound_box]
        mn = mathutils.Vector((min(v.x for v in bb), min(v.y for v in bb), min(v.z for v in bb))); mx = mathutils.Vector((max(v.x for v in bb), max(v.y for v in bb), max(v.z for v in bb)))
        bpy.context.scene.cursor.location = ((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z)
        bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); o.location = (0, 0, 0)
        info[vid] = (nazev, round(mx.x - mn.x, 2), round(mx.y - mn.y, 2), round(mx.z - mn.z, 2), len(o.data.polygons))
        bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, vid + '.glb'), export_format='GLB', use_selection=True, export_apply=True)
    return info

if __name__ == '__main__':
    info = build_all()
    for k, v in info.items(): print('VEC', k, v)
