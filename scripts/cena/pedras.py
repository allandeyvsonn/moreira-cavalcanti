"""Texturas de pedra das seções: travertino claro e mármore verde-antigo.

    python3 scripts/cena/pedras.py public/texturas

Ruído em FFT, então as imagens emendam nos quatro lados.
"""
import sys

import numpy as np
from PIL import Image

N = 1200
rng = np.random.default_rng(7)
fy = np.fft.fftfreq(N)[:, None] * N
fx = np.fft.fftfreq(N)[None] * N


def nuvem(expoente, esticar=1.0, corte=1.0):
    """Ruído 1/f, com média 0 e desvio 1; esticar > 1 alonga na horizontal."""
    r = np.sqrt((fx * esticar) ** 2 + fy**2)
    r[0, 0] = 1
    e = np.where(r < corte, 0, r**-expoente)
    a = np.fft.ifft2(np.fft.fft2(rng.normal(size=(N, N))) * e).real
    return (a - a.mean()) / a.std()


def torcer(a, dx, dy):
    y, x = np.mgrid[0:N, 0:N]
    return a[(y + dy).astype(int) % N, (x + dx).astype(int) % N]


def suave(v, a, b):
    t = np.clip((v - a) / (b - a), 0, 1)
    return (t * t * (3 - 2 * t))[..., None]


def salvar(c, caminho, q):
    Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).save(caminho, quality=q, method=6)


def travertino():
    faixa = nuvem(1.7, 7)
    c = np.array([230, 217, 198.0]) + faixa[..., None] * [4.5, 5.5, 7]
    c += nuvem(1.5)[..., None] * [2.5, 3, 3.5]
    c += rng.normal(size=(N, N, 1)) * 1.6
    # Poros alongados, agrupados nas faixas escuras.
    poro = suave(nuvem(0.55, 4) + faixa * -0.35, 2.35, 3.0) * 0.5
    luz = np.roll(poro, -2, 0) * (1 - poro)
    return c * (1 - poro * 0.42) + luz * 14


def verde_antigo():
    w1, w2 = nuvem(1.9) * 60, nuvem(1.9) * 60
    base = torcer(nuvem(1.5), w1, w2)
    c = np.array([29, 55, 46.0]) + base[..., None] * [5, 9, 8]
    # Pedaços escuros de serpentina.
    c = c * (1 - 0.42 * suave(torcer(nuvem(1.3), w2, w1), 0.55, 1.1))
    # Veios: onde o ruído torcido passa pelo zero.
    for forca, largura, exp in ((0.34, 0.03, 1.9), (0.2, 0.02, 1.6), (0.11, 0.035, 1.3)):
        v = np.abs(torcer(nuvem(exp), w1, w2))
        onde = suave(nuvem(1.8), -0.2, 1.4)
        k = (1 - suave(v, 0, largura)) * onde * forca
        c = c * (1 - k) + np.array([176, 200, 182.0]) * k
    return c + rng.normal(size=(N, N, 1)) * 1.3


if __name__ == "__main__":
    pasta = sys.argv[1]
    salvar(travertino(), f"{pasta}/travertino.webp", 60)
    salvar(verde_antigo(), f"{pasta}/verde-antigo.webp", 62)
