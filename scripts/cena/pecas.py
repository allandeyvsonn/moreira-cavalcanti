"""Peças das vitrines, modeladas no Blender e gravadas em GLB.

    python3 scripts/cena/pecas.py pasta-de-saida [previa.png]

O nome de cada material é a chave que o navegador usa em src/cena/pecas.ts.
"""
import math
import os
import random
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector

MATS = {
    "plastico": ((0.90, 0.50, 0.03), 0.32, 0),
    "tira": ((0.05, 0.05, 0.05), 0.6, 0),
    "capa": ((0.025, 0.06, 0.16), 0.5, 0),
    "paginas": ((0.86, 0.80, 0.68), 0.8, 0),
    "madeira": ((0.17, 0.07, 0.035), 0.35, 0),
    "latao": ((0.83, 0.58, 0.25), 0.25, 1),
    "bronze": ((0.42, 0.27, 0.15), 0.36, 1),
    "pergaminho": ((0.86, 0.76, 0.58), 0.75, 0),
    "lacre": ((0.42, 0.02, 0.025), 0.3, 0),
    "fita": ((0.36, 0.02, 0.03), 0.55, 0),
    "sacola": ((0.03, 0.13, 0.10), 0.42, 0),
    "dentro": ((0.80, 0.74, 0.64), 0.8, 0),
    "corda": ((0.74, 0.62, 0.42), 0.85, 0),
    "nota": ((0.92, 0.90, 0.86), 0.7, 0),
    "vidro": ((1, 1, 1), 0.02, 0),
    "some": ((0, 0, 0), 1, 0),
}


def mat(nome):
    m = bpy.data.materials.get(nome)
    if not m:
        cor, rug, met = MATS[nome]
        m = bpy.data.materials.new(nome)
        m.use_nodes = True
        b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        b.inputs["Base Color"].default_value = (*cor, 1)
        b.inputs["Roughness"].default_value = rug
        b.inputs["Metallic"].default_value = met
        if nome == "vidro":
            b.inputs["Transmission Weight"].default_value = 1
        if nome == "some":
            b.inputs["Alpha"].default_value = 0
        m.use_backface_culling = False
    return m


def obj(nome, v, f, material, uv=None, liso=True, grossura=0, bisel=0, sub=0, vinco=40):
    me = bpy.data.meshes.new(nome)
    me.from_pydata([tuple(p) for p in v], [], f)
    if uv is not None:
        camada = me.uv_layers.new(name="UVMap")
        for l in me.loops:
            camada.data[l.index].uv = uv[l.vertex_index]
    b = bmesh.new()
    b.from_mesh(me)
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(me)
    b.free()
    me.materials.append(mat(material))
    o = bpy.data.objects.new(nome, me)
    bpy.context.collection.objects.link(o)
    if grossura:
        s = o.modifiers.new("s", "SOLIDIFY")
        s.thickness, s.offset = grossura, 0
    if bisel:
        s = o.modifiers.new("b", "BEVEL")
        s.width, s.segments, s.limit_method, s.angle_limit = bisel, 3, "ANGLE", math.radians(35)
    if sub:
        s = o.modifiers.new("u", "SUBSURF")
        s.levels = s.render_levels = sub
    if liso:
        for p in me.polygons:
            p.use_smooth = True
        s = o.modifiers.new("e", "EDGE_SPLIT")
        s.split_angle = math.radians(vinco)
    return o


def grade(fn, nu, nv, fecha_u=False):
    v, uv, f = [], [], []
    for j in range(nv + 1):
        for i in range(nu + (0 if fecha_u else 1)):
            u, w = i / nu, j / nv
            v.append(fn(u, w))
            uv.append((u, w))
    lin = nu + (0 if fecha_u else 1)
    for j in range(nv):
        for i in range(nu):
            a, b = j * lin + i, j * lin + (i + 1) % lin
            f.append((a, b, b + lin, a + lin))
    return v, uv, f


def torno(nome, perfil, material, n=48, em=(0, 0, 0), **k):
    """Sólido de revolução; perfil em (raio, z)."""
    v, uv, f = grade(lambda u, w: (0, 0, 0), n, len(perfil) - 1, True)
    v = [
        (em[0] + r * math.cos(2 * math.pi * i / n), em[1] + r * math.sin(2 * math.pi * i / n), em[2] + z)
        for r, z in perfil
        for i in range(n)
    ]
    return obj(nome, v, f, material, **k)


def tubo(nome, pontos, raio, material, n=10, fecha=False):
    c = bpy.data.curves.new(nome, "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u = "3D", raio, max(1, n // 4), 5
    s = c.splines.new("NURBS" if len(pontos) > 3 else "POLY")
    s.points.add(len(pontos) - 1)
    for p, q in zip(s.points, pontos):
        p.co = (*q, 1)
    s.use_cyclic_u, s.use_endpoint_u, s.order_u = fecha, not fecha, 4
    c.use_fill_caps = True
    c.materials.append(mat(material))
    o = bpy.data.objects.new(nome, c)
    bpy.context.collection.objects.link(o)
    return o


def bloco(nome, a, b, material, bisel=0.006, matriz=None):
    (x0, y0, z0), (x1, y1, z1) = a, b
    v = [Vector((x, y, z)) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    if matriz:
        v = [matriz @ p for p in v]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return obj(nome, v, f, material, bisel=bisel)


# ---------------------------------------------------------------- trabalho


def capacete(c):
    ax, ay, alt = 0.30, 0.245, 0.27

    def casco(u, w):
        a = 2 * math.pi * u
        t = w * math.pi / 2
        r = math.sin(t) ** 0.86
        x, y = ax * r * math.cos(a), ay * r * math.sin(a)
        z = alt * math.cos(t) ** 0.82
        # Três nervuras da testa à nuca.
        some = max(0, 1 - (abs(x) / (ax * 0.93)) ** 5)
        for d, l, h in ((0, 0.022, 0.020), (0.075, 0.014, 0.011), (-0.075, 0.014, 0.011)):
            z += h * some * math.exp(-(((y - d) / l) ** 4)) * math.cos(t) ** 0.3
        return (x, y, z + 0.045)

    v, uv, f = grade(casco, 128, 44, True)
    obj("casco", [Vector(p) + c for p in v], f, "plastico", grossura=0.010, vinco=60)

    def aba(u, w):
        a = 2 * math.pi * u
        frente = max(0, math.cos(a)) ** 1.6
        sai = 0.022 + 0.105 * frente
        r = 1 + 0
        n = Vector((math.cos(a) / ax, math.sin(a) / ay, 0)).normalized()
        p = Vector((ax * r * math.cos(a), ay * r * math.sin(a), 0.047)) + n * sai * w
        p.z += -0.030 * frente * w**1.5 - 0.006 * w
        return p

    v, uv, f = grade(aba, 128, 10, True)
    obj("aba", [p + c for p in v], f, "plastico", grossura=0.011, vinco=60)
    for z, k in ((0.06, 0.93), (0.085, 0.92)):
        pts = [Vector((ax * k * math.cos(t), ay * k * math.sin(t), z)) + c for t in np.linspace(0, 2 * math.pi, 40)[:-1]]
        tubo("tira", pts, 0.008, "tira", fecha=True)
    for a in (0.5, 2.09, 3.67, 5.2):
        q = Vector((ax * 0.93 * math.cos(a), ay * 0.93 * math.sin(a), 0.08))
        tubo("tira", [q + c, Vector((q.x * 0.6, q.y * 0.6, 0.2)) + c, Vector((0, 0, 0.235)) + c], 0.007, "tira")


def carteira():
    """Caderneta em pé, aberta em V, com a capa para a frente."""
    alt, larg = 0.98, 0.70
    for lado in (-1, 1):
        g = Matrix.Translation((0, 0.12, 0)) @ Matrix.Rotation(lado * math.radians(24), 4, "Z")
        a, b = sorted((0.004 * lado, larg * lado))
        v = [Vector((x, y, z)) for x in (a, b) for y in (0, 0.016) for z in (0, alt)]
        f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        uv = [((p.x - a) / (b - a), p.z / alt) for p in v]
        o = obj("capa-frente" if lado == 1 else "capa-verso", [g @ p for p in v], f, "capa", uv=uv, bisel=0.004)
        # Miolo: folhas em leque na parte de trás.
        for k in range(5):
            h = Matrix.Translation((0, 0.12, 0)) @ Matrix.Rotation(lado * math.radians(24 + 3 + k * 5.5), 4, "Z")

            def folha(u, w, h=h, k=k):
                x = lado * u * (larg - 0.03)
                return h @ Vector((x, 0.012 + 0.03 * math.sin(math.pi * u) * (1 + k * 0.2), 0.012 + w * (alt - 0.024)))

            v, uv, f = grade(folha, 10, 2)
            obj("folhas", v, f, "paginas", grossura=0.0035)
    tubo("lombada", [Vector((0, 0.122, z)) for z in (0.002, alt - 0.002)], 0.011, "capa")


def trabalho():
    carteira()
    capacete(Vector((0.0, 0.0, 0.0)))
    # O capacete fica à frente, apoiado no chão da vitrine e virado de lado.
    m = Matrix.Translation((-0.13, -0.27, 0.012)) @ Matrix.Rotation(math.radians(-128), 4, "Z") @ Matrix.Rotation(math.radians(2), 4, "Y")
    for o in bpy.data.objects:
        if o.name.split(".")[0] in ("casco", "aba", "tira"):
            o.matrix_world = m @ o.matrix_world


# ---------------------------------------------------------------- previdência


def previdencia():
    alt = 1.18
    for z, s in ((0, 1), (alt, -1)):
        p = [(0, 0), (0.33, 0), (0.345, 0.012), (0.345, 0.03), (0.325, 0.042), (0.31, 0.05), (0.31, 0.062), (0.29, 0.075), (0.0, 0.075)]
        torno("base", [(r, z + s * h) for r, h in p], "madeira", 72)
        torno("aro", [(r, z + s * h) for r, h in [(0.0, 0.075), (0.175, 0.075), (0.18, 0.082), (0.18, 0.1), (0.165, 0.108), (0.12, 0.108)]], "latao", 60)
    for k in range(3):
        a = math.radians(90 + 120 * k)
        x, y = 0.262 * math.cos(a), 0.262 * math.sin(a)
        meia = [(0.0, 0.075), (0.03, 0.075), (0.032, 0.09), (0.02, 0.105), (0.026, 0.12), (0.013, 0.14), (0.016, 0.2), (0.021, 0.32), (0.014, 0.47), (0.024, 0.5), (0.03, 0.53), (0.033, 0.56), (0.033, alt / 2)]
        perfil = meia + [(r, alt - z) for r, z in meia[-2::-1]]
        torno("coluna", perfil, "madeira", 24, (x, y, 0), vinco=50)
        for z in (0.53, alt - 0.53):
            torno("anel", [(0.031, z - 0.006), (0.038, z - 0.003), (0.038, z + 0.003), (0.031, z + 0.006)], "latao", 24, (x, y, 0))


# ---------------------------------------------------------------- civil


def civil():
    larg = 0.74
    # Corte lateral da folha: rolo em cima, corpo levemente curvo, rolo embaixo.
    pts = []
    for t in np.linspace(3.4 * math.pi, 0, 46):
        r = 0.030 + 0.0042 * t
        pts.append((0.085 + 0.0 - r * math.cos(t) * -1, 1.02 + r * math.sin(t)))
    r0 = 0.030
    topo = pts[-1]
    base = (0.0, 0.10)
    for t in np.linspace(0, 1, 40)[1:]:
        y = topo[0] + (base[0] - topo[0]) * t - 0.055 * math.sin(math.pi * t)
        pts.append((y, topo[1] + (base[1] - topo[1]) * t))
    ult = pts[-1]
    for t in np.linspace(0, 2.6 * math.pi, 40)[1:]:
        r = 0.066 - 0.0036 * t
        pts.append((ult[0] - 0.066 + r * math.cos(t), ult[1] - r * math.sin(t)))
    comp = np.cumsum([0] + [math.dist(a, b) for a, b in zip(pts, pts[1:])])
    ini, fim = comp[45], comp[45 + 39]
    v, uv, f = [], [], []
    nx = 14
    for (y, z), c in zip(pts, comp):
        for i in range(nx + 1):
            u = i / nx
            v.append(((u - 0.5) * larg, y + 0.012 * math.sin(u * 5 + z * 4), z))
            uv.append((u, 1 - (c - ini) / (fim - ini)))
    for j in range(len(pts) - 1):
        for i in range(nx):
            a = j * (nx + 1) + i
            f.append((a, a + 1, a + nx + 2, a + nx + 1))
    obj("contrato", v, f, "pergaminho", uv=uv, grossura=0.004, vinco=70)
    # Suporte de latão que segura a folha por trás.
    for x in (-0.2, 0.2):
        tubo("suporte", [(x, 0.03, 0.09), (x, 0.09, 0.5), (x, 0.13, 0.86)], 0.009, "latao")
        tubo("suporte", [(x, 0.115, 0.72), (x, 0.36, 0.01)], 0.009, "latao")
    tubo("suporte", [(-0.2, 0.36, 0.01), (0.2, 0.36, 0.01)], 0.009, "latao")
    # Fita e lacre.
    y0 = -0.052
    for x0, x1, zf in ((0.17, 0.10, 0.115), (0.19, 0.27, 0.10)):

        def tira(u, w, x0=x0, x1=x1, zf=zf):
            z = 0.36 + (zf - 0.36) * w
            x = x0 + (x1 - x0) * w + (u - 0.5) * 0.05
            corte = -0.03 * abs(u - 0.5) * 2 * (w > 0.99)
            return (x, y0 - 0.014 - 0.075 * w**2 - 0.006 * math.sin(w * 9), z + corte)

        v, uv, f = grade(tira, 4, 18)
        obj("fita", v, f, "fita", grossura=0.003)
    random.seed(4)
    fase = [random.random() * 6.28 for _ in range(6)]

    def lacre(u, w):
        a = 2 * math.pi * u
        borda = 1 + 0.05 * math.sin(3 * a + fase[0]) + 0.04 * math.sin(5 * a + fase[1]) + 0.025 * math.sin(9 * a + fase[2])
        r = 0.088 * w * (1 + (borda - 1) * w**3)
        h = 0.020
        if w < 0.66:
            h = 0.012
            # Balança em relevo no meio do lacre.
            x, z = r * math.cos(a) / 0.058, r * math.sin(a) / 0.058
            risco = min(
                abs(x) + max(0, abs(z) - 0.62) * 9,
                abs(z - 0.42) + max(0, abs(x) - 0.62) * 9,
                abs(z + 0.62) + max(0, abs(x) - 0.3) * 9,
                abs(math.hypot(x - 0.56, z + 0.02) - 0.24) + max(0, z + 0.0) * 9,
                abs(math.hypot(x + 0.56, z + 0.02) - 0.24) + max(0, z + 0.0) * 9,
            )
            h += 0.0065 * max(0, 1 - (risco / 0.10) ** 2)
        elif w > 0.8:
            h = 0.020 * math.sqrt(max(0, 1 - ((w - 0.8) / 0.2) ** 2))
        else:
            h = 0.012 + 0.008 * min(1, (w - 0.66) / 0.05)
        return (0.18 + r * math.cos(a), y0 - 0.012 - h, 0.36 + r * math.sin(a))

    v, uv, f = grade(lacre, 120, 60, True)
    obj("lacre", v, f, "lacre", vinco=80)
    # Chave encostada na folha.
    antes = set(bpy.data.objects)
    aro = [(0.075 * math.cos(t), 0, 0.075 * math.sin(t) * 0.9) for t in np.linspace(0, 2 * math.pi, 28)[:-1]]
    tubo("chave", [(x, y, z + 0.075 + 0.52) for x, y, z in aro], 0.0145, "latao", 12, True)
    for l in (-1, 1):
        volta = [(l * 0.03 + 0.032 * math.cos(t), 0, 0.6 + 0.028 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 14)[:-1]]
        tubo("chave", volta, 0.008, "latao", 8, True)
    torno("chave", [(0, 0.0), (0.013, 0.0), (0.016, 0.004), (0.016, 0.03), (0.0145, 0.034), (0.0145, 0.42), (0.024, 0.428), (0.024, 0.44), (0.017, 0.446), (0.017, 0.46), (0.028, 0.47), (0.028, 0.482), (0.018, 0.49), (0.016, 0.52), (0, 0.53)], "latao", 28)
    for z0, z1, x1 in ((0.03, 0.055, 0.10), (0.055, 0.085, 0.07), (0.085, 0.115, 0.105), (0.115, 0.13, 0.055)):
        bloco("chave", (0.008, -0.007, z0), (x1, 0.007, z1), "latao", 0.003)
    m = Matrix.Translation((-0.22, -0.30, 0.018)) @ Matrix.Rotation(math.radians(-21), 4, "X") @ Matrix.Rotation(math.radians(-14), 4, "Y") @ Matrix.Rotation(math.radians(24), 4, "Z")
    for o in set(bpy.data.objects) - antes:
        o.matrix_world = m @ o.matrix_world


# ---------------------------------------------------------------- consumidor


def consumidor():
    w, d, h = 0.33, 0.17, 0.80
    r = random.Random(3)

    def lado(ang_u, z):
        """Retângulo com dobra lateral para dentro (fole)."""
        t = ang_u * 4 % 4
        k, u = int(t), t - int(t)
        sobe = z / h
        abre = 1 + 0.05 * sobe
        dobra = 0.055 * (sobe**1.3)
        if k == 0:
            return Vector((-w + 2 * w * u, -d * abre - 0.012 * math.sin(math.pi * u) * sobe, z))
        if k == 1:
            return Vector((w - dobra * (1 - abs(2 * u - 1)), (-d + 2 * d * u) * abre, z))
        if k == 2:
            return Vector((w - 2 * w * u, d * abre + 0.012 * math.sin(math.pi * u) * sobe, z))
        return Vector((-w + dobra * (1 - abs(2 * u - 1)), (d - 2 * d * u) * abre, z))

    nu, nv = 48, 14
    for nome, encolhe, material in (("sacola", 0, "sacola"), ("forro", 0.004, "dentro")):
        v, uv, f = grade(lambda u, t: (0, 0, 0), nu, nv, True)
        v = []
        for j in range(nv + 1):
            for i in range(nu):
                p = lado(i / nu, h * j / nv)
                p.x *= 1 - encolhe * 3
                p.y *= 1 - encolhe * 6
                v.append(p)
        uv = [((i / nu * 4) if i <= nu / 4 else -1, j / nv) for j in range(nv + 1) for i in range(nu)]
        if material == "sacola":
            f = f + [tuple(range(nu))[::-1]]
        obj(nome, v, f, material, uv=uv, vinco=35)
    for y in (-d * 1.05 - 0.006, d * 1.05 + 0.006):
        s = -1 if y < 0 else 1
        pts = [(-0.13, y, h - 0.06), (-0.13, y, h + 0.02), (-0.12, y + s * 0.02, h + 0.15), (-0.05, y + s * 0.035, h + 0.235), (0.05, y + s * 0.035, h + 0.235), (0.12, y + s * 0.02, h + 0.15), (0.13, y, h + 0.02), (0.13, y, h - 0.06)]
        tubo("alca", pts, 0.0095, "corda", 10)
        for x in (-0.13, 0.13):
            torno("ilhos", [(0.011, 0), (0.021, 0), (0.021, 0.005), (0.011, 0.007)], "latao", 24)
            bpy.data.objects[-1 if False else [o.name for o in bpy.data.objects if o.name.startswith("ilhos")][-1]].matrix_world = (
                Matrix.Translation((x, y + s * 0.004, h - 0.045)) @ Matrix.Rotation(math.radians(90 * -s), 4, "X")
            )
    # Nota fiscal: sai da sacola, cai pela frente e enrola no chão.
    c = [Vector((0, 0.02, 0.55)), Vector((0, -0.02, 0.86)), Vector((0, -0.10, 0.95)), Vector((0, -0.215, 0.90)), Vector((0, -0.235, 0.7)), Vector((0, -0.225, 0.45)), Vector((0, -0.25, 0.22)), Vector((0, -0.30, 0.06)), Vector((0, -0.40, 0.012)), Vector((0, -0.50, 0.03)), Vector((0, -0.53, 0.085)), Vector((0, -0.485, 0.115)), Vector((0, -0.455, 0.075)), Vector((0, -0.485, 0.05))]
    pts = []
    for i in range(len(c) - 1):
        p0, p1, p2, p3 = c[max(i - 1, 0)], c[i], c[i + 1], c[min(i + 2, len(c) - 1)]
        for t in np.linspace(0, 1, 9)[:-1]:
            pts.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t**3))
    comp = np.cumsum([0] + [(b - a).length for a, b in zip(pts, pts[1:])])
    v, uv, f = [], [], []
    for p, l in zip(pts, comp):
        gira = 0.05 * (l / comp[-1]) ** 2
        for i in range(7):
            u = i / 6
            v.append((0.09 + (u - 0.5) * 0.21 + gira * 1.2, p.y + 0.006 * math.sin(u * math.pi), p.z))
            uv.append((u, 1 - l / comp[-1]))
    for j in range(len(pts) - 1):
        for i in range(6):
            a = j * 7 + i
            f.append((a, a + 1, a + 8, a + 7))
    obj("nota", v, f, "nota", uv=uv, grossura=0.0018, vinco=80)


# ---------------------------------------------------------------- balança


def balanca():
    torno("base", [(0, 0), (0.34, 0), (0.35, 0.012), (0.35, 0.035), (0.32, 0.05), (0.29, 0.055), (0.27, 0.085), (0.2, 0.11), (0.12, 0.13), (0.075, 0.17), (0.05, 0.22), (0.062, 0.25), (0.075, 0.27), (0.062, 0.29), (0.04, 0.31), (0.034, 0.36), (0.045, 0.62), (0.036, 0.86), (0.032, 1.2), (0.05, 1.215), (0.058, 1.235), (0.05, 1.255), (0.034, 1.27), (0.03, 1.33), (0.044, 1.345), (0.03, 1.37), (0.022, 1.42), (0.05, 1.46), (0.055, 1.5), (0.035, 1.55), (0.0, 1.62)], "bronze", 72, vinco=50)
    braco = 0.62
    z = 1.31
    pts = [(-braco, 0, z + 0.035), (-braco * 0.8, 0, z - 0.005), (-braco * 0.45, 0, z - 0.025), (-0.12, 0, z + 0.02), (0, 0, z + 0.035), (0.12, 0, z + 0.02), (braco * 0.45, 0, z - 0.025), (braco * 0.8, 0, z - 0.005), (braco, 0, z + 0.035)]
    tubo("travessao", pts, 0.021, "bronze", 14)
    for l in (-1, 1):
        volta = [(l * (braco + 0.025) + 0.04 * math.cos(t), 0, z + 0.035 + 0.04 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 18)[:-1]]
        tubo("travessao", volta, 0.011, "bronze", 10, True)
        torno("travessao", [(0, -0.026), (0.03, -0.026), (0.034, 0), (0.03, 0.026), (0, 0.026)], "bronze", 24, (l * 0.0, 0, z + 0.03))
        nome = "prato-e" if l < 0 else "prato-d"
        # Modelado na origem: o navegador pendura na ponta do travessão.
        comp, raio = 0.62, 0.235
        torno(nome, [(0, -comp - 0.075), (0.09, -comp - 0.068), (0.17, -comp - 0.042), (0.225, -comp - 0.006), (raio, -comp), (raio + 0.006, -comp + 0.004), (raio - 0.004, -comp + 0.008), (0.215, -comp - 0.002), (0.165, -comp - 0.034), (0.085, -comp - 0.058), (0, -comp - 0.064)], "bronze", 60)
        for k in range(3):
            a = math.radians(90 + 120 * k)
            p = Vector((raio * math.cos(a), raio * math.sin(a), -comp + 0.004))
            q = Vector((0, 0, -0.03))
            n = 26
            for i in range(n):
                m = q.lerp(p, (i + 0.5) / n)
                di = (p - q).normalized()
                lat = di.cross(Vector((0, 0, 1))).normalized()
                if i % 2:
                    lat = di.cross(lat).normalized()
                elo = [m + di * 0.0165 * math.cos(t) + lat * 0.007 * math.sin(t) for t in np.linspace(0, 2 * math.pi, 9)[:-1]]
                tubo(nome, elo, 0.0026, "bronze", 4, True)
        volta = [(0.022 * math.cos(t), 0, -0.02 + 0.022 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 12)[:-1]]
        tubo(nome, volta, 0.006, "bronze", 8, True)


PECAS = {"trabalho": trabalho, "previdencia": previdencia, "civil": civil, "consumidor": consumidor, "balanca": balanca}


def fechar(partes=False):
    """Converte tudo em malha e junta (por nome, se a peça tiver partes móveis)."""
    bpy.ops.object.select_all(action="SELECT")
    bpy.context.view_layer.objects.active = bpy.data.objects[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    grupos = {}
    for o in list(bpy.data.objects):
        for l in list(o.data.uv_layers):
            l.name = "UVMap"
        if not o.data.uv_layers:
            o.data.uv_layers.new(name="UVMap")
        n = o.name.split(".")[0]
        grupos.setdefault(n if partes and n != "base" else "corpo", []).append(o)
    for nome, os_ in grupos.items():
        bpy.ops.object.select_all(action="DESELECT")
        for o in os_:
            o.select_set(True)
        bpy.context.view_layer.objects.active = os_[0]
        if len(os_) > 1:
            bpy.ops.object.join()
        os_[0].name = nome


def previa(caminho):
    s = bpy.context.scene
    s.render.engine, s.cycles.samples, s.cycles.use_denoising = "CYCLES", 40, True
    w = bpy.data.worlds.new("w")
    s.world = w
    w.use_nodes = True
    f = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    f.inputs[0].default_value, f.inputs[1].default_value = (0.9, 0.85, 0.78, 1), 0.7
    l = bpy.data.lights.new("s", "SUN")
    l.energy, l.angle = 4, 0.1
    o = bpy.data.objects.new("s", l)
    o.rotation_euler = (0.7, -0.5, 0.3)
    bpy.context.collection.objects.link(o)
    me = bpy.data.meshes.new("ch")
    me.from_pydata([(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], [], [(0, 1, 2, 3)])
    ch = bpy.data.objects.new("ch", me)
    ch.data.materials.append(mat("dentro"))
    bpy.context.collection.objects.link(ch)
    cam = bpy.data.cameras.new("c")
    cam.lens = 60
    o = bpy.data.objects.new("c", cam)
    o.location = (-0.75, -3.4, 1.15)
    o.rotation_euler = (Vector((0, 0, 0.56 if len(bpy.data.objects) else 0)) - o.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)
    s.camera = o
    s.view_settings.view_transform = "AgX"
    s.render.resolution_x, s.render.resolution_y, s.render.filepath = 560, 560, caminho
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    pasta = sys.argv[1]
    os.makedirs(pasta, exist_ok=True)
    for nome in sys.argv[3].split(",") if len(sys.argv) > 3 else PECAS:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        PECAS[nome]()
        fechar(nome == "balanca")
        bpy.ops.object.select_all(action="SELECT")
        bpy.ops.export_scene.gltf(filepath=f"{pasta}/{nome}.glb", use_selection=True, export_yup=True, export_apply=True)
        print(nome, sum(len(o.data.loop_triangles) or len(o.data.polygons) for o in bpy.data.objects), "faces")
        if len(sys.argv) > 2 and sys.argv[2]:
            previa(f"{sys.argv[2]}-{nome}.png")
