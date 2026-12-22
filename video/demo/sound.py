"""Soft background music and animation sounds, made from scratch (no samples, nothing downloaded).

Usage: python sound.py ../voice   (needs numpy; reads the chapter timing from index.html)
Writes ../voice/music.wav and ../voice/sfx.wav, each as long as the film.
"""
import json, pathlib, re, sys, wave
import numpy as np

HERE = pathlib.Path(__file__).parent
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else HERE / "../voice").resolve()
SR = 48000
CH = json.loads(re.search(r"const CH = (\[.*?\]);", (HERE / "index.html").read_text()).group(1))
END = CH[-1][0] + CH[-1][1]
N = int(END * SR) + SR
at = lambda c, s: CH[c][0] + s * CH[c][1] / CH[c][2]
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR


def save(name, x):
    x = x / max(1e-9, np.max(np.abs(x))) * 0.9
    y = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(OUT / name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())


def lowpass(x, cut):
    a = np.exp(-2 * np.pi * cut / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a) * x[i] + a * s; y[i] = s
    return y


# ---- music: a slow warm pad over four chords, a soft pulse, eight seconds a chord ----
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
chords = [[53, 60, 64, 69], [57, 60, 64, 67], [50, 57, 60, 65], [46, 53, 57, 62]]  # Fmaj7, Am7, Dm7, Bbmaj7
music = np.zeros(N)
bar = 8.0
k = 0
while k * bar < END + bar:
    notes = chords[k % 4]; s0 = int(k * bar * SR); L = int((bar + 2.5) * SR)
    if s0 >= N: break
    t = np.arange(L) / SR
    env = np.minimum(1, t / 2.2) * np.minimum(1, np.maximum(0, (bar + 2.5 - t) / 2.5))
    tone = np.zeros(L)
    for m in notes:
        f = hz(m)
        tone += np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t + 0.3) + 0.12 * np.sin(2 * np.pi * 3.01 * f * t)
    tone += 0.6 * np.sin(2 * np.pi * hz(notes[0] - 12) * t)
    seg = tone * env
    e = min(N, s0 + L); music[s0:e] += seg[: e - s0]
    # a quiet plucked pulse on the chord tones, every half second
    for j in range(16):
        p0 = s0 + int(j * 0.5 * SR); pl = int(0.6 * SR)
        if p0 + pl > N: break
        tt = np.arange(pl) / SR; f = hz(notes[[1, 2, 3, 2][j % 4]] + 12)
        music[p0:p0 + pl] += 0.22 * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 7)
    k += 1
# (the mix softens the top end with a low-pass filter)
fade = np.minimum(1, t_all / 3) * np.minimum(1, np.maximum(0, (END + 0.5 - t_all) / 4))
save("music.wav", music * fade)

# ---- sounds ----
sfx = np.zeros(N)
def put(x, a, gain):
    s0 = int(a * SR); e = min(N, s0 + len(x)); sfx[s0:e] += gain * x[: e - s0]
def whoosh(d=0.9):
    L = int(d * SR); t = np.arange(L) / SR; n = rng.standard_normal(L)
    env = np.sin(np.pi * t / d) ** 2
    lo = lowpass(n, 900) * env; hi = (n - lowpass(n, 2500)) * env * 0.25
    return lo + hi
def click():
    L = int(0.05 * SR); t = np.arange(L) / SR
    return np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 160) + 0.5 * rng.standard_normal(L) * np.exp(-t * 400)
def pop(f=520):
    L = int(0.18 * SR); t = np.arange(L) / SR
    return np.sin(2 * np.pi * f * t * (1 + 0.6 * np.exp(-t * 30))) * np.exp(-t * 22)
def ding(f=880):
    L = int(1.2 * SR); t = np.arange(L) / SR
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 3.5)
def tick():
    L = int(0.03 * SR); t = np.arange(L) / SR
    return np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 250)

# transitions between chapters (the floods and striped wipes)
put(whoosh(1.1), at(0, 27.4), 0.55)
for c in (2, 3, 4, 5, 6):
    put(whoosh(), CH[c][0] - 0.75, 0.5)
put(whoosh(0.8), at(2, 3.9), 0.35)          # the name lifts away
put(whoosh(0.7), at(2, 8.4), 0.4)           # zoom through the button
# cursor clicks
for c, s in [(2, 7.8), (3, 4.4), (3, 6.2), (3, 28.6), (3, 30.4), (3, 32.2), (4, 10.8)]:
    put(click(), at(c, s), 0.7)
# things landing
for i in range(3): put(pop(480 + 90 * i), at(1, 23.6 + i * 0.35 + 0.3), 0.5)   # gut-feeling chips
for i in range(3): put(pop(600 + 60 * i), at(3, 16.8 + i * 0.2 + 0.2), 0.4)    # hidden chips
for i in range(5): put(pop(520 + 50 * i), at(5, 24.3 + i * 0.3 + 0.2), 0.35)   # the five tools
put(ding(784), at(3, 11.4), 0.45)           # the lot lands
put(ding(659), at(0, 21.8), 0.35)           # "That's a huge gap."
put(ding(988), at(6, 12.6), 0.4)            # 93 in 100
put(ding(523), at(7, 1.4), 0.35)            # "Try both."
# the sample playing: a soft tick on each new day
t0, t1 = at(4, 11.2), at(4, 33.0)
for i in range(1, 31): put(tick(), t0 + i * (t1 - t0) / 30, 0.25)
save("sfx.wav", sfx)
print("music and sounds for", round(END, 2), "s")
