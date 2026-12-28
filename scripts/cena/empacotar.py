"""Junta luz e cor assadas, tira o ruído e grava os mapas em WebP.

    pip install pyoidn numpy pillow scipy
    python3 scripts/cena/empacotar.py pasta-assada public/cena

Os valores passam de 1 (sol): cada mapa guarda sqrt(valor / FAIXA) e o shader
desfaz a conta. FAIXA precisa bater com src/cena/salao.ts.
"""
import os
import sys

import numpy as np
import pyoidn
from PIL import Image
from scipy.ndimage import binary_erosion, distance_transform_edt

FAIXA = 4.0
FAIXA_AMBIENTE = 16.0
QUALIDADE = {"piso": 82, "pedestal": 92, "paredes": 72, "fundo": 68}


def gravar(a, faixa, caminho, q, tam=None):
    im = Image.fromarray((np.sqrt(np.clip(a / faixa, 0, 1)) * 255 + 0.5).astype(np.uint8))
    if tam:
        im = im.resize(tam, Image.LANCZOS)
    im.save(caminho, quality=q, method=6)
    print(caminho, im.size, os.path.getsize(caminho) // 1024, "kB")


if __name__ == "__main__":
    ent, sai = sys.argv[1:3]
    for nome, q in QUALIDADE.items():
        if not os.path.exists(f"{ent}/{nome}.npz"):
            continue
        d = np.load(f"{ent}/{nome}.npz")
        luz = np.ascontiguousarray(d["luz"], np.float32)
        limpa = np.asarray(pyoidn.denoise(luz, hdr=True))
        a = limpa * d["cor"]
        # A borda de cada ilha é parcialmente preta: troca pelo vizinho de dentro e
        # estica sobre o vazio, para a redução não riscar as quinas.
        # O mesmo vale para o trecho escuro escondido dentro de outra peça.
        cheio = (d["cor"].sum(-1) > 0.001) & (limpa.max(-1) > 0.035)
        miolo = binary_erosion(cheio)
        dist = distance_transform_edt(~miolo)
        miolo |= cheio & (dist > 2.3)
        i, j = distance_transform_edt(~miolo, return_distances=False, return_indices=True)
        a = a[i, j]
        print(nome, "p50/p99/max", np.percentile(a, [50, 99, 100]).round(2))
        gravar(a, FAIXA, f"{sai}/{nome}.webp", q)
    if os.path.exists(f"{ent}/ambiente.npy"):
        gravar(np.load(f"{ent}/ambiente.npy"), FAIXA_AMBIENTE, f"{sai}/ambiente.webp", 80, (1024, 512))
