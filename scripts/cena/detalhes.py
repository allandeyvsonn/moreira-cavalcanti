"""Closes das peças para a seção de diferenciais e o selo dos depoimentos.

    python3 scripts/cena/detalhes.py pasta-assada pergaminho.png pasta-de-saida nome...

Nomes: chave, assinatura, prato, lacre e selo. A luz é o panorama do salão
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
    peca = "balanca" if nome == "prato" else "civil"
    PECAS[peca]()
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
    "chave": ((-0.62, -1.25, 0.62), (-0.24, -0.2, 0.42), 62, 5.6),
    "assinatura": ((0.34, -1.05, 0.62), (0.0, -0.05, 0.27), 74, 5.6),
    "prato": ((-1.35, -1.7, 0.98), (-0.56, 0, 0.88), 62, 4.0),
    "lacre": ((0.46, -0.72, 0.52), (0.175, -0.06, 0.33), 78, 8.0),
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
            s.render.resolution_x, s.render.resolution_y = 900, 1125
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
