"""Reconstrói os tempos de scenes.ts a partir da duração real dos clips de voz.

Uso: python3 scripts/retime.py
Lê public/audio/voz/NN.mp3 e reescreve os tempos em scenes.ts: a voz encadeia com
pausas curtas e os outros eventos (comentários, glitches, revelação, ecrã final)
acompanham proporcionalmente.
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src/videos/fora-de-jogo-revelacao/scenes.ts"
VOZ = ROOT / "public/audio/voz"

# Pausas por cena (segundos): antes da 1.ª frase, entre frases, depois da última.
PLAN = [
    {"caps": [1], "lead": 0.8, "gaps": [], "tail": 0.9},
    {"caps": [2, 3, 4], "lead": 0.4, "gaps": [0.35, 0.35], "tail": 0.6},
    {"caps": [5, 6, 7], "lead": 0.3, "gaps": [0.3, 0.8], "tail": 0.5},
    {"caps": [8, 9], "lead": 0.8, "gaps": [0.5], "tail": 0.6},
    {"caps": [10, 11, 12], "lead": 0.3, "gaps": [1.0, 0.4], "tail": 0.8},
    {"caps": [13, 14, 15, 16], "lead": 0.3, "gaps": [0.15, 0.35, 0.35], "tail": 0.6},
    {"caps": [17, 18, 19], "lead": 0.3, "gaps": [0.4, 0.8], "tail": 1.8},
]
MIN_CAPTION = 1.5


def dur(i):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", str(VOZ / f"{i:02d}.mp3")], capture_output=True, text=True)
    return float(out.stdout.strip())


src = DATA.read_text()
cap_re = re.compile(r'(text:\s*"[^"]*",\s*start:\s*)([\d.]+)(,\s*end:\s*)([\d.]+)')
old_caps = [(float(m.group(2)), float(m.group(4))) for m in cap_re.finditer(src)]
assert len(old_caps) == 19, len(old_caps)
old_scene = [(float(a), float(b)) for a, b in re.findall(r'type: "[a-z-]+",\s*start: ([\d.]+),\s*end: ([\d.]+)', src)]
assert len(old_scene) == 7, old_scene

# Nova linha do tempo.
new_caps, new_scene, anchors = [None] * 19, [], []
t = 0.0
for k, sc in enumerate(PLAN):
    s0 = t
    anchors.append((old_scene[k][0], s0))
    t += sc["lead"]
    for j, ci in enumerate(sc["caps"]):
        d = dur(ci)
        anchors.append((old_caps[ci - 1][0], t))
        new_caps[ci - 1] = [t, t + d]
        t += d + (sc["gaps"][j] if j < len(sc["gaps"]) else sc["tail"])
    new_scene.append((s0, t))
anchors.append((old_scene[-1][1], t))
total = round(t * 30) / 30
new_scene[-1] = (new_scene[-1][0], total)

# Fim de cada legenda: voz + 0,25 s, no mínimo 1,5 s, sem tocar na seguinte.
for i, (a, b) in enumerate(new_caps):
    nxt = new_caps[i + 1][0] if i + 1 < 19 else total
    end = max(b + 0.25, a + MIN_CAPTION)
    new_caps[i][1] = min(end, nxt)
    if new_caps[i][1] - a < MIN_CAPTION - 1e-6:
        sys.exit(f"Legenda {i+1} fica com menos de 1,5 s; aumenta a pausa a seguir a ela no PLAN.")

anchors.sort()


def remap(x):
    for (o0, n0), (o1, n1) in zip(anchors, anchors[1:]):
        if o0 <= x <= o1:
            return n0 if o1 == o0 else n0 + (x - o0) * (n1 - n0) / (o1 - o0)
    return anchors[-1][1]


r = lambda v: f"{round(v, 2):g}"
it = iter(new_caps)
src = cap_re.sub(lambda m: f"{m.group(1)}{r((c := next(it))[0])}{m.group(3)}{r(c[1])}", src)
sc_it = iter(new_scene)
src = re.sub(r'(type: "[a-z-]+",\s*start: )([\d.]+)(,\s*end: )([\d.]+)',
             lambda m: f"{m.group(1)}{r((s := next(sc_it))[0])}{m.group(3)}{r(s[1])}", src)
src = re.sub(r'(\b(?:at|initialsAt|wordAt|vanishAt|cardAt):\s*)([\d.]+)', lambda m: m.group(1) + r(remap(float(m.group(2)))), src)


def remap_list(name, s):
    m = re.search(rf"(export const {name} = \[)([^\]]*)(\];)", s, re.S)
    nums = [float(x) for x in re.findall(r"[\d.]+", re.sub(r"//[^\n]*", "", m.group(2)))]
    body = ", ".join(r(remap(x)) for x in nums)
    return s[:m.start()] + f"{m.group(1)}\n  {body},\n{m.group(3)}" + s[m.end():]


# As iniciais só se juntam depois de a voz dizer o nome completo (legenda 10).
src = re.sub(r"(initialsAt:\s*)([\d.]+)", lambda m: m.group(1) + r(new_caps[9][1]), src)
src = remap_list("glitchBursts", src)
src = remap_list("glitchCuts", src)
src = re.sub(r"durationInSeconds: [\d.]+", f"durationInSeconds: {r(total)}", src)
DATA.write_text(src)
print(f"Duração nova: {total:.2f} s")
for i, (a, b) in enumerate(new_caps, 1):
    print(f"{i:02d} {a:6.2f} → {b:6.2f}")
