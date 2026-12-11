"""Life of a Puck #2 – six 10 s styles (freezer music box, purple lab synth, comic brass, 8-bit chip, arena organ, lounge jazz). Based on make_cup_ep_music.py.
Pilot 'ZAM LOST THE STANLEY CUP!' style teaser music: ONE melody (120 BPM, C major, C-Am-F-G) that is re-orchestrated
at every style cut – synth-pop arena, rewind tape, 1890s music box, newsreel brass march, cartoon xylophone + tuba,
60s twang organ, 80s anime synth (VHS warble), full finale stab. Dead silence before 'Oops.' then a sad 'bwomp'.
All synthesised with numpy (no samples)."""
import numpy as np, subprocess, wave, os, json, sys
CFG = json.load(open(sys.argv[1]))
SR = 44100; B = 0.5; BAR = 2.0; END = float(CFG["end"])
N = int(SR * END); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
# section starts (s) -> style
SECT = [tuple(x) for x in CFG["sect"]]
STOPS = CFG.get("stops", [])
FIN = CFG.get("fin", -1); BWOMP = CFG.get("bwomp", -1)
YEARS = CFG.get("years", [])
REW = CFG.get("rewind", [])
def stopped(t): return any(a <= t < b for a, b in STOPS)
def style_at(t):
    s = SECT[0][1]
    for a, n in SECT:
        if t >= a: s = n
    return s
def add(sig, t, pan=0.0, g=1.0):
    i = int(t * SR)
    if i >= N: return
    j = min(N, i + len(sig)); s = sig[: j - i] * g
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def env(n, a=0.004, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, k):
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def tt(dur): n = int(dur * SR); return n, np.arange(n) / SR
def tail(n, r=0.02): return np.minimum(1, (n - np.arange(n)) / (r * SR))
def saw(ph): return 2 * (ph % 1) - 1
# --- instruments ---
def pluck(m, d):  # synth-pop pluck
    n, t = tt(d); ph = hz(m) * t; x = saw(ph) * 0.5 + saw(ph * 1.005) * 0.5
    return lp(x, 0.25) * env(n, 0.003, 0.18) * 0.22
def mbox(m, d):  # music box
    n, t = tt(d * 2); f = hz(m + 12)
    x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 4.2 * t) * np.exp(-t / 0.05)
    return x * env(n, 0.001, 0.5) * 0.2
def brass(m, d):
    n, t = tt(d); f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 6 * t) * np.minimum(1, t / 0.15))
    ph = np.cumsum(f) / SR; x = saw(ph)
    return lp(x, 0.18) * np.minimum(1, t / 0.03) * tail(n) * 0.22
def xylo(m, d):
    n, t = tt(0.4); f = hz(m + 12); x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 3.9 * t)
    return x * env(n, 0.0005, 0.09) * 0.32
def organ(m, d):  # twangy tremolo organ
    n, t = tt(d); f = hz(m); x = np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + np.sin(4 * np.pi * f * t) * 0.3
    return lp(x, 0.2) * (0.75 + 0.25 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, t / 0.01) * tail(n) * 0.2
def synth(m, d):  # 80s anime lead w/ VHS warble
    n, t = tt(d); f = hz(m) * (1 + 0.008 * np.sin(2 * np.pi * 0.9 * t) + 0.004 * np.sin(2 * np.pi * 5.5 * t))
    ph = np.cumsum(f) / SR; x = saw(ph) * 0.5 + saw(ph * 1.008) * 0.5 + 0.4 * np.sign(np.sin(np.pi * ph))
    return lp(x, 0.18) * np.minimum(1, t / 0.02) * tail(n, 0.05) * 0.17
def chip(m, d):  # 8-bit square lead
    n, t = tt(d); f = hz(m); x = np.sign(np.sin(2 * np.pi * f * t + 0.6)) * 0.5 + np.sign(np.sin(2 * np.pi * f * 2 * t)) * 0.15
    return x * np.minimum(1, t / 0.002) * tail(n, 0.01) * 0.12
def rhodes(m, d):  # soft electric piano
    n, t = tt(d * 1.6); f = hz(m - 12)
    x = np.sin(2 * np.pi * f * t + 0.8 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.3))
    return x * env(n, 0.003, 0.7) * (0.9 + 0.1 * np.sin(2 * np.pi * 4 * t)) * 0.22
def kick(g=1.0):
    n, t = tt(0.25); f = 50 + 120 * np.exp(-t / 0.03); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.12) * 0.6 * g
def snare(g=1.0, d=0.08):
    n, t = tt(0.2); x = rng.standard_normal(n); x = x - lp(x, 0.3); return x * env(n, 0.001, d) * 0.22 * g
def hat(g=1.0):
    n, t = tt(0.05); x = rng.standard_normal(n); x = x - lp(x, 0.7); return x * env(n, 0.001, 0.015) * 0.15 * g
def bass(m, d, kind="sine"):
    n, t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) + (0.5 * saw(f * t) if kind == "saw" else 0.35 * np.sin(4 * np.pi * f * t))
    return lp(x, 0.08) * np.minimum(1, t / 0.01) * tail(n) * 0.35
def pad(ms, d):
    n, t = tt(d); x = sum(saw(hz(m) * t) + saw(hz(m) * 1.006 * t) for m in ms)
    return lp(x, 0.05) * np.minimum(1, t / 0.3) * tail(n, 0.2) * 0.05
def block():
    n, t = tt(0.08); return np.sin(2 * np.pi * 1200 * t) * env(n, 0.0005, 0.018) * 0.3
LEAD = {"chip": chip, "lounge": rhodes, "gameshow": pluck, "arena": pluck, "musicbox": mbox, "brass": brass, "toon": xylo, "twang": organ, "anime": synth, "finale": brass}
CH = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62])]
MEL = [[(0, 72, .5), (.5, 76, .5), (1, 79, 1), (2, 77, .5), (2.5, 76, .5), (3, 74, 1)],
       [(0, 72, .5), (.5, 76, .5), (1, 81, 1), (2, 79, .75), (2.75, 76, .25), (3, 72, 1)],
       [(0, 77, .5), (.5, 81, .5), (1, 84, 1), (2, 81, .5), (2.5, 77, .5), (3, 76, 1)],
       [(0, 79, .75), (.75, 77, .25), (1, 74, .5), (1.5, 71, .5), (2, 74, 1), (3, 79, 1)]]
nbars = int(END / BAR)
for bar in range(nbars):
    t0 = bar * BAR; root, chord = CH[bar % 4]
    for (bt, m, ln) in MEL[bar % 4]:
        ts = t0 + bt * B; st = style_at(ts)
        if stopped(ts) or st == "rewind": continue
        if st == "finale" and FIN >= 0 and FIN <= ts < FIN + 0.9: continue  # stab first
        add(LEAD[st](m, ln * B * 0.95), ts, 0.1)
    for b in range(4):
        tb = t0 + b * B; st = style_at(tb)
        if stopped(tb) or st == "rewind": continue
        if st == "arena":
            add(kick(), tb); add(hat(), tb + B / 2, 0.3)
            if b % 2: add(snare(1.1), tb)
            add(bass(root - 12, B * 0.45, "saw"), tb + B / 2)
        elif st == "musicbox":
            if b % 2 == 0: add(mbox(root, B), tb, -0.3, 0.6)
            add(kick(0.6), tb); add(hat(0.8), tb + B / 2)
        elif st == "brass":
            add(bass(root - 12 + (7 if b % 2 else 0), B * 0.8), tb); add(kick(0.7), tb); add(snare(0.8, 0.04), tb, 0.2); add(snare(0.5, 0.03), tb + B * 0.75, 0.2)
            if b % 2: add(brass(chord[1], B * 0.4), tb, -0.3, 0.6)
        elif st == "toon":
            add(bass(root - 12 + (7 if b % 2 else 0), B * 0.6), tb); add(block(), tb + (B / 2 if b % 2 else 0), -0.4); add(kick(0.8), tb)
            if b % 2: add(snare(0.9), tb)
        elif st == "twang":
            add(bass(root - 12, B * 0.4), tb); add(hat(1.2), tb + B / 2); add(kick(0.9), tb); add(snare(1.0), tb) if b % 2 else None
        elif st == "gameshow":
            add(kick(0.9), tb); add(bass(root - 12 + (7 if b % 2 else 0), B * 0.45), tb); add(block(), tb + B / 2, 0.4)
            if b % 2: add(snare(1.3, 0.05), tb); add(snare(1.0, 0.05), tb + 0.06)
        elif st == "anime":
            add(kick(0.9), tb); add(bass(root - 12, B * 0.45, "saw"), tb); add(bass(root, B * 0.4, "saw"), tb + B / 2, 0, 0.6)
            if b % 2: add(snare(1.3, 0.18), tb)
            if b == 0: add(pad(chord, BAR), tb, 0, 1.0)
        elif st == "chip":
            add(chip(root - 12, B * 0.25) * 1.4, tb); add(chip(root - 5, B * 0.25) * 1.2, tb + B / 2)
            n2, t2 = tt(0.06); add(rng.standard_normal(n2) * env(n2, 0.001, 0.02) * 0.2 * (1.4 if b % 2 else 0.6), tb)
        elif st == "lounge":
            add(bass(root - 12 + [0, 4, 7, 9][b], B * 0.8), tb, 0, 0.8)
            n2, t2 = tt(0.25); add(lp(rng.standard_normal(n2), 0.4) * env(n2, 0.02, 0.08) * 0.08, tb + B * 0.66, 0.3)
            if b % 2: add(snare(0.4, 0.15), tb, 0.2)
            if b == 0: add(pad(chord, BAR) * 0.6, tb)
        elif st == "finale" and not (FIN <= tb < FIN + 0.9):
            add(kick(), tb); add(snare(1.0) if b % 2 else hat(), tb); add(bass(root - 12, B * 0.45, "saw"), tb)
for r0, r1 in REW:
    n, t = tt(r1 - r0); f = 600 * np.exp(-t / 0.4) + 40; add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 1.0) * 0.15, r0)
    rev = pad([60, 64, 67, 72], max(0.4, r1 - r0 - 0.2)) * 3; add(rev[::-1], r0 + 0.1, 0, 0.8)
for y in YEARS:
    for m in [60, 64, 67, 72]: add(brass(m, 0.35), y, 0, 0.55)
    add(kick(1.2), y); add(snare(1.2, 0.12), y)
if FIN >= 0:
    for m in [48, 60, 64, 67, 72, 76]: add(brass(m, 0.8), FIN, 0, 0.9)
    add(kick(1.3), FIN); add(snare(1.4, 0.3), FIN)
if BWOMP >= 0:
    for i, m in enumerate([55, 54]): add(brass(m, 0.45 if i == 0 else 0.9) * 1.3, BWOMP + i * 0.45, 0)
mix = np.stack([L, R], 1); mix /= np.abs(mix).max() * 1.05
fade = int(0.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
def wav(path, x):
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
os.makedirs("temp", exist_ok=True); wav("temp/cup_music_tmp.wav", mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "temp/cup_music_tmp.wav", "-af", "loudnorm=I=-16:TP=-1.5", "-b:a", "192k", CFG["out"]], check=True)
print("ok")
