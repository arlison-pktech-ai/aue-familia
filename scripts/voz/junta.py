"""Junta as falas gravadas num arquivo só para o telão.

Lê scripts/voz/falas.tsv (chave, tabulação, texto) e um mp3 por chave na pasta indicada, tira o silêncio
das pontas, iguala o volume e grava public/voz/narracao.mp3 e src/voz.js, com o começo e a duração de cada fala.

Uso: python3 scripts/voz/junta.py PASTA_DOS_MP3   (precisa de ffmpeg e numpy)
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).parent.parent.parent
TAXA, FOLGA = 44100, 0.12
PASTA = Path(sys.argv[1])


def le(arq):
    bruto = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(arq), '-ac', '1', '-ar', str(TAXA), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(bruto, np.float32).copy()


def apara(x):
    """Corta o silêncio das pontas, com uma beirada para não comer consoante."""
    q = TAXA // 100
    nivel = np.sqrt((x[:len(x) // q * q].reshape(-1, q) ** 2).mean(1))
    voz = np.flatnonzero(nivel > max(0.0015, nivel.max() * 0.012))
    if not len(voz):
        raise SystemExit('fala muda')
    x = x[max(0, voz[0] - 3) * q:(voz[-1] + 8) * q]
    b = min(len(x) // 4, int(0.008 * TAXA))
    x[:b] *= np.linspace(0, 1, b)
    x[-b:] *= np.linspace(1, 0, b)
    forte = nivel[nivel > nivel.max() * 0.2]
    ganho = 0.17 / np.sqrt((forte ** 2).mean())
    return np.clip(x * min(ganho, 0.85 / np.abs(x).max()), -1, 1)


falas = [l.split('\t')[0] for l in (RAIZ / 'scripts/voz/falas.tsv').read_text().splitlines() if l.strip()]
faltam = [k for k in falas if not (PASTA / f'{k}.mp3').exists()]
if faltam:
    print('sem gravação:', *faltam)
mapa, fita, t = {}, [np.zeros(int(FOLGA * TAXA), np.float32)], FOLGA
for k in falas:
    if k in faltam:
        continue
    x = apara(le(PASTA / f'{k}.mp3'))
    mapa[k] = [round(t, 3), round(len(x) / TAXA, 3)]
    fita += [x.astype(np.float32), np.zeros(int(FOLGA * TAXA), np.float32)]
    t = sum(map(len, fita)) / TAXA
saida = RAIZ / 'public/voz/narracao.mp3'
saida.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(TAXA), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '56k', str(saida)], input=np.concatenate(fita).tobytes(), check=True)
(RAIZ / 'src/voz.js').write_text('// Onde começa e quanto dura cada fala dentro do arquivo da narração, em segundos. Gerado por scripts/voz/junta.py; sem falas, o telão não narra.\n'
                                 f"export const VOZ = {{ url: '/voz/narracao.mp3', t: {json.dumps(mapa, separators=(',', ':'))} }};\n")
print(f'{len(mapa)} falas, {t:.0f} s, {saida.stat().st_size // 1024} KB')
