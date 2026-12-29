"""Compõe a trilha de fundo do telão e grava public/musica/trilha.mp3.

Precisa de: pip install mido numpy; fluidsynth, ffmpeg e o banco de sons FluidR3 (licença MIT).
Uso: python scripts/trilha.py [caminho do .sf2]

O arquivo tem 0,5 s antes e 0,5 s depois da volta, com a própria música continuando,
para a repetição não ter emenda (TRILHA em src/festa.js usa esses mesmos tempos).
"""
import random, subprocess, sys, tempfile, wave
from pathlib import Path
import mido
import numpy as np

SF2 = sys.argv[1] if len(sys.argv) > 1 else '/usr/share/sounds/sf2/FluidR3_GM.sf2'
SAIDA = Path(__file__).parent.parent / 'public/musica/trilha.mp3'
BPM, COMPASSOS, P = 124, 48, 120  # P: tiques por semicolcheia
random.seed(7)
VOLTA = COMPASSOS * 4 * 60 / BPM
ev = []  # (tique, canal, nota, força, duração)
def n(c, bar, passo, alt, dur, vel):
    t = int((bar * 16 + passo) * P)
    if c == 9 and passo % 2 == 1: t += 14  # balanço leve nas semicolcheias
    ev.append((t, c, alt, max(1, min(127, vel + random.randint(-5, 5))), max(20, int(dur * P * 0.92))))

BAIXO, GUIT, PIANO, METAIS, MARIMBA, CORDAS, SINO, BAT = 0, 1, 2, 3, 4, 5, 6, 9
#            programa, volume, posição, reverberação
CANAIS = {BAIXO: (36, 100, 64, 8), GUIT: (28, 72, 32, 20), PIANO: (0, 74, 88, 28), METAIS: (61, 88, 60, 45),
          MARIMBA: (12, 96, 78, 40), CORDAS: (48, 50, 64, 60), SINO: (9, 62, 44, 60), BAT: (0, 100, 64, 18)}
AC = {'C': (36, [60, 64, 67, 72]), 'Am': (33, [60, 64, 67, 69]), 'F': (29, [60, 65, 69, 72]), 'G': (31, [59, 62, 67, 71]),
      'Em': (28, [59, 64, 67, 71]), 'Dm': (38, [60, 62, 65, 69]), 'G7': (31, [59, 62, 65, 67])}
A = ['C', 'Am', 'F', 'G'] * 2
B = ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'G7']
FRASE_A = [[(0, 64, 3), (3, 67, 3), (6, 72, 3), (10, 69, 2), (12, 67, 4)], [(0, 76, 3), (3, 74, 3), (6, 72, 4), (12, 69, 2), (14, 72, 2)],
           [(0, 69, 3), (3, 72, 3), (6, 77, 3), (10, 76, 2), (12, 74, 4)], [(0, 74, 3), (3, 71, 3), (6, 67, 5), (12, 67, 2), (14, 69, 2)],
           [(0, 64, 3), (3, 67, 3), (6, 72, 3), (10, 69, 2), (12, 67, 4)], [(0, 76, 3), (3, 74, 3), (6, 76, 5), (12, 79, 4)],
           [(0, 77, 3), (3, 76, 3), (6, 74, 3), (10, 72, 2), (12, 69, 4)], [(0, 71, 3), (3, 74, 3), (6, 79, 7)]]
FRASE_B = [[(0, 69, 6), (6, 72, 6), (12, 77, 4)], [(0, 74, 10), (12, 71, 2), (14, 74, 2)], [(0, 76, 6), (6, 71, 6), (12, 67, 4)], [(0, 69, 10), (12, 72, 2), (14, 76, 2)],
           [(0, 77, 6), (6, 74, 6), (12, 69, 4)], [(0, 71, 6), (6, 74, 6), (12, 79, 4)], [(0, 76, 3), (3, 79, 3), (6, 84, 8)], [(0, 74, 2), (2, 74, 2), (6, 77, 2), (8, 74, 2), (10, 71, 4)]]

def bateria(b, cheia=True, virada=False):
    for s in (0, 4, 8, 12): n(9, b, s, 36, 1, 112)
    for s in (4, 12): n(9, b, s, 39, 1, 92); cheia and n(9, b, s, 38, 1, 96)
    for s in range(16): n(9, b, s, 70, 1, 62 if s % 4 == 2 else 40)
    for s in (2, 6, 10, 14): n(9, b, s, 46 if cheia else 42, 1, 66)
    if cheia:  # telecoteco de samba no tamborim e no agogô
        for s in (0, 3, 6, 8, 11, 14): n(9, b, s, 54, 1, 58)
        for s, a in ((0, 67), (3, 67), (6, 68), (10, 67), (12, 68)): n(9, b, s, a, 1, 46)
    if virada:
        for i, a in enumerate((50, 50, 48, 48, 47, 45, 43, 41)): n(9, b, 8 + i, a, 1, 84 + i * 4)
def baixo(b, ac):
    r = AC[ac][0]
    if r < 31: r += 12
    for s, d, o, v in ((0, 2, 0, 108), (3, 1, 0, 84), (4, 1, 12, 96), (6, 2, 0, 98), (8, 1, 0, 88), (10, 1, 12, 98), (11, 1, 7, 84), (14, 2, 12, 94)): n(BAIXO, b, s, r + o, d, v)
def guitarra(b, ac):
    for s in (2, 3, 6, 9, 10, 13, 14):
        for a in AC[ac][1][1:]: n(GUIT, b, s, a, 0.7, 74 if s % 4 == 2 else 58)
def piano(b, ac):
    for s, d in ((0, 2), (3, 2), (6, 3), (10, 2), (13, 2)):
        for a in AC[ac][1]: n(PIANO, b, s, a, d, 76)
def cordas(b, ac):
    for a in AC[ac][1][1:]: n(CORDAS, b, 0, a + 12, 16, 64)
def frase(c, b, l, sobe=0, vel=98, terca=None):
    for s, a, d in l:
        n(c, b, s, a + sobe, d, vel)
        if terca:  # segunda voz: a nota do acorde logo abaixo
            abaixo = [x + o for x in terca for o in (-24, -12, 0, 12) if 3 <= a - (x + o) <= 9]
            if abaixo: n(c, b, s, max(abaixo) + sobe, d, vel - 16)
def ataque(b, ac, passos=(0, 3, 6)):
    for s in passos:
        for a in AC[ac][1]: n(METAIS, b, s, a, 1.4, 104)

for i in range(8):  # abertura: o balanço entra e os metais chamam
    b, c = i, A[i]; bateria(b, i >= 4, i == 7); baixo(b, c); guitarra(b, c)
    if i >= 4: piano(b, c)
    if i % 4 == 3: ataque(b, c, (6, 9, 12))
for v, base in enumerate((8, 16)):  # tema: marimba, depois com os metais
    for i in range(8):
        b, c = base + i, A[i]; bateria(b, True, i == 7); baixo(b, c); guitarra(b, c); piano(b, c)
        frase(MARIMBA, b, FRASE_A[i], 12, 100)
        if v: frase(METAIS, b, FRASE_A[i], 0, 92, AC[c][1]); cordas(b, c)
        elif i % 2: ataque(b, c, (11, 14))
for i in range(8):  # segunda parte: metais cantam, sininho responde
    b, c = 24 + i, B[i]; bateria(b, True, i == 7); baixo(b, c); guitarra(b, c); piano(b, c); cordas(b, c)
    frase(METAIS, b, FRASE_B[i], 0, 100, AC[c][1])
    if i < 7:
        for s, k in ((8, 0), (10, 1), (12, 2), (14, 3)): n(SINO, b, s, AC[c][1][k] + 12, 2, 70)
for i in range(8):  # respiro: palmas, percussão e cuíca
    b, c = 32 + i, A[i]; bateria(b, i >= 4, i == 7)
    for s, a in ((0, 64), (3, 63), (4, 62), (6, 63), (8, 64), (10, 62), (11, 63), (14, 63)): n(9, b, s, a, 1, 78)
    for s, a in ((2, 78), (5, 79), (7, 78), (12, 79)): n(9, b, s, a, 1, 66)
    baixo(b, c)
    if i >= 4: guitarra(b, c); frase(MARIMBA, b, [(s, AC[c][1][k % 4] + 12, 1) for k, s in enumerate((0, 2, 3, 6, 8, 10, 11, 14))], 0, 74 + i * 3)
for i in range(8):  # tema final, com tudo
    b, c = 40 + i, A[i]; bateria(b, True, i == 7); baixo(b, c); guitarra(b, c); piano(b, c); cordas(b, c)
    frase(METAIS, b, FRASE_A[i], 0, 104, AC[c][1]); frase(MARIMBA, b, FRASE_A[i], 12, 96); frase(SINO, b, FRASE_A[i], 12, 60)
for b in (8, 16, 24, 40): n(9, b, 0, 49, 8, 92)

with tempfile.TemporaryDirectory() as d:
    mid = mido.MidiFile(ticks_per_beat=P * 4); tr = mido.MidiTrack(); mid.tracks.append(tr)
    msgs = [(0, 0, mido.MetaMessage('set_tempo', tempo=round(60e6 / BPM)))]
    for c, (prog, vol, pan, rev) in CANAIS.items():
        msgs.append((0, 1, mido.Message('program_change', channel=c, program=prog)))
        for cc, x in ((7, vol), (10, pan), (91, rev)): msgs.append((0, 1, mido.Message('control_change', channel=c, control=cc, value=x)))
    for volta in range(3):
        for t, c, a, v, dur in ev:
            t += volta * COMPASSOS * 16 * P
            msgs += [(t, 3, mido.Message('note_on', channel=c, note=a, velocity=v)), (t + dur, 2, mido.Message('note_off', channel=c, note=a))]
    ja = 0
    for t, _, m in sorted(msgs, key=lambda x: x[:2]): tr.append(m.copy(time=t - ja)); ja = t
    mid.save(f'{d}/t.mid')
    subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.5', '-r', '44100', '-o', 'synth.chorus.active=0', '-F', f'{d}/t.wav', SF2, f'{d}/t.mid'], check=True)
    with wave.open(f'{d}/t.wav') as w: x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768
    ini = round((VOLTA - 0.5) * 44100); x = x[ini:ini + round((VOLTA + 1) * 44100)]
    x = np.tanh(x / np.sqrt((x ** 2).mean()) * 0.17 * 1.1) / 1.1  # volume final, com os picos arredondados
    # o fim passa, em 50 ms, a ser igual ao começo: quem volta não dá estalo
    v, m = round(VOLTA * 44100), 22050; de = v + m - 2205; q = np.minimum(1, np.arange(len(x) - de) / 2205)[:, None]
    x[de:] = x[de:] * (1 - q) + x[de - v:len(x) - v] * q
    with wave.open(f'{d}/f.wav', 'w') as w: w.setparams((2, 2, 44100, 0, 'NONE', '')); w.writeframes((x * 32767).astype('<i2').tobytes())
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/f.wav', '-af', 'highpass=f=35', '-b:a', '96k', str(SAIDA)], check=True)
print(f'{SAIDA}: volta de {VOLTA:.4f} s')
