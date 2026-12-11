"""NO ICE! – brand-new score + foley (numpy only, no samples).
Score: D minor 'mission' cue that is BUILT LIKE THE ICE – one new instrument per 10 s layer
(tick ostinato -> bass pulse -> pad + marimba -> drums -> brass stabs + rising strings), accelerando 120 -> 152 BPM
from 40 s, dead silence 49-52 s, then a D-major arena-organ + brass fanfare at the buzzer (52 s), hard stop at 56.9 s.
Foley: clock ticks that speed up, water spray, freezing crackle, paint-roller squish, time-lapse motor whirr,
heartbeat in the silence, arena buzzer."""
import numpy as np, wave, subprocess, os
SR = 44100; END = 58.2; N = int(SR * END)
rng = np.random.default_rng(42)
def tt(d): n = int(d * SR); return n, np.arange(n) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a=0.004, d=0.2): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def tail(n, r=0.02): return np.minimum(1, (n - np.arange(n)) / (r * SR))
def saw(ph): return 2 * (ph % 1) - 1
def lp(x, k):
    y = np.zeros_like(x); acc = 0.0; kk = np.broadcast_to(np.asarray(k, dtype=float), x.shape)
    for i, v in enumerate(x): acc += kk[i] * (v - acc); y[i] = acc
    return y
def bus(): return np.zeros((N, 2))
def add(B, sig, t, pan=0.0, g=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    j = min(N, i + len(sig)); s = sig[: j - i] * g
    B[i:j, 0] += s * (1 - max(0, pan)); B[i:j, 1] += s * (1 + min(0, pan))

# ---------------- instruments ----------------
def pizz(m, d=0.18):
    n, t = tt(d); f = hz(m); x = saw(f * t) * 0.6 + np.sin(2 * np.pi * f * t)
    return lp(x, 0.3) * env(n, 0.002, 0.06) * 0.25
def bassp(m, d):
    n, t = tt(d); f = hz(m); x = np.sin(2 * np.pi * f * t) + 0.4 * saw(f * t)
    return lp(x, 0.06) * np.minimum(1, t / 0.005) * np.exp(-t / 0.25) * tail(n) * 0.5
def pad(ms, d, g=0.05):
    n, t = tt(d); x = sum(saw(hz(m) * t) + saw(hz(m) * 1.004 * t) for m in ms)
    return lp(x, 0.03) * np.minimum(1, t / 0.4) * tail(n, 0.3) * g
def marimba(m, d=0.4):
    n, t = tt(d); f = hz(m); x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.02)
    return x * env(n, 0.001, 0.12) * 0.25
def kick(g=1.0):
    n, t = tt(0.3); f = 45 + 130 * np.exp(-t / 0.035); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.14) * 0.7 * g
def snare(g=1.0, d=0.09):
    n, t = tt(0.25); x = rng.standard_normal(n); x = x - lp(x, 0.25); body = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04)
    return (x * 0.8 + body) * env(n, 0.001, d) * 0.25 * g
def hat(g=1.0):
    n, t = tt(0.05); x = rng.standard_normal(n); x = x - lp(x, 0.75); return x * env(n, 0.001, 0.012) * 0.16 * g
def brass(m, d, g=0.22):
    n, t = tt(d); f = hz(m) * (1 + 0.005 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.2))
    x = saw(np.cumsum(f) / SR); return lp(x, 0.16 + 0.1 * np.exp(-t / 0.08)) * np.minimum(1, t / 0.02) * tail(n) * g
def organ(ms, d, g=0.06):
    n, t = tt(d); x = sum(np.sin(2 * np.pi * hz(m) * t) + 0.5 * np.sin(4 * np.pi * hz(m) * t) + 0.25 * np.sin(6 * np.pi * hz(m) * t) for m in ms)
    return x * (0.85 + 0.15 * np.sin(2 * np.pi * 6.5 * t)) * np.minimum(1, t / 0.02) * tail(n, 0.05) * g
def timp(m, g=1.0):
    n, t = tt(0.9); f = hz(m) * (1 + 0.04 * np.exp(-t / 0.05)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.02)
    return x * env(n, 0.002, 0.35) * 0.5 * g

# ---------------- tempo map ----------------
beats = []; t = 0.0
while t < 49.0:
    beats.append(t)
    bpm = 120 if t < 40 else 120 + (152 - 120) * (t - 40) / 9.0
    t += 60 / bpm
M = bus()
CH = [(50, [62, 65, 69]), (46, [58, 62, 65]), (41, [57, 60, 65]), (48, [55, 60, 64])]  # Dm Bb F C
for i, b in enumerate(beats):
    bar = i // 4; beat = i % 4; root, chord = CH[bar % 4]
    nb = beats[i + 1] - b if i + 1 < len(beats) else 0.4
    # L0 tick ostinato (whole cue)
    add(M, pizz(74 if beat == 0 else 69), b, 0.3, 1.0 if beat == 0 else 0.7)
    add(M, pizz(69 if beat % 2 else 74), b + nb / 2, -0.3, 0.55)
    if b < 10 and beat == 0: add(M, pad([38, 45], nb * 4, 0.04), b)
    if b >= 10:  # L1 bass pulse on 8ths
        add(M, bassp(root - 12, nb * 0.45), b); add(M, bassp(root - 12, nb * 0.45), b + nb / 2, 0, 0.7)
    if b >= 20:  # L2 pad + marimba arpeggio
        if beat == 0: add(M, pad(chord, nb * 4, 0.045), b)
        add(M, marimba(chord[(i * 2) % 3] + 12), b + nb / 4, 0.4, 0.8); add(M, marimba(chord[(i * 2 + 1) % 3] + 12), b + 3 * nb / 4, -0.4, 0.6)
    if b >= 30:  # L3 drums
        add(M, kick(), b) if beat in (0, 2) else add(M, snare(), b)
        for k in range(4 if b < 40 else 2): add(M, hat(1.2 if k % 2 == 0 else 0.7), b + k * nb / (4 if b < 40 else 2), 0.3)
    if b >= 40:  # L4 brass stabs + rising strings
        if beat in (0, 2): add(M, brass(chord[0], nb * 0.35), b, -0.2); add(M, brass(chord[2], nb * 0.35), b, 0.2, 0.8)
        if beat == 0 and b > 44: add(M, snare(1.3, 0.2), b + nb * 0.75)
# rising string line 40 -> 49
n, tx = tt(9.0); f = hz(62) * 2 ** (tx / 9.0 * 1.0); x = saw(np.cumsum(f) / SR) + saw(np.cumsum(f * 1.005) / SR)
add(M, lp(x, 0.05) * np.minimum(1, tx / 2) * 0.05 * (0.4 + tx / 9), 40.0)
# ---------------- fanfare (D major) at the buzzer ----------------
FB = 60 / 132; F0 = 52.05
prog = [(50, [62, 66, 69]), (55, [59, 62, 67]), (57, [61, 64, 69]), (50, [62, 66, 69])]
mel = [(0, 74, 1), (1, 78, 0.5), (1.5, 81, 0.5), (2, 86, 2), (4, 83, 1), (5, 81, 1), (6, 79, 0.5), (6.5, 78, 0.5), (7, 76, 1), (8, 74, 1)]
for k, (r, ch) in enumerate(prog):
    tb = F0 + k * 2 * FB
    add(M, organ(ch, 2 * FB * 0.95), tb); add(M, bassp(r - 12, FB * 0.9), tb); add(M, bassp(r - 12, FB * 0.9), tb + FB)
    add(M, kick(1.1), tb); add(M, snare(1.0), tb + FB); add(M, timp(r - 12, 0.8), tb)
    for q in range(4): add(M, hat(1.0), tb + q * FB / 2, 0.3)
for (bt, m, ln) in mel: add(M, brass(m, ln * FB * 0.95, 0.24), F0 + bt * FB * 0.5 * 2 / 2, 0.1); add(M, brass(m - 12, ln * FB * 0.95, 0.12), F0 + bt * FB * 0.5 * 2 / 2, -0.1)
for m in [50, 62, 66, 69, 74]: add(M, brass(m, 0.9, 0.2), F0)
add(M, timp(38, 1.4), F0)
STOP = 56.9
M[int(STOP * SR):] = 0
M[int(49.0 * SR):int(52.0 * SR)] = 0
M /= np.abs(M).max() * 1.05

# ---------------- foley ----------------
FX = bus()
def tick(g=1.0):
    n, t = tt(0.04); x = rng.standard_normal(n); x = x - lp(x, 0.6); return (x * 0.5 + np.sin(2 * np.pi * 3200 * t)) * env(n, 0.0005, 0.006) * 0.5 * g
tk = 0.0; k = 0
while tk < 49.0:
    add(FX, tick(1.0 if k % 2 == 0 else 0.7), tk, 0.0 if k % 2 else 0.1)
    step = 1.0 if tk < 40 else max(0.18, 1.0 - (tk - 40) * 0.11)
    tk += step / (2 if tk >= 20 else 1); k += 1
def spray(t0, t1, g=0.12):
    n, t = tt(t1 - t0); x = rng.standard_normal(n); x = x - lp(x, 0.15)
    am = 0.75 + 0.25 * np.sin(2 * np.pi * 0.7 * t); fade = np.minimum(1, t / 0.3) * np.minimum(1, (t1 - t0 - t) / 0.4)
    add(FX, x * am * fade * g, t0, 0.0)
spray(9.0, 19.5); spray(40.4, 46.6, 0.14)
def crackle(t0, d, dens=120, g=0.5):
    n, t = tt(d); x = np.zeros(n); idx = rng.integers(0, n - 200, int(dens * d))
    for i in idx:
        L = rng.integers(30, 160); x[i:i + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 4)) * rng.uniform(0.3, 1.0)
    add(FX, (x - lp(x, 0.2)) * g, t0, rng.uniform(-0.4, 0.4))
for c in [11.8, 13.6, 15.2, 18.8]: crackle(c, 0.7, 160, 0.35)
crackle(43.5, 5.4, 200, 0.4)
def squish(t0, d):
    n, t = tt(d); x = lp(rng.standard_normal(n), 0.05) * 6; am = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 1.2 * t))
    add(FX, x * am * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.3) * 0.25, t0)
squish(21.0, 9.0)
n, t = tt(10.0); f = 300 + 120 * np.sin(2 * np.pi * 3 * t); x = saw(np.cumsum(f) / SR) * 0.5 + saw(np.cumsum(f * 2.01) / SR) * 0.3
add(FX, lp(x, 0.2) * 0.06 * np.minimum(1, t / 0.3) * np.minimum(1, (10 - t) / 0.3), 30.0)  # time-lapse motor whirr
def heart(t0, g=1.0):
    for k, dt in enumerate([0.0, 0.17]):
        n, t = tt(0.25); f = 55 + 25 * np.exp(-t / 0.03); add(FX, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.08) * (0.9 if k == 0 else 0.6) * g, t0 + dt)
hb = 49.1; per = 0.85
while hb < 51.9: heart(hb, 1.0); hb += per; per *= 0.88
n, t = tt(1.4); x = np.sign(np.sin(2 * np.pi * 220 * t)) * 0.5 + saw(330 * t) * 0.4; add(FX, lp(x, 0.4) * np.minimum(1, t / 0.01) * tail(n, 0.1) * 0.45, 52.0)  # buzzer
FX /= max(1e-9, np.abs(FX).max()) * 1.05

def write(path, X):
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(X, -1, 1) * 32767).astype(np.int16).tobytes())
os.makedirs("temp", exist_ok=True)
write("temp/no_ice_music.wav", M); write("video/public/sfx/no_ice_foley.wav", FX)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "temp/no_ice_music.wav", "-af", "loudnorm=I=-16:TP=-1.5", "-b:a", "192k", "video/public/music_no_ice.mp3"], check=True)
print("ok", len(beats), "beats")
