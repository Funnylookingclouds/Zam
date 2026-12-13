"""A VERY PUCKY CHRISTMAS – original holiday score, 133 BPM, C major (C-Am-F-G), synthesised with numpy.
One original melody re-orchestrated per 10 s block: music box + sleigh bells -> slapstick pizzicato ->
1950s swing radio -> sleigh-bell funk -> teddy-bear brass march -> big finale -> lonely music box (loop).
Usage: python3 make_xmas_music.py cfg.json"""
import numpy as np, subprocess, wave, os, json, sys
CFG = json.load(open(sys.argv[1]))
SR = 44100; B = 0.45; BAR = 4 * B; END = float(CFG["end"])
N = int(SR * END); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(25)
SECT = [tuple(x) for x in CFG["sect"]]
STOPS = CFG.get("stops", [])
RISERS = CFG.get("risers", []); HITS = CFG.get("hits", [])
def stopped(t): return any(a <= t < b for a, b in STOPS)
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
def tt(d): n = max(1, int(d * SR)); return n, np.arange(n) / SR
def tail(n, r=0.02): return np.minimum(1, (n - np.arange(n)) / (r * SR))
def saw(ph): return 2 * (ph % 1) - 1
def noise(n): return rng.standard_normal(n)
# ---------- instruments
def celesta(m, d):
    n, t = tt(max(d, 0.6) * 1.5); f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.08) + 0.15 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.2)
    return x * env(n, 0.001, 0.5) * 0.17
def glock(m, d):
    n, t = tt(0.9); f = hz(m + 12); x = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.1)
    return x * env(n, 0.001, 0.4) * 0.13
def bells(g=1.0):  # sleigh bells: cluster of tiny high jingles
    n, t = tt(0.22); x = np.zeros(n)
    for k in range(6):
        o = rng.uniform(0, 0.03); f = rng.uniform(5200, 8200); m = t >= o; tk = t[m] - o
        x[m] += np.sin(2 * np.pi * f * tk) * np.exp(-tk / 0.035)
    x += (noise(n) - lp(noise(n), 0.7)) * np.exp(-t / 0.04) * 0.3
    return x * 0.06 * g
def pizz(m, d):
    n, t = tt(0.35); ph = hz(m) * t; x = saw(ph) * 0.6 + np.sin(2 * np.pi * ph) * 0.6
    return lp(x, 0.18) * env(n, 0.002, 0.09) * 0.5
def bassoon(m, d):
    n, t = tt(d); ph = hz(m) * t; x = np.sign(np.sin(2 * np.pi * ph)) * 0.5 + saw(ph) * 0.4
    return lp(x, 0.08) * np.minimum(1, t / 0.03) * tail(n, 0.03) * 0.32
def wood(g=1.0):
    n, t = tt(0.08); return np.sin(2 * np.pi * 1250 * t) * env(n, 0.0005, 0.018) * 0.5 * g
def piano(m, d):
    n, t = tt(max(d, 0.35) * 1.4); f = hz(m)
    x = sum(np.sin(2 * np.pi * f * k * dt * t) / k for k in (1, 2, 3) for dt in (1.0, 1.003))
    x += noise(n) * np.exp(-t / 0.004) * 0.3
    return x * env(n, 0.001, 0.35) * 0.13
def mute_tpt(m, d):  # harmon-muted trumpet
    n, t = tt(d); f = hz(m) * (1 + 0.007 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.2))
    ph = np.cumsum(f) / SR; x = saw(ph); x = x - lp(x, 0.05)
    return lp(x, 0.35) * np.minimum(1, t / 0.02) * tail(n) * 0.1
def brass(m, d):
    n, t = tt(d); f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 6 * t) * np.minimum(1, t / 0.15))
    ph = np.cumsum(f) / SR; x = saw(ph) + 0.5 * saw(ph * 2.002)
    return lp(x, 0.2) * np.minimum(1, t / 0.02) * tail(n) * 0.15
def tuba(m, d):
    n, t = tt(d); f = hz(m); x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.25 * saw(f * t)
    return lp(x, 0.1) * env(n, 0.01, 0.35) * 0.38
def slap(m, d):
    n, t = tt(d); f = hz(m); x = np.sin(2 * np.pi * f * t) + 0.6 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.03)
    return x * env(n, 0.001, 0.18) * 0.32
def clav(m, d):
    n, t = tt(min(d, 0.25)); f = hz(m); x = np.sign(np.sin(2 * np.pi * f * t)) * 0.6 + saw(f * 2 * t) * 0.3
    return lp(x, 0.35) * env(n, 0.001, 0.07) * 0.11
def organ(m, d):
    n, t = tt(d); f = hz(m); x = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in ((0.5, 0.5), (1, 1), (2, 0.6), (3, 0.35), (4, 0.25)))
    return x * (0.85 + 0.15 * np.sin(2 * np.pi * 6.5 * t)) * np.minimum(1, t / 0.008) * tail(n) * 0.085
def choir(m, d):  # "aah" pad
    n, t = tt(d); x = sum(saw(hz(m) * dt * t) for dt in (0.997, 1.0, 1.004))
    x = lp(x, 0.05) + 0.4 * lp(x, 0.02)
    return x * np.minimum(1, t / 0.25) * tail(n, 0.2) * 0.07
def bass(m, d):
    n, t = tt(d); f = hz(m); x = np.sin(2 * np.pi * f * t) + 0.4 * saw(f * t)
    return lp(x, 0.09) * np.minimum(1, t / 0.006) * tail(n) * 0.32
def kick(g=1.0):
    n, t = tt(0.28); f = 48 + 140 * np.exp(-t / 0.025); x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return np.tanh(1.6 * x) * env(n, 0.001, 0.13) * 0.6 * g
def snare(g=1.0, d=0.1):
    n, t = tt(0.25); x = noise(n); x = x - lp(x, 0.25); x += np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.03) * 1.2
    return x * env(n, 0.001, d) * 0.2 * g
def hat(g=1.0, d=0.015):
    n, t = tt(0.08); x = noise(n); x = x - lp(x, 0.75); return x * env(n, 0.001, d) * 0.12 * g
def brush(g=1.0):
    n, t = tt(0.25); return lp(noise(n), 0.4) * env(n, 0.02, 0.08) * 0.08 * g
def crash(g=1.0):
    n, t = tt(1.6); x = noise(n); x = x - lp(x, 0.5); return x * env(n, 0.002, 0.5) * 0.1 * g
def clap(g=1.0):
    n, t = tt(0.25); x = noise(n); x = lp(x - lp(x, 0.2), 0.6)
    e = sum(np.exp(-np.maximum(0, t - o) / 0.012) * (t >= o) for o in (0, 0.011, 0.022)) + np.exp(-t / 0.12) * 0.5
    return x * e * 0.15 * g
# ---------- original melody, C major: C  Am  F  G
CH = [(36, [60, 64, 67]), (33, [57, 60, 64]), (29, [53, 57, 60]), (31, [55, 59, 62])]
MEL = [[(0, 76, .5), (.5, 79, .5), (1, 81, 1), (2, 79, .5), (2.5, 76, .5), (3, 72, 1)],
       [(0, 69, .5), (.5, 72, .5), (1, 76, 1.5), (2.5, 74, .5), (3, 72, 1)],
       [(0, 77, .5), (.5, 76, .5), (1, 74, .5), (1.5, 72, .5), (2, 69, 1), (3, 72, 1)],
       [(0, 74, .5), (.5, 76, .5), (1, 74, 1), (2, 71, 1), (3, 67, 1)]]
LEAD = {"box": celesta, "pizz": pizz, "swing": mute_tpt, "funk": brass, "march": brass, "finale": organ}
for bar in range(int(END / BAR) + 1):
    t0 = bar * BAR; root, chord = CH[bar % 4]
    for (bt, m, ln) in MEL[bar % 4]:
        ts = t0 + bt * B; st = style_at(ts)
        if stopped(ts) or ts >= END: continue
        if st == "swing": ts += 0.13 * B if bt % 1 else 0
        if st == "pizz": add(pizz(m, ln * B), ts, 0.15); add(pizz(m - 12, ln * B), ts, -0.15, 0.5); continue
        if st == "box": add(celesta(m, ln * B), ts, 0.1); continue
        if st == "march": add(glock(m, ln * B), ts, 0.3, 0.9)
        if st == "finale": add(brass(m, ln * B * 0.95), ts, -0.15, 0.8); add(glock(m, ln * B), ts, 0.3, 0.8)
        add(LEAD[st](m, ln * B * 0.95), ts, 0.1)
    for b in range(4):
        tb = t0 + b * B; st = style_at(tb)
        if stopped(tb) or tb >= END: continue
        if st == "box":
            add(celesta(chord[b % 3] - 12, B), tb, -0.3, 0.45)
            if b % 2 == 0: add(bells(0.7), tb, 0.4)
            if b == 0: add(choir(chord[0], BAR * 0.98), tb, 0, 0.5)
        elif st == "pizz":
            add(bassoon(root + (0 if b % 2 == 0 else 7), B * 0.45), tb, -0.2)
            add(pizz(chord[(b + 1) % 3], B), tb + B / 2, 0.3, 0.6)
            add(wood(1.0 if b % 2 else 0.6), tb + (B / 2 if b % 2 else 0), 0.4)
        elif st == "swing":  # walking bass, brushes, comping piano
            add(bass(root + [0, 4, 7, 9][b], B * 0.8), tb, 0, 0.9)
            add(brush(1.2), tb + B * 0.66, 0.3); add(hat(0.5, 0.03), tb, 0.3) if b % 2 else None
            if b in (1, 3):
                for m in chord: add(piano(m, B * 0.5) * 0.6, tb + 0.13 * B, -0.2)
        elif st == "funk":
            q = B / 4
            add(kick(1.0), tb) if b in (0, 2) else add(snare(1.0, 0.07), tb)
            for s16 in range(4): add(bells(0.6 + 0.5 * (s16 % 2)), tb + s16 * q, 0.35)
            for s16, dm in ((0, 0), (3, 12), (2, 7)) if b % 2 == 0 else ((0, 0), (2, 10), (3, 12)):
                add(slap(root + dm, q * 1.5), tb + s16 * q, -0.1)
            add(clav(chord[0] + 12, q), tb + q, 0.4); add(clav(chord[1] + 12, q), tb + 3 * q, 0.4)
        elif st == "march":  # oom-pah band, snare rolls
            add(tuba(root if b % 2 == 0 else root + 7, B * 0.6), tb, -0.1)
            if b % 2: [add(brass(m, B * 0.35), tb, 0.2, 0.55) for m in chord]
            add(kick(0.8), tb) if b in (0, 2) else None
            add(snare(0.9, 0.06), tb); add(snare(0.5, 0.05), tb + B / 2)
            if b == 3: [add(snare(0.35, 0.03), tb + B / 2 + k * B / 8) for k in range(4)]
            add(bells(0.9), tb + B / 2, 0.4)
        elif st == "finale":
            add(kick(1.0), tb) if b in (0, 2) else add(snare(1.2), tb)
            if b in (1, 3): add(clap(1.2), tb, -0.2)
            add(hat(1.0), tb, 0.3); add(hat(0.7), tb + B / 2, 0.3); add(bells(1.0), tb + B / 2, 0.4)
            add(bass(root, B * 0.45), tb); add(bass(root, B * 0.45), tb + B / 2)
            if b == 0:
                add(crash(0.8), tb, 0.2)
                for m in chord: add(choir(m + 12, BAR * 0.98), tb, 0, 0.6); add(organ(m, BAR * 0.95), tb, 0, 0.4)
for r in RISERS:
    n, t = tt(1.0); x = noise(n); y = np.zeros(n); acc = 0.0; ks = 0.02 + 0.5 * (t / 1.0) ** 2
    for i in range(n): acc += ks[i] * (x[i] - acc); y[i] = acc
    add(y * (t / 1.0) ** 2 * 0.22, r - 1.0)
for h in HITS:
    add(kick(1.4), h); add(crash(1.4), h); add(bells(2.0), h)
    for m in (60, 64, 67, 72): add(brass(m, 0.9), h, 0, 0.6)
mix = np.stack([L, R], 1)
# 1950s radio colour on the swing block: band-limit + crackle
for a, bnd in CFG.get("radio", []):
    i, j = int(a * SR), int(bnd * SR)
    for c in range(2):
        seg = mix[i:j, c]; seg = lp(seg, 0.25); seg = seg - lp(seg, 0.03); mix[i:j, c] = seg * 1.6
    crack = (rng.random(j - i) > 0.9993) * rng.standard_normal(j - i) * 0.5
    mix[i:j, 0] += crack; mix[i:j, 1] += crack
mix /= np.abs(mix).max() * 1.05
fade = int(0.05 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
with wave.open("temp/xmas_music_tmp.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "temp/xmas_music_tmp.wav", "-af", "loudnorm=I=-16:TP=-1.5", "-b:a", "192k", CFG["out"]], check=True)
print("ok")
