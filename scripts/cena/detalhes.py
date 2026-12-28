"""Closes das peças para a seção de diferenciais e o selo dos depoimentos.

    python3 scripts/cena/detalhes.py pasta-assada pergaminho.png pasta-de-saida nome...

Nomes: chave, assinatura, prato, temis e selo. A luz é o panorama do salão
(ambiente.npy, de salao.py) e pergaminho.png é a textura feita em src/cena/pecas.ts.
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
from pecas import PECAS, fechar, mat  # noqa: E402


def cena(assada, folha, nome):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if nome == "temis":
        return temis(folha)
    peca = "balanca" if nome == "prato" else "civil"
    PECAS[peca]()
    if nome == "assinatura":
        for o in [o for o in bpy.data.objects if o.name.startswith("chave")]:
            bpy.data.objects.remove(o)
    fechar(nome == "prato")
    if nome == "prato":
        for n, x in (("prato-e", -0.645), ("prato-d", 0.645)):
            bpy.data.objects[n].location = (x, 0, 1.345)
    if nome == "selo":
        for o in list(bpy.data.objects):
            for i, m in enumerate(o.data.materials):
                if m.name != "lacre":
                    o.data.materials[i] = mat("some")
    p = bpy.data.materials.get("pergaminho")
    if p:
        b = next(n for n in p.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        t = p.node_tree.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(folha)
        p.node_tree.links.new(t.outputs[0], b.inputs["Base Color"])


def temis(folha):
    """Busto de temis.py: temis.glb e as texturas ficam na pasta do pergaminho."""
    pasta = os.path.dirname(os.path.abspath(folha)) + "/temis"
    bpy.ops.import_scene.gltf(filepath=f"{pasta}/temis.glb")
    for m in bpy.data.materials:
        m.use_nodes = True
        nos, ligar = m.node_tree.nodes, m.node_tree.links.new
        b = next(n for n in nos if n.type == "BSDF_PRINCIPLED")
        b.inputs["Metallic"].default_value = 0
        if not m.name.startswith("marmore"):
            b.inputs["Base Color"].default_value = (0.36, 0.018, 0.016, 1)
            b.inputs["Roughness"].default_value = 0.7
            continue
        b.inputs["Roughness"].default_value = 0.42
        cor, rel = nos.new("ShaderNodeTexImage"), nos.new("ShaderNodeTexImage")
        cor.image = bpy.data.images.load(f"{pasta}/temis-cor.webp")
        rel.image = bpy.data.images.load(f"{pasta}/temis-normal.webp")
        rel.image.colorspace_settings.name = "Non-Color"
        n = nos.new("ShaderNodeNormalMap")
        ligar(cor.outputs[0], b.inputs["Base Color"])
        ligar(rel.outputs[0], n.inputs["Color"])
        ligar(n.outputs[0], b.inputs["Normal"])


def luz(assada, s):
    a = np.load(f"{assada}/ambiente.npy")
    h, w = a.shape[:2]
    img = bpy.data.images.new("amb", w, h, float_buffer=True)
    px = np.ones((h, w, 4), np.float32)
    px[..., :3] = a[::-1]
    img.pixels.foreach_set(px.ravel())
    m = bpy.data.worlds.new("m")
    s.world = m
    m.use_nodes = True
    f = next(n for n in m.node_tree.nodes if n.type == "BACKGROUND")
    e = m.node_tree.nodes.new("ShaderNodeTexEnvironment")
    e.image = img
    m.node_tree.links.new(e.outputs[0], f.inputs[0])
    f.inputs[1].default_value = 0.9
    l = bpy.data.lights.new("sol", "SUN")
    l.energy, l.angle, l.color = 4.2, 0.02, (1, 0.84, 0.66)
    o = bpy.data.objects.new("sol", l)
    o.rotation_euler = Vector((0.62, 0.52, -0.9)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)


def mesa():
    me = bpy.data.meshes.new("mesa")
    me.from_pydata([(-6, -3, 0), (6, -3, 0), (6, 3, 0), (-6, 3, 0)], [], [(0, 1, 2, 3)])
    m = mat("dentro")
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (0.62, 0.51, 0.40, 1)
    b.inputs["Roughness"].default_value = 0.35
    me.materials.append(m)
    bpy.context.collection.objects.link(bpy.data.objects.new("mesa", me))


# Câmera, alvo, lente e abertura de cada close.
CLOSES = {
    "chave": ((-1.25, -2.55, 0.95), (-0.02, -0.05, 0.45), 47, 4.0),
    "assinatura": ((0.95, -2.5, 0.62), (0.03, -0.05, 0.45), 46, 4.0),
    "prato": ((-1.9, -4.3, 1.25), (0.0, 0, 0.82), 52, 2.8),
    "temis": ((-1.3, -4.2, 0.95), (0.04, 0, 0.74), 62, 2.8),
    "selo": ((0.18, -2.0, 0.36), (0.18, 0, 0.36), 50, 0),
}


if __name__ == "__main__":
    assada, folha, saida = sys.argv[1:4]
    for nome in sys.argv[4:]:
        cena(assada, folha, nome)
        s = bpy.context.scene
        luz(assada, s)
        olho, alvo, lente, f = CLOSES[nome]
        c = bpy.data.cameras.new("c")
        c.lens = lente
        o = bpy.data.objects.new("c", c)
        o.location = olho
        d = Vector(alvo) - Vector(olho)
        o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        bpy.context.collection.objects.link(o)
        s.camera = o
        if f:
            mesa()
            c.dof.use_dof, c.dof.focus_distance, c.dof.aperture_fstop = True, d.length, f / 6
            s.render.resolution_x, s.render.resolution_y = 1080, 1350
        else:
            c.type, c.ortho_scale = "ORTHO", 0.205
            s.render.film_transparent = True
            s.render.resolution_x = s.render.resolution_y = 280
        s.render.engine, s.cycles.samples, s.cycles.use_denoising = "CYCLES", 24, True
        s.view_settings.view_transform = "AgX"
        s.view_settings.look = "AgX - Medium High Contrast"
        s.view_settings.exposure = 0.05 if f else -0.75
        s.render.filepath = f"{saida}/{nome}.png"
        bpy.ops.render.render(write_still=True)
