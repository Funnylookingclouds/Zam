"""WHY…? #2 'Why do players change every 40 seconds?' – high-energy arena score, 150 BPM, D minor.
ONE original riff (Dm-Bb-C-A) re-orchestrated per block: arena rock -> drum&bass sprint (power-down when Pucky
runs out of gas) -> heartbeat clock -> bench-door funk -> ragtime piano -> gold lounge -> stadium anthem.
All synthesised with numpy (no samples). Usage: python3 make_why_shifts_music.py cfg.json"""
import numpy as np, subprocess, wave, os, json, sys
CFG = json.load(open(sys.argv[1]))
SR = 44100; B = 0.4; BAR = 4 * B; END = float(CFG["end"])
N = int(SR * END); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)
SECT = [tuple(x) for x in CFG["sect"]]
STOPS = CFG.get("stops", [])
POWERDOWN = CFG.get("powerdown", -1)
RISERS = CFG.get("risers", [])
HITS = CFG.get("hits", [])
def stopped(t): return any(a <= t < b for a, b in STOPS) or (POWERDOWN >= 0 and POWERDOWN <= t < CFG.get("powerdown_end", POWERDOWN))
def style_at(t):
    s = SECT[0][1]
    for a, n in SECT:
        if t >= a: s = n
    return s
def add(sig, t, pan=0.0, g=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    j = min(N, i + len(sig)); s = sig[: j - i] * g
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def env(n, a=0.004, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, k):
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def tt(dur): n = max(1, int(dur * SR)); return n, np.arange(n) / SR
def tail(n, r=0.02): return np.minimum(1, (n - np.arange(n)) / (r * SR))
def saw(ph): return 2 * (ph % 1) - 1
def noise(n): return rng.standard_normal(n)
# ---------------- instruments
def dlead(m, d):  # distorted synth-guitar lead
    n, t = tt(d); f = hz(m) * (1 + 0.01 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.2))
    ph = np.cumsum(f) / SR; x = np.tanh(3.5 * (saw(ph) + saw(ph * 1.004)))
    return lp(x, 0.22) * np.minimum(1, t / 0.005) * tail(n, 0.03) * 0.11
def power(root, d, mute=True):  # power chord (root, 5th, octave), palm muted
    n, t = tt(d); x = sum(saw(hz(m) * t) + saw(hz(m) * 1.003 * t) for m in (root, root + 7, root + 12))
    x = np.tanh(2.8 * x); return lp(x, 0.12 if mute else 0.3) * env(n, 0.002, 0.09 if mute else 0.6) * 0.09
def reese(m, d):
    n, t = tt(d); f = hz(m); x = saw(f * t) + saw(f * 1.012 * t) + 0.6 * np.sin(2 * np.pi * f / 2 * t)
    return lp(np.tanh(1.5 * x), 0.06) * np.minimum(1, t / 0.005) * tail(n) * 0.3
def pluck(m, d):
    n, t = tt(d); ph = hz(m) * t; x = saw(ph) * 0.5 + saw(ph * 1.006) * 0.5
    return lp(x, 0.3) * env(n, 0.002, 0.12) * 0.16
def brass(m, d):
    n, t = tt(d); f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 6 * t) * np.minimum(1, t / 0.15))
    ph = np.cumsum(f) / SR; x = saw(ph) + 0.5 * saw(ph * 2.002)
    return lp(x, 0.2) * np.minimum(1, t / 0.02) * tail(n) * 0.16
def clav(m, d):
    n, t = tt(min(d, 0.25)); f = hz(m); x = np.sign(np.sin(2 * np.pi * f * t)) * 0.6 + saw(f * 2 * t) * 0.3
    return lp(x, 0.35) * env(n, 0.001, 0.07) * 0.12
def slap(m, d):
    n, t = tt(d); f = hz(m); x = np.sin(2 * np.pi * f * t) + 0.6 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.03) + 0.3 * saw(f * t) * np.exp(-t / 0.02)
    return x * env(n, 0.001, 0.18) * 0.32
def piano(m, d):  # honky-tonk upright (two detuned strings + hammer)
    n, t = tt(max(d, 0.35) * 1.4); f = hz(m)
    x = sum(np.sin(2 * np.pi * f * k * dt * t) / k for k in (1, 2, 3) for dt in (1.0, 1.004))
    x += noise(n) * np.exp(-t / 0.004) * 0.3
    return x * env(n, 0.001, 0.35) * 0.14
def rhodes(m, d):
    n, t = tt(d * 1.6); f = hz(m - 12)
    x = np.sin(2 * np.pi * f * t + 0.8 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.3))
    return x * env(n, 0.003, 0.7) * (0.9 + 0.1 * np.sin(2 * np.pi * 4 * t)) * 0.2
def organ(m, d):  # stadium organ (drawbars)
    n, t = tt(d); f = hz(m); x = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in ((0.5, 0.5), (1, 1), (2, 0.6), (3, 0.35), (4, 0.25)))
    return x * (0.85 + 0.15 * np.sin(2 * np.pi * 6.5 * t)) * np.minimum(1, t / 0.008) * tail(n) * 0.09
def kick(g=1.0):
    n, t = tt(0.28); f = 48 + 140 * np.exp(-t / 0.025); x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return np.tanh(1.6 * x) * env(n, 0.001, 0.13) * 0.62 * g
def snare(g=1.0, d=0.1):
    n, t = tt(0.25); x = noise(n); x = x - lp(x, 0.25); x += np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.03) * 1.2
    return x * env(n, 0.001, d) * 0.2 * g
def hat(g=1.0, d=0.015):
    n, t = tt(0.08); x = noise(n); x = x - lp(x, 0.75); return x * env(n, 0.001, d) * 0.13 * g
def crash(g=1.0):
    n, t = tt(1.6); x = noise(n); x = x - lp(x, 0.5); return x * env(n, 0.002, 0.5) * 0.1 * g
def clap(g=1.0):
    n, t = tt(0.25); x = noise(n); x = lp(x - lp(x, 0.2), 0.6)
    e = sum(np.exp(-np.maximum(0, t - o) / 0.012) * (t >= o) for o in (0, 0.011, 0.022)) + np.exp(-t / 0.12) * 0.5
    return x * e * 0.16 * g
def heart(g=1.0):
    n, t = tt(0.2); f = 40 + 50 * np.exp(-t / 0.03); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.004, 0.08) * 0.75 * g
def tick(g=1.0):
    n, t = tt(0.04); return np.sin(2 * np.pi * 3200 * t) * env(n, 0.0003, 0.006) * 0.22 * g
def brush(g=1.0):
    n, t = tt(0.25); return lp(noise(n), 0.4) * env(n, 0.02, 0.08) * 0.08 * g
def bass(m, d):
    n, t = tt(d); f = hz(m); x = np.sin(2 * np.pi * f * t) + 0.4 * saw(f * t)
    return lp(x, 0.09) * np.minimum(1, t / 0.006) * tail(n) * 0.34
# ---------------- original riff (D minor): Dm  Bb  C  A
CH = [(38, [62, 65, 69]), (34, [58, 62, 65]), (36, [60, 64, 67]), (33, [57, 61, 64])]
MEL = [[(0, 74, .5), (.5, 74, .5), (1, 77, .5), (1.5, 74, .5), (2, 81, 1), (3, 79, .5), (3.5, 77, .5)],
       [(0, 77, .5), (.5, 74, .5), (1, 70, 1), (2, 74, .5), (2.5, 77, .5), (3, 79, 1)],
       [(0, 79, .5), (.5, 79, .5), (1, 84, .5), (1.5, 79, .5), (2, 76, 1), (3, 72, .5), (3.5, 76, .5)],
       [(0, 73, .75), (.75, 76, .25), (1, 81, 1), (2, 79, .5), (2.5, 76, .5), (3, 73, 1)]]
LEAD = {"rock": dlead, "dnb": dlead, "heart": pluck, "funk": brass, "rag": piano, "lounge": rhodes, "anthem": organ}
nbars = int(END / BAR) + 1
for bar in range(nbars):
    t0 = bar * BAR; root, chord = CH[bar % 4]
    for (bt, m, ln) in MEL[bar % 4]:
        ts = t0 + bt * B; st = style_at(ts)
        if stopped(ts) or ts >= END: continue
        if st == "heart" and bt % 1: continue  # sparse lead
        if st == "rag":
            sw = 0.12 * B if (bt % 1) else 0  # swung 8ths
            add(piano(m, ln * B), ts + sw, 0.15); continue
        if st == "anthem": add(dlead(m, ln * B * 0.95), ts, -0.15, 0.8)
        add(LEAD[st](m, ln * B * 0.95), ts, 0.1)
    for b in range(4):
        tb = t0 + b * B; st = style_at(tb)
        if stopped(tb) or tb >= END: continue
        if st in ("rock", "anthem"):
            add(kick(), tb) if b in (0, 2) else add(snare(1.2), tb)
            if b == 1: add(kick(0.7), tb + B / 2)
            add(hat(1.0), tb, 0.3); add(hat(0.7), tb + B / 2, 0.3)
            for e in (0, 0.5): add(power(root, B * 0.45, mute=True), tb + e * B, -0.35); add(power(root, B * 0.45, mute=True), tb + e * B, 0.35, 0.8)
            add(bass(root, B * 0.45), tb); add(bass(root, B * 0.45), tb + B / 2)
            if b == 0 and bar % 2 == 0: add(crash(1.0), tb, 0.2)
            if st == "anthem":
                if b in (1, 3): add(clap(1.3), tb, -0.2); add(clap(1.0), tb, 0.2)
                if b == 0: add(organ(chord[0], BAR * 0.95), tb, 0, 0.5); add(organ(chord[2], BAR * 0.95), tb, 0, 0.4)
        elif st == "dnb":  # breakbeat on 16ths, double time feel
            q = B / 4; pat = {0: "k", 4: "s", 10: "k", 12: "s", 14: "g"}
            for s16 in range(4):
                idx = (b * 4 + s16) % 16; ts = tb + s16 * q
                add(hat(0.9 if s16 % 2 else 0.6, 0.01), ts, 0.35)
                p = pat.get(idx % 16 if b % 2 == 0 else (idx + 8) % 16)
                if p == "k": add(kick(1.1), ts)
                if p == "s": add(snare(1.3, 0.09), ts)
                if p == "g": add(snare(0.5, 0.04), ts)
            add(reese(root - 12, B * 0.9), tb)
            if b == 0: add(crash(0.6), tb)
        elif st == "heart":
            add(heart(1.0), tb); add(heart(0.7), tb + 0.17) if b % 2 == 0 else None
            add(tick(1.0 if b % 2 else 0.7), tb, 0.4)
            for s16 in range(4): add(pluck(chord[(b * 4 + s16) % 3] + 12, B / 4), tb + s16 * B / 4, -0.3, 0.7)
            add(bass(root, B * 0.9), tb, 0, 0.6)
        elif st == "funk":
            q = B / 4
            add(kick(1.0), tb) if b in (0, 2) else add(snare(1.1, 0.07), tb)
            add(kick(0.6), tb + 3 * q) if b == 1 else None
            for s16 in range(4): add(hat(0.5 + 0.4 * (s16 % 2), 0.008), tb + s16 * q, 0.3)
            for s16, dm in ((0, 0), (3, 12), (2, 7)) if b % 2 == 0 else ((0, 0), (2, 10), (3, 12)):
                add(slap(root - 12 + dm + 24 - 12, q * 1.5), tb + s16 * q, -0.1)
            if b in (1, 3): add(brass(chord[1] + 12, q * 1.6), tb + q * 2, 0.25); add(brass(chord[2] + 12, q * 1.6), tb + q * 2, -0.25)
            add(clav(chord[0] + 12, q), tb + q, 0.4); add(clav(chord[1] + 12, q), tb + 3 * q, 0.4)
        elif st == "rag":  # oom-pah stride
            if b % 2 == 0: add(piano(root, B * 0.8) * 1.2, tb, -0.2)
            else:
                for m in chord: add(piano(m - 12 + 12, B * 0.6) * 0.7, tb, -0.1)
            add(brush(1.2), tb + B / 2, 0.3)
        elif st == "lounge":
            add(bass(root + [0, 4, 7, 9][b], B * 0.8), tb, 0, 0.8)
            add(brush(1.0), tb + B * 0.66, 0.3)
            if b == 0:
                for m in chord: add(rhodes(m + 12, BAR * 0.6), tb, 0, 0.5)
# block risers (noise sweep) + impact hits
for r in RISERS:
    n, t = tt(1.2); x = noise(n); y = np.zeros(n); acc = 0.0
    ks = 0.02 + 0.5 * (t / 1.2) ** 2
    for i in range(n): acc += ks[i] * (x[i] - acc); y[i] = acc
    add(y * (t / 1.2) ** 2 * 0.25, r - 1.2)
for h in HITS:
    add(kick(1.5), h); add(crash(1.6), h); add(power(38, 1.2, mute=False) * 1.5, h)
if POWERDOWN >= 0:  # tape-stop: everything dies, a big falling saw
    n, t = tt(1.1); f = 300 * np.exp(-t / 0.35) + 25
    add(np.tanh(2 * saw(np.cumsum(f) / SR)) * np.exp(-t / 0.6) * 0.25, POWERDOWN)
mix = np.stack([L, R], 1); mix /= np.abs(mix).max() * 1.05
fade = int(0.05 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
def wav(path, x):
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
os.makedirs("temp", exist_ok=True); wav("temp/why_shifts_music_tmp.wav", mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "temp/why_shifts_music_tmp.wav", "-af", "loudnorm=I=-16:TP=-1.5", "-b:a", "192k", CFG["out"]], check=True)
print("ok")
