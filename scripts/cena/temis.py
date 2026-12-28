"""Têmis da abertura: busto romano escaneado, com a venda da Justiça por cima.

    python3 scripts/cena/temis.py aphrodite.stl pasta-de-saida [previa.png]

Escultura: Afrodite, cópia romana do séc. II, The Usher Gallery, Lincoln.
Escaneamento: Three D Scans, https://threedscans.com/lincoln/aphrodite/
Grava temis.glb (materiais marmore e venda), temis-cor.webp e temis-normal.webp.
"""
import math
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from PIL import Image
from scipy.spatial import ConvexHull

ALTURA, SOCO = 1.3, 0.21
LADO = 1536
CENTRO = (0.03, -0.02)


def material(nome, cor):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = 0.5
    return m


def criar(nome, v, f, mat):
    me = bpy.data.meshes.new(nome)
    me.from_pydata([tuple(p) for p in v], [], f)
    b = bmesh.new()
    b.from_mesh(me)
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(me)
    b.free()
    o = bpy.data.objects.new(nome, me)
    o.data.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    bpy.context.collection.objects.link(o)
    return o


def ativar(*objs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[-1]


def aplicar(o, tipo, **k):
    m = o.modifiers.new("m", tipo)
    for a, b in k.items():
        setattr(m, a, b)
    ativar(o)
    bpy.ops.object.modifier_apply(modifier=m.name)


def busto(stl, marmore):
    """Em pé, de frente para -Y, com 1 de altura e sem a chapa de apoio."""
    bpy.ops.wm.stl_import(filepath=stl)
    o = bpy.context.view_layer.objects.active
    o.name = "alta"
    m = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))
    o.data.transform(m)
    p = np.array([v.co for v in o.data.vertices])
    lo, hi = p.min(0), p.max(0)
    h = hi[2] - lo[2]
    o.data.transform(Matrix.Scale(1 / h, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2])))
    b = bmesh.new()
    b.from_mesh(o.data)
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-6)
    r = bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, 0.04), plane_no=(0, 0, 1), clear_inner=True)
    bmesh.ops.holes_fill(b, edges=[e for e in b.edges if e.is_boundary], sides=0)
    bmesh.ops.transform(b, matrix=Matrix.Translation((0, 0, -0.04)), verts=b.verts)
    b.to_mesh(o.data)
    b.free()
    o.data.materials.clear()
    o.data.materials.append(marmore)
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def venda(alta, pano):
    """Faixa esticada em volta dos olhos, com pregas, nó e pontas atrás."""
    dg = bpy.context.evaluated_depsgraph_get()
    arv = BVHTree.FromObject(alta, dg)
    nt, nv = 220, 26
    ts = np.linspace(-math.pi, math.pi, nt, endpoint=False)
    cx, cy = CENTRO
    olhos = 0.688  # altura dos olhos, já sem a chapa
    # t = 0 é a frente do rosto (-Y); atrás a faixa sobe um pouco e afina.
    atras = 0.5 - 0.5 * np.cos(ts)
    meio = olhos + 0.018 * atras
    meia = 0.054 * (1 - 0.42 * atras**2)
    linhas = []
    for v in np.linspace(-1, 1, nv):
        z = meio + v * meia
        pts = []
        for t, zz in zip(ts, z):
            d = Vector((math.sin(t), -math.cos(t), 0))
            o = Vector((cx, cy, zz)) + d * 0.6
            hit = arv.ray_cast(o, -d, 0.6)[0]
            r = 0.15 if hit is None else (hit.xy - Vector((cx, cy))).length
            pts.append((r * math.sin(t), -r * math.cos(t)))
        pts = np.array(pts)
        h = pts[ConvexHull(pts).vertices]
        # Raio do contorno convexo em cada ângulo: tecido esticado não entra em vão.
        raio = np.zeros(nt)
        for a, b in zip(h, np.roll(h, -1, 0)):
            n = np.array([b[1] - a[1], a[0] - b[0]])
            n /= np.linalg.norm(n)
            c = n @ a
            den = n[0] * np.sin(ts) - n[1] * np.cos(ts)
            with np.errstate(divide="ignore"):
                k = np.where(den > 1e-6, c / den, np.inf)
            raio = k if raio.max() == 0 else np.minimum(raio, k)
        linhas.append((raio, z, v))
    R = np.array([l[0] for l in linhas])
    for _ in range(3):
        R = np.maximum(R, (np.roll(R, 1, 1) + R + np.roll(R, -1, 1)) / 3)
        R[1:-1] = np.maximum(R[1:-1], (R[:-2] + R[2:]) / 2)
    vs = []
    for (raio, z, v), r in zip(linhas, R):
        prega = (
            0.0042 * np.sin(v * 8.5 + 1.3 * np.sin(ts * 1.0 + 0.6) + 0.8 * np.sin(ts * 3))
            + 0.0028 * np.sin(v * 15 - 1.1 * np.sin(ts * 2 + 2.1))
            + 0.0012 * np.sin(v * 27 + 2 * np.sin(ts * 5))
        ) * (0.65 + 0.9 * atras)
        q = r + 0.009 + prega - 0.004 * abs(v) ** 6
        ond = 0.003 * np.sin(ts * 3 + v) * abs(v)
        vs += [(cx + a * math.sin(t), cy - a * math.cos(t), zz) for a, t, zz in zip(q, ts, z + ond)]
    fs = [(j * nt + i, j * nt + (i + 1) % nt, (j + 1) * nt + (i + 1) % nt, (j + 1) * nt + i) for j in range(nv - 1) for i in range(nt)]
    faixa = criar("venda", vs, fs, pano)
    aplicar(faixa, "SOLIDIFY", thickness=0.007, offset=-1)
    # Nó: três laçadas cruzadas atrás da cabeça.
    yb = cy + R[:, 0].max() + 0.008
    zb = meio[0]
    partes = [faixa]

    def tira(caminho, larg, nome, torce=0.0, k=14):
        n = len(caminho)
        vs, fs = [], []
        for i, p in enumerate(caminho):
            p = Vector(p)
            t = (Vector(caminho[min(i + 1, n - 1)]) - Vector(caminho[max(i - 1, 0)])).normalized()
            lado = t.cross(Vector((0, 1, 0))).normalized()
            fora = lado.cross(t).normalized()
            u = i / (n - 1)
            l = larg(u)
            for j in range(k):
                s = j / (k - 1) * 2 - 1
                onda = 0.006 * math.sin(s * 7 + u * 2.4) + 0.003 * math.sin(s * 13 + 1)
                g = torce * u
                vs.append(p + lado * (s * l * math.cos(g)) + fora * (onda + s * l * math.sin(g)))
        for i in range(n - 1):
            for j in range(k - 1):
                a = i * k + j
                fs.append((a, a + 1, a + k + 1, a + k))
        o = criar(nome, vs, fs, pano)
        aplicar(o, "SOLIDIFY", thickness=0.006, offset=0)
        return o

    volta = [(cx + 0.017 * math.cos(a), yb + 0.012 + 0.024 * math.sin(a), zb + 0.010 * math.cos(a)) for a in np.linspace(-1.2, math.pi + 1.2, 24)]
    b = criar(
        "no",
        *esfera(cx, yb + 0.012, zb, 0.036, 0.026, 0.040),
        pano,
    )
    partes.append(b)
    for l, comp, tor in ((-1, 0.36, 0.5), (1, 0.29, -0.7)):
        cam = []
        for u in np.linspace(0, 1, 26):
            cam.append((
                cx + l * (0.012 + 0.085 * u**0.8 + 0.012 * math.sin(u * 5)),
                yb + 0.016 + 0.030 * math.sin(u * 2.6) + 0.012 * math.sin(u * 7),
                zb - 0.012 - comp * u**1.15,
            ))
        partes.append(tira(cam, lambda u: 0.014 + 0.024 * min(u * 2.2, 1), "ponta", tor))
    ativar(*partes[1:], faixa)
    bpy.ops.object.join()
    aplicar(faixa, "DECIMATE", ratio=0.75)
    return faixa


def esfera(x, y, z, a, b, c):
    n, m = 28, 18
    vs = []
    for i in range(m + 1):
        f = math.pi * i / m
        for j in range(n):
            t = 2 * math.pi * j / n
            d = 1 + 0.06 * math.sin(3 * f + 2 * t) + 0.05 * math.sin(5 * t + f * 4)
            vs.append((x + a * d * math.sin(f) * math.cos(t), y + b * d * math.sin(f) * math.sin(t), z + c * d * math.cos(f)))
    fs = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m) for j in range(n)]
    return vs, fs


def soco(marmore):
    """Soco torneado, abaixo de z = 0."""
    p = [(0.0, 0.0), (0.150, 0.0), (0.158, -0.008), (0.158, -0.020), (0.146, -0.030), (0.118, -0.045), (0.106, -0.070),
         (0.112, -0.096), (0.140, -0.116), (0.166, -0.122), (0.178, -0.134), (0.178, -0.146), (0.170, -0.152), (0.186, -0.156), (0.186, -SOCO / ALTURA), (0, -SOCO / ALTURA)]
    n = 64
    vs = [(r * math.cos(2 * math.pi * k / n), 0.02 + r * math.sin(2 * math.pi * k / n), z) for r, z in p for k in range(n)]
    fs = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(p) - 1) for k in range(n)]
    return criar("soco", vs, fs, marmore)


def pintar(marmore):
    """Mármore envelhecido: nuvens quentes, veios e sujeira onde a luz não entra."""
    t = marmore.node_tree
    no = t.nodes.new
    liga = t.links.new

    def ruido(esc, det, dist):
        r = no("ShaderNodeTexNoise")
        r.inputs["Scale"].default_value, r.inputs["Detail"].default_value, r.inputs["Distortion"].default_value = esc, det, dist
        g = no("ShaderNodeNewGeometry")
        liga(g.outputs["Position"], r.inputs["Vector"])
        return r.outputs[0]

    def rampa(ent, pts):
        r = no("ShaderNodeValToRGB")
        e = r.color_ramp.elements
        while len(e) < len(pts):
            e.new(0.5)
        for el, (p, c) in zip(e, pts):
            el.position, el.color = p, (*c, 1)
        liga(ent, r.inputs["Fac"])
        return r.outputs["Color"]

    def vezes(a, b, f=1.0):
        x = no("ShaderNodeMix")
        x.data_type, x.blend_type = "RGBA", "MULTIPLY"
        x.inputs[0].default_value = f
        e = [i for i in x.inputs if i.type == "RGBA"]
        liga(a, e[0])
        liga(b, e[1])
        return next(o for o in x.outputs if o.type == "RGBA")

    base = rampa(ruido(3.2, 7, 0.7), [(0.3, (0.74, 0.67, 0.58)), (0.7, (0.90, 0.85, 0.78))])
    veio = rampa(ruido(2.4, 9, 1.8), [(0.47, (1, 1, 1)), (0.5, (0.66, 0.60, 0.54)), (0.53, (1, 1, 1))])
    ao = no("ShaderNodeAmbientOcclusion")
    ao.samples = 8
    ao.inputs["Distance"].default_value = 0.09
    sujo = rampa(ao.outputs["AO"], [(0.12, (0.26, 0.19, 0.13)), (0.55, (0.74, 0.67, 0.58)), (0.95, (1, 1, 1))])
    cor = vezes(vezes(base, veio, 0.55), sujo)
    emi = no("ShaderNodeEmission")
    liga(cor, emi.inputs[0])
    saida = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL")
    liga(emi.outputs[0], saida.inputs[0])


def assar(baixa, altas, tipo, amostras):
    s = bpy.context.scene
    s.render.engine, s.cycles.samples = "CYCLES", amostras
    img = bpy.data.images.new(tipo, LADO, LADO, float_buffer=True)
    m = baixa.data.materials[0]
    n = m.node_tree.nodes.new("ShaderNodeTexImage")
    n.image = img
    m.node_tree.nodes.active = n
    img.colorspace_settings.name = "Non-Color"
    ativar(*altas, baixa)
    bpy.ops.object.bake(type=tipo, use_selected_to_active=True, cage_extrusion=0.012, max_ray_distance=0.03, margin=12)
    a = np.empty(LADO * LADO * 4, np.float32)
    img.pixels.foreach_get(a)
    return a.reshape(LADO, LADO, 4)[::-1, :, :3]


if __name__ == "__main__":
    stl, pasta = sys.argv[1:3]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    marmore, pano = material("marmore", (0.86, 0.8, 0.72)), material("venda", (0.36, 0.02, 0.03))
    alta = busto(stl, marmore)
    faixa = venda(alta, pano)
    base = soco(marmore)
    s = bpy.context.scene

    # Malha leve para o navegador; o relevo fino vira mapa de normal.
    baixa = alta.copy()
    baixa.data = alta.data.copy()
    bpy.context.collection.objects.link(baixa)
    aplicar(baixa, "DECIMATE", ratio=24000 / len(baixa.data.polygons))
    b2 = base.copy()
    b2.data = base.data.copy()
    bpy.context.collection.objects.link(b2)
    ativar(b2, baixa)
    bpy.ops.object.join()
    lisa = material("lisa", (1, 1, 1))
    baixa.data.materials.clear()
    baixa.data.materials.append(lisa)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.004)
    bpy.ops.object.mode_set(mode="OBJECT")

    normal = assar(baixa, [alta, base], "NORMAL", 1)
    pintar(marmore)
    cor = assar(baixa, [alta, base], "EMIT", 14)
    srgb = np.where(cor <= 0.0031308, cor * 12.92, 1.055 * np.maximum(cor, 1e-6) ** (1 / 2.4) - 0.055)
    Image.fromarray((np.clip(srgb, 0, 1) * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS).save(f"{pasta}/temis-cor.webp", quality=78, method=6)
    Image.fromarray((np.clip(normal, 0, 1) * 255).astype(np.uint8)).save(f"{pasta}/temis-normal.webp", quality=80, method=6)

    baixa.data.materials.clear()
    baixa.data.materials.append(bpy.data.materials.new("marmore-leve"))
    bpy.data.objects.remove(alta)
    bpy.data.objects.remove(base)
    marmore.name, baixa.data.materials[0].name = "velho", "marmore"
    m = Matrix.Scale(ALTURA, 4) @ Matrix.Translation((0, 0, SOCO / ALTURA))
    for o in (baixa, faixa):
        o.data.transform(m)
    ativar(baixa, faixa)
    bpy.ops.export_scene.gltf(filepath=f"{pasta}/temis.glb", use_selection=True, export_yup=True)
    print("[temis]", len(baixa.data.polygons), len(faixa.data.polygons))
    if len(sys.argv) > 3:
        bpy.ops.wm.save_as_mainfile(filepath=sys.argv[3])
