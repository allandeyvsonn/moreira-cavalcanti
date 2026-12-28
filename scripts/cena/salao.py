"""Salão do museu: modela um módulo, calcula a luz no Cycles e grava os mapas.

A luz fica pronta nas texturas; o navegador só repete o módulo.

    pip install bpy==5.3.1 numpy pillow
    python3 scripts/cena/salao.py previa saida.png
    python3 scripts/cena/salao.py assar pasta-de-saida
"""
import math
import os
import sys

import bpy  # antes do bmesh: é ele que registra o módulo
import bmesh
import numpy as np
from mathutils import Vector

VAO = 6.0  # comprimento de cada módulo (eixo y)
MEIA = 6.0  # meia largura da nave
IMPOSTA = 4.0  # onde o arco começa
R_ARCO = 1.75
CORNIJA = 7.4


def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def malha(nome, verts, faces, mat, liso=False, para=None):
    """para: direção para onde a primeira face deve olhar (folhas sem volume)."""
    m = bpy.data.meshes.new(nome)
    m.from_pydata(verts, [], faces)
    m.validate()
    b = bmesh.new()
    b.from_mesh(m)
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.faces.ensure_lookup_table()
    if para and b.faces[0].normal.dot(para) < 0:
        bmesh.ops.reverse_faces(b, faces=b.faces)
    b.to_mesh(m)
    b.free()
    o = bpy.data.objects.new(nome, m)
    o.data.materials.append(mat)
    bpy.context.collection.objects.link(o)
    if liso:
        for p in m.polygons:
            p.use_smooth = True
    return o


def caixa(a, b, mat, nome="caixa"):
    (x0, y0, z0), (x1, y1, z1) = a, b
    v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return malha(nome, v, f, mat)


def extrudar(perfil, y0, y1, mat, lado=1, tampa=True, nome="perfil"):
    """Perfil (x, z) fechado, corrido ao longo do salão."""
    n = len(perfil)
    v = [(lado * x, y0, z) for x, z in perfil] + [(lado * x, y1, z) for x, z in perfil]
    f = [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    if tampa:
        f += [tuple(range(n)), tuple(range(n, 2 * n))]
    return malha(nome, v, f, mat)


def parede_com_arco(x0, x1, mat, lado):
    """Pano de parede com um vão em arco no meio."""
    n = 28
    cy = VAO / 2
    arco = [(cy - R_ARCO, 0.0)] + [
        (cy - R_ARCO * math.cos(math.pi * i / n), IMPOSTA + R_ARCO * math.sin(math.pi * i / n)) for i in range(n + 1)
    ] + [(cy + R_ARCO, 0.0)]
    topo = 6.55
    v, f = [], []

    def q(*p):
        f.append(tuple(range(len(v), len(v) + len(p))))
        v.extend(p)

    for x in (x0, x1):
        X = lado * x
        q((X, 0, 0), (X, cy - R_ARCO, 0), (X, cy - R_ARCO, IMPOSTA), (X, 0, IMPOSTA))
        q((X, cy + R_ARCO, 0), (X, VAO, 0), (X, VAO, IMPOSTA), (X, cy + R_ARCO, IMPOSTA))
        q((X, 0, IMPOSTA), (X, cy - R_ARCO, IMPOSTA), (X, cy - R_ARCO, topo), (X, 0, topo))
        q((X, cy + R_ARCO, IMPOSTA), (X, VAO, IMPOSTA), (X, VAO, topo), (X, cy + R_ARCO, topo))
        for i in range(1, n + 1):
            (ya, za), (yb, zb) = arco[i], arco[i + 1]
            q((X, ya, za), (X, yb, zb), (X, yb, topo), (X, ya, topo))
    for (ya, za), (yb, zb) in zip(arco, arco[1:]):
        q((lado * x0, ya, za), (lado * x0, yb, zb), (lado * x1, yb, zb), (lado * x1, ya, za))
    malha("parede", v, f, mat)

    # Moldura do arco: um filete em degraus.
    for r0, r1, sai in ((0.0, 0.16, 0.06), (0.16, 0.3, 0.11), (0.3, 0.36, 0.15)):
        v, f = [], []
        for i in range(n + 1):
            a = math.pi * i / n
            for r, x in ((R_ARCO + r0, x0), (R_ARCO + r0, x0 - sai), (R_ARCO + r1, x0 - sai), (R_ARCO + r1, x0)):
                v.append((lado * x, cy - r * math.cos(a), IMPOSTA + r * math.sin(a)))
        for i in range(n):
            for k in range(3):
                f.append((i * 4 + k, i * 4 + k + 1, i * 4 + k + 5, i * 4 + k + 4))
        malha("moldura", v, f, mat)
    # Fecho do arco.
    z = IMPOSTA + R_ARCO
    v = []
    for x in (x0 - 0.24, x0):
        v += [(lado * x, cy - 0.15, z - 0.06), (lado * x, cy + 0.15, z - 0.06), (lado * x, cy + 0.23, z + 0.56), (lado * x, cy - 0.23, z + 0.56)]
    malha("fecho", v, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], mat)


def degraus(xs, y0, y1, zs, mat, lado):
    """Pilha de caixas alinhadas à parede: bases e capitéis."""
    for x, z0, z1, folga in zip(xs, zs, zs[1:], [0] * 9):
        caixa((lado * (MEIA - x), y0, z0), (lado * (MEIA + 0.02), y1, z1), mat)


def lado_do_salao(lado, pedra):
    parede_com_arco(MEIA, MEIA + 0.8, pedra, lado)
    # Meias pilastras nas pontas do módulo: juntas formam uma inteira.
    for ini, fim, abre in ((0.0, 0.56, 1), (VAO - 0.56, VAO, -1)):
        def faixa(sai, extra, z0, z1):
            a, b = (0.0, fim + extra) if abre == 1 else (ini - extra, VAO)
            caixa((lado * (MEIA - sai), a, z0), (lado * (MEIA + 0.02), b, z1), pedra, "pilastra")
        faixa(0.34, 0.12, 0.0, 0.42)
        faixa(0.30, 0.08, 0.42, 0.5)
        faixa(0.27, 0.05, 0.5, 0.58)
        faixa(0.20, 0.0, 0.58, 5.75)
        faixa(0.235, 0.035, 5.75, 5.81)
        faixa(0.20, 0.0, 5.81, 6.05)
        faixa(0.26, 0.06, 6.05, 6.15)
        faixa(0.31, 0.11, 6.15, 6.27)
        faixa(0.35, 0.15, 6.27, 6.4)
        # Almofada rebaixada: um filete saltado em volta.
        a, b = (0.0, 0.4) if abre == 1 else (VAO - 0.4, VAO)
        caixa((lado * (MEIA - 0.235), b - 0.05 if abre == 1 else a, 0.95), (lado * (MEIA - 0.19), b if abre == 1 else a + 0.05, 5.4), pedra)
        for z in (0.95, 5.35):
            caixa((lado * (MEIA - 0.235), 0 if abre == 1 else a + 0.05, z), (lado * (MEIA - 0.19), b - 0.05 if abre == 1 else VAO, z + 0.05), pedra)
        # Imposta: o capitel baixo que recebe o arco.
        p, q = (0.0, VAO / 2 - R_ARCO + 0.07) if abre == 1 else (VAO / 2 + R_ARCO - 0.07, VAO)
        caixa((lado * (MEIA - 0.12), p, IMPOSTA - 0.2), (lado * (MEIA + 0.87), q, IMPOSTA - 0.08), pedra)
        caixa((lado * (MEIA - 0.17), p, IMPOSTA - 0.08), (lado * (MEIA + 0.9), q, IMPOSTA), pedra)
        caixa((lado * (MEIA - 0.07), p, 0), (lado * (MEIA + 0.86), q, 0.34), pedra)
    # Arquitrave, friso e cornija.
    perfil = [
        (MEIA + 0.8, 6.4), (MEIA - 0.24, 6.4), (MEIA - 0.24, 6.52), (MEIA - 0.28, 6.52), (MEIA - 0.28, 6.66), (MEIA - 0.36, 6.72),
        (MEIA - 0.22, 6.72), (MEIA - 0.22, 7.02), (MEIA - 0.3, 7.02), (MEIA - 0.3, 7.16), (MEIA - 0.56, 7.2), (MEIA - 0.56, 7.29),
        (MEIA - 0.62, 7.31), (MEIA - 0.68, 7.38), (MEIA - 0.68, CORNIJA), (MEIA + 0.8, CORNIJA),
    ]
    extrudar(perfil, 0, VAO, pedra, lado, tampa=False)
    passo = VAO / 20
    for i in range(20):
        y = (i + 0.25) * passo
        caixa((lado * (MEIA - 0.42), y, 7.06), (lado * (MEIA - 0.29), y + passo * 0.5, 7.17), pedra, "denticulo")
    # Ático baixo que recebe a claraboia.
    caixa((lado * (MEIA - 0.1), 0, CORNIJA), (lado * (MEIA + 0.8), VAO, CORNIJA + 0.5), pedra)
    # Galeria atrás dos arcos.
    X = lado * 9.6
    malha("fundo", [(X, 0, 0), (X, VAO, 0), (X, VAO, 6.5), (X, 0, 6.5)], [(0, 1, 2, 3)], pedra, para=(-lado, 0, 0))
    caixa((lado * 9.5, 0, 0), (lado * 9.62, VAO, 0.4), pedra)
    caixa((lado * 9.52, 0, 4.4), (lado * 9.62, VAO, 4.52), pedra)
    malha("forro", [(lado * 6.8, 0, 6.5), (lado * 9.6, 0, 6.5), (lado * 9.6, VAO, 6.5), (lado * 6.8, VAO, 6.5)], [(0, 1, 2, 3)], pedra, para=(0, 0, -1))


def claraboia(ferro):
    """Arcos de ferro e terças; o vidro não entra no cálculo."""
    z0 = CORNIJA + 0.5
    raio = MEIA - 0.1
    alt = 5.2

    def ponto(a, r=0.0):
        return (-(raio + r) * math.cos(a), z0 + (alt + r) * math.sin(a))

    n = 32
    for y, larg, fundo in [(0.0, 0.11, 0.34)] + [(k, 0.03, 0.12) for k in range(1, 6)] + [(VAO, 0.0, 0.0)]:
        if not larg:
            continue
        v, f = [], []
        for i in range(n + 1):
            a = math.pi * i / n
            (xa, za), (xb, zb) = ponto(a), ponto(a, -fundo)
            v += [(xa, y - larg, za), (xa, y + larg, za), (xb, y + larg, zb), (xb, y - larg, zb)]
        for i in range(n):
            for k in range(4):
                f.append((i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k))
        malha("ferro", v, f, ferro)
    for i in range(1, 12):
        a = math.pi * i / 12
        x, z = ponto(a, -0.05)
        caixa((x - 0.03, 0, z - 0.03), (x + 0.03, VAO, z + 0.03), ferro, "ferro")


def no(mat, tipo, **k):
    n = mat.node_tree.nodes.new(tipo)
    for a, b in k.items():
        setattr(n, a, b)
    return n


def material_pedra(nome, claro, medio, veio, escala=1.0, lajes=False, rug=0.55):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    t = m.node_tree
    bsdf = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    geo = no(m, "ShaderNodeNewGeometry")
    liga = t.links.new

    def ruido(esc, det, dist=0.0, estica=(1, 1, 1), desl=0.0):
        mp = no(m, "ShaderNodeMapping")
        mp.inputs["Scale"].default_value = estica
        mp.inputs["Location"].default_value = (desl, desl, desl)
        liga(geo.outputs["Position"], mp.inputs["Vector"])
        r = no(m, "ShaderNodeTexNoise")
        r.inputs["Scale"].default_value = esc * escala
        r.inputs["Detail"].default_value = det
        r.inputs["Distortion"].default_value = dist
        liga(mp.outputs["Vector"], r.inputs["Vector"])
        return r.outputs["Fac"] if "Fac" in r.outputs else r.outputs[0]

    def rampa(ent, pts):
        r = no(m, "ShaderNodeValToRGB")
        e = r.color_ramp.elements
        while len(e) < len(pts):
            e.new(0.5)
        for el, (p, c) in zip(e, pts):
            el.position, el.color = p, (*c, 1)
        liga(ent, r.inputs["Fac"])
        return r.outputs["Color"]

    def mistura(a, b, fac, modo="MIX"):
        x = no(m, "ShaderNodeMix", data_type="RGBA", blend_type=modo)
        ent = [i for i in x.inputs if i.type == "RGBA"]
        liga(a, ent[0])
        liga(b, ent[1])
        f = x.inputs[0]
        if isinstance(fac, float):
            f.default_value = fac
        else:
            liga(fac, f)
        return next(o for o in x.outputs if o.type == "RGBA")

    nuvem = rampa(ruido(0.9, 6, 0.6), [(0.3, medio), (0.68, claro)])
    camada = rampa(ruido(1.6, 8, 0.8, (1, 1, 3.2), 4), [(0.35, (0.86, 0.83, 0.79)), (0.62, (1, 1, 1))])
    cor = mistura(nuvem, camada, 0.7, "MULTIPLY")
    # Veios: a linha onde o ruído cruza a metade.
    fino = rampa(ruido(1.1, 9, 1.6, (1, 1, 1), 9), [(0.478, (0, 0, 0)), (0.5, (1, 1, 1)), (0.522, (0, 0, 0))])
    v = no(m, "ShaderNodeRGB")
    v.outputs[0].default_value = (*veio, 1)
    forca = no(m, "ShaderNodeMath", operation="MULTIPLY")
    liga(fino, forca.inputs[0])
    forca.inputs[1].default_value = 0.42
    cor = mistura(cor, v.outputs[0], forca.outputs[0])
    if lajes:
        sep = no(m, "ShaderNodeSeparateXYZ")
        liga(geo.outputs["Position"], sep.inputs[0])
        linhas = []
        for eixo, passo in (("X", 1.5), ("Y", 1.5)):
            f = no(m, "ShaderNodeMath", operation="PINGPONG")
            liga(sep.outputs[eixo], f.inputs[0])
            f.inputs[1].default_value = passo / 2
            c = no(m, "ShaderNodeMath", operation="LESS_THAN")
            liga(f.outputs[0], c.inputs[0])
            c.inputs[1].default_value = 0.006
            linhas.append(c.outputs[0])
        s = no(m, "ShaderNodeMath", operation="MAXIMUM")
        liga(linhas[0], s.inputs[0])
        liga(linhas[1], s.inputs[1])
        junta = no(m, "ShaderNodeRGB")
        junta.outputs[0].default_value = (0.34, 0.27, 0.2, 1)
        cor = mistura(cor, junta.outputs[0], s.outputs[0])
        # Faixa escura correndo ao longo das arcadas.
        ab = no(m, "ShaderNodeMath", operation="ABSOLUTE")
        liga(sep.outputs["X"], ab.inputs[0])
        d = no(m, "ShaderNodeMath", operation="COMPARE")
        liga(ab.outputs[0], d.inputs[0])
        d.inputs[1].default_value, d.inputs[2].default_value = 4.8, 0.17
        esc = no(m, "ShaderNodeRGB")
        esc.outputs[0].default_value = (0.30, 0.16, 0.11, 1)
        cor = mistura(cor, mistura(esc.outputs[0], camada, 0.8, "MULTIPLY"), d.outputs[0])
    liga(cor, bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = rug
    return m


def material_liso(nome, cor, rug=0.5, metal=0.0):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rug
    b.inputs["Metallic"].default_value = metal
    return m


def juntar(nome, objetos):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objetos:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objetos[0]
    bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = nome
    return o


def fundo(y, pedra, ferro):
    """Parede do fim da nave, com o janelão em arco."""
    n, raio, imp, larg = 40, 3.3, 3.6, 0.9
    arco = [(-raio * math.cos(math.pi * i / n), imp + raio * math.sin(math.pi * i / n)) for i in range(n + 1)]
    abob = [(-6.8 * math.cos(math.pi * i / n), CORNIJA + 0.4 + 5.6 * math.sin(math.pi * i / n)) for i in range(n + 1)]
    v, f = [], []

    def q(*p):
        f.append(tuple(range(len(v), len(v) + len(p))))
        v.extend(p)

    q((-6.8, y, 0), (-raio, y, 0), (-raio, y, imp), (-6.8, y, CORNIJA + 0.4))
    q((raio, y, 0), (6.8, y, 0), (6.8, y, CORNIJA + 0.4), (raio, y, imp))
    for i in range(n):
        (xa, za), (xb, zb) = arco[i], arco[i + 1]
        (xc, zc), (xd, zd) = abob[i], abob[i + 1]
        q((xa, y, za), (xb, y, zb), (xd, y, zd), (xc, y, zc))
        q((xa, y, za), (xb, y, zb), (xb, y + larg, zb), (xa, y + larg, za))
    q((-raio, y, 0), (-raio, y, imp), (-raio, y + larg, imp), (-raio, y + larg, 0))
    q((raio, y, 0), (raio, y, imp), (raio, y + larg, imp), (raio, y + larg, 0))
    malha("parede do fundo", v, f, pedra, para=(0, -1, 0))
    for r0, r1, sai in ((0.0, 0.22, 0.08), (0.22, 0.44, 0.15), (0.44, 0.54, 0.21)):
        v, f = [], []
        for i in range(n + 1):
            a = math.pi * i / n
            for r, d in ((raio + r0, 0), (raio + r0, sai), (raio + r1, sai), (raio + r1, 0)):
                v.append((-r * math.cos(a), y - d, imp + r * math.sin(a)))
        for i in range(n):
            for k in range(3):
                f.append((i * 4 + k, i * 4 + k + 1, i * 4 + k + 5, i * 4 + k + 4))
        malha("moldura", v, f, pedra)
    for l in (-1, 1):
        a, b = sorted((l * (raio - 0.08), l * 6.0))
        caixa((a, y - 0.2, imp - 0.26), (b, y + 0.02, imp), pedra)
        a, b = sorted((l * raio, l * 6.0))
        caixa((a, y - 0.12, 0), (b, y + 0.02, 0.5), pedra)
        for r in (0.14, 0.75):
            c = l * (raio + r + 0.0)
            caixa((c - (0.0 if l > 0 else 0.42), y - 0.1, 0.5), (c + (0.42 if l > 0 else 0.0), y + 0.02, imp - 0.26), pedra) if r < 0.5 else None
    # Caixilhos do janelão.
    yf = y + larg * 0.6
    for i in range(-4, 5):
        x = i * raio / 4.5
        z = imp + math.sqrt(max(raio * raio - x * x, 0))
        w = 0.055 if i in (-2, 2) else 0.028
        caixa((x - w, yf - 0.05, 0), (x + w, yf + 0.05, z), ferro)
    for z in (0.9, 1.8, 2.7, 3.6, 4.5, 5.4, 6.2):
        x = raio if z <= imp else math.sqrt(raio * raio - (z - imp) ** 2)
        w = 0.07 if z == 3.6 else 0.028
        caixa((-x, yf - 0.045, z - w), (x, yf + 0.045, z + w), ferro)


def pedestal(pedra):
    """Base das vitrines, centrada na origem."""
    for l, z0, z1 in ((0.80, 0.0, 0.1), (0.76, 0.1, 0.16), (0.70, 0.16, 0.92), (0.74, 0.92, 0.97), (0.80, 0.97, 1.08)):
        caixa((-l, -l, z0), (l, l, z1), pedra)


def montar(modulos=(-3, 4), repetir=True):
    limpar()
    pedra = material_pedra("pedra", (0.76, 0.655, 0.53), (0.58, 0.47, 0.355), (0.40, 0.29, 0.20))
    piso = material_pedra("piso", (0.78, 0.69, 0.58), (0.62, 0.52, 0.41), (0.36, 0.25, 0.17), 1.2, True, 0.12)
    ferro = material_liso("ferro", (0.80, 0.80, 0.77), 0.5)
    lado_do_salao(1, pedra)
    lado_do_salao(-1, pedra)
    parede = juntar("paredes", list(bpy.data.objects))
    chao = malha("piso", [(-9.6, 0, 0), (9.6, 0, 0), (9.6, VAO, 0), (-9.6, VAO, 0)], [(0, 1, 2, 3)], piso)
    antes = set(bpy.data.objects)
    claraboia(ferro)
    teto = juntar("claraboia", [o for o in bpy.data.objects if o not in antes])
    pecas = {"paredes": parede, "piso": chao, "claraboia": teto}
    for k in range(*modulos):
        if k == 0 or not repetir:
            continue
        for o in pecas.values():
            c = o.copy()
            c.location.y = k * VAO
            bpy.context.collection.objects.link(c)
    luz()
    return pecas


def luz():
    s = bpy.context.scene
    w = bpy.data.worlds.new("ceu")
    s.world = w
    w.use_nodes = True
    fundo = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    fundo.inputs[0].default_value = (0.62, 0.78, 1.0, 1)
    fundo.inputs[1].default_value = 1.15
    l = bpy.data.lights.new("sol", "SUN")
    l.energy, l.angle, l.color = 9.0, math.radians(0.9), (1.0, 0.86, 0.68)
    o = bpy.data.objects.new("sol", l)
    bpy.context.collection.objects.link(o)
    o.rotation_euler = Vector((0.62, 0.42, -1.0)).to_track_quat("-Z", "Y").to_euler()


def cycles(amostras):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = amostras
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 7
    s.cycles.diffuse_bounces = 6
    s.view_settings.view_transform = "AgX"
    return s


def previa(saida):
    montar((-2, 7))
    fundo(7 * VAO, bpy.data.materials['pedra'], bpy.data.materials['ferro'])
    s = cycles(48)
    cam = bpy.data.cameras.new("c")
    cam.lens = 26
    o = bpy.data.objects.new("c", cam)
    bpy.context.collection.objects.link(o)
    o.location = (0.6, -3, 1.7)
    o.rotation_euler = (math.radians(94), 0, 0)
    s.camera = o
    s.render.resolution_x, s.render.resolution_y = 1100, 620
    s.render.filepath = saida
    bpy.ops.render.render(write_still=True)


def assar(objeto, larg, alt, amostras, passo):
    """Devolve luz (sem cor) ou cor do objeto, como matriz linear."""
    img = bpy.data.images.new("alvo", larg, alt, float_buffer=True)
    img.colorspace_settings.name = "Non-Color"
    for m in objeto.data.materials:
        n = m.node_tree.nodes.new("ShaderNodeTexImage")
        n.image = img
        m.node_tree.nodes.active = n
    bpy.ops.object.select_all(action="DESELECT")
    objeto.select_set(True)
    bpy.context.view_layer.objects.active = objeto
    cycles(amostras).cycles.use_denoising = False
    filtro = {"DIRECT", "INDIRECT"} if passo == "luz" else {"COLOR"}
    bpy.ops.object.bake(type="DIFFUSE", pass_filter=filtro, margin=6, use_clear=True)
    a = np.empty(larg * alt * 4, np.float32)
    img.pixels.foreach_get(a)
    return a.reshape(alt, larg, 4)[::-1, :, :3].copy()


def ambiente(pasta):
    """Panorama no lugar das peças: é o que elas refletem."""
    montar((-3, 6))
    fundo(6 * VAO, bpy.data.materials["pedra"], bpy.data.materials["ferro"])
    s = cycles(64)
    cam = bpy.data.cameras.new("c")
    cam.type, cam.panorama_type = "PANO", "EQUIRECTANGULAR"
    o = bpy.data.objects.new("c", cam)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = (0, VAO / 2, 1.7), (math.radians(90), 0, math.radians(-90))
    s.camera = o
    s.render.resolution_x, s.render.resolution_y = 1024, 512
    s.render.image_settings.file_format = "OPEN_EXR"
    s.render.filepath = f"{pasta}/ambiente.exr"
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(f"{pasta}/ambiente.exr")
    a = np.empty(1024 * 512 * 4, np.float32)
    img.pixels.foreach_get(a)
    np.save(f"{pasta}/ambiente.npy", a.reshape(512, 1024, 4)[::-1, :, :3])


def desdobrar(o, folga=0.0025):
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=folga, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")


def uv_plano(o, x0, x1, y0, y1):
    uv = o.data.uv_layers.new(name="UVMap")
    for l in o.data.loops:
        c = o.data.vertices[l.vertex_index].co
        uv.data[l.index].uv = ((c.x - x0) / (x1 - x0), (c.y - y0) / (y1 - y0))


def exportar(o, caminho):
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=caminho, use_selection=True, export_materials="NONE", export_normals=True, export_yup=True)


def gravar(parte, pasta):
    os.makedirs(pasta, exist_ok=True)
    y_fim = VAO * 3
    if parte == "ambiente":
        return ambiente(pasta)
    if parte == "claraboia":
        return exportar(montar()[parte], f"{pasta}/claraboia.glb")
    if parte == "fundo":
        montar((-3, 3))
        pedra, ferro = bpy.data.materials["pedra"], bpy.data.materials["ferro"]
        antes = set(bpy.data.objects)
        fundo(y_fim, pedra, ferro)
        novos = [o for o in bpy.data.objects if o not in antes]
        de_ferro = [o for o in novos if o.data.materials[0] == ferro]
        de_pedra = [o for o in novos if o.data.materials[0] == pedra]
        caix = juntar("caixilhos", de_ferro)
        o = juntar("fundo", de_pedra)
        desdobrar(o)
        tam, am = (1300, 1300), 44
        exportar(caix, f"{pasta}/caixilhos.glb")
    elif parte == "pedestal":
        montar()
        antes = set(bpy.data.objects)
        pedestal(bpy.data.materials["pedra"])
        o = juntar("pedestal", [o for o in bpy.data.objects if o not in antes])
        o.location = (0, VAO / 2, 0)
        desdobrar(o, 0.006)
        tam, am = (800, 800), 80
    else:
        o = montar()[parte]
        if parte == "piso":
            uv_plano(o, -9.6, 9.6, 0, VAO)
            tam, am = (1920, 600), 80
        else:
            desdobrar(o)
            tam, am = (1800, 1800), 36
    luz_ = assar(o, *tam, am, "luz")
    cor = assar(o, tam[0], tam[1], 4, "cor")
    np.savez(f"{pasta}/{parte}.npz", luz=luz_, cor=cor)
    o.location = (0, 0, 0)
    exportar(o, f"{pasta}/{parte}.glb")


if __name__ == "__main__":
    if sys.argv[1] == "previa":
        previa(sys.argv[2])
    else:
        gravar(sys.argv[2], sys.argv[3])
