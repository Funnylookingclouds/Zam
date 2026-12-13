import numpy as np, soundfile as sf
S = 44100; rng = np.random.default_rng(7)
def lp(x, k):
    y = np.zeros_like(x); a = 0.0
    for i, v in enumerate(x): a += k * (v - a); y[i] = a
    return y
def wr(name, x): sf.write(f"video/public/sfx/{name}", (x / np.abs(x).max() * 0.9).astype(np.float32), S)
# sleigh-bell shake (1.2 s)
n = int(1.2 * S); t = np.arange(n) / S; x = np.zeros(n)
for o in np.arange(0, 1.0, 0.07):
    for k in range(5):
        oo = o + rng.uniform(0, 0.03); f = rng.uniform(5000, 8500); m = t >= oo; tk = t[m] - oo
        x[m] += np.sin(2 * np.pi * f * tk) * np.exp(-tk / 0.04) * (0.6 + 0.4 * np.sin(np.pi * o / 1.0))
wr("sleigh.wav", x)
# cold wind (3 s)
n = int(3 * S); t = np.arange(n) / S; w = rng.standard_normal(n); w = lp(w, 0.03) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * t))
w += lp(rng.standard_normal(n), 0.008) * 2; wr("wind.wav", w * np.minimum(1, t / 0.5) * np.minimum(1, (3 - t) / 0.6))
# freeze: rising crystalline shimmer + ice crackle
n = int(1.0 * S); t = np.arange(n) / S; x = np.zeros(n)
for k in range(14):
    f = 1800 + k * 420 + rng.uniform(-80, 80); o = k * 0.045; m = t >= o; tk = t[m] - o
    x[m] += np.sin(2 * np.pi * f * tk) * np.exp(-tk / 0.25) * 0.5
cr = (rng.random(n) > 0.995) * rng.standard_normal(n) * np.exp(-t / 0.4) * 2.5
wr("freeze.wav", x + cr)
# ice crack (shatter)
n = int(0.8 * S); t = np.arange(n) / S; x = rng.standard_normal(n) * np.exp(-t / 0.05)
for k in range(30):
    o = rng.uniform(0, 0.4); f = rng.uniform(2500, 7000); m = t >= o; tk = t[m] - o
    x[m] += np.sin(2 * np.pi * f * tk) * np.exp(-tk / 0.03) * 0.7
wr("ice_crack.wav", x)
# soft plush plop (teddy landing) + squeak
n = int(0.35 * S); t = np.arange(n) / S
plop = np.sin(2 * np.pi * (90 + 120 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.05) + lp(rng.standard_normal(n), 0.1) * np.exp(-t / 0.03)
wr("plop.wav", plop)
n = int(0.3 * S); t = np.arange(n) / S; f = 1400 + 500 * np.sin(np.pi * t / 0.3)
wr("squeak.wav", np.sin(2 * np.pi * np.cumsum(f) / S) * np.sin(np.pi * t / 0.3) ** 0.5 * (1 + 0.3 * np.sign(np.sin(2 * np.pi * 60 * t))))
# many bears raining (4 s of plops)
n = int(4 * S); x = np.zeros(n)
for k in range(260):
    o = int(rng.uniform(0, 3.7) * S); g = rng.uniform(0.2, 1); s = plop * g; x[o:o + len(s)] += s[: n - o]
wr("bear_rain.wav", x)
# big burying thump: many plops at once + low thud
n = int(1.0 * S); t = np.arange(n) / S; x = np.sin(2 * np.pi * (50 + 60 * np.exp(-t / 0.05)) * t) * np.exp(-t / 0.2) * 2
for k in range(60):
    o = int(rng.uniform(0, 0.35) * S); s = plop * rng.uniform(0.3, 1); x[o:o + len(s)] += s[: n - o]
wr("bury.wav", x)
# wall splat: thud + wobble
n = int(0.7 * S); t = np.arange(n) / S
x = np.sin(2 * np.pi * (60 + 90 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.1) * 1.5 + np.sin(2 * np.pi * (300 + 120 * np.sin(2 * np.pi * 14 * t)) * t) * np.exp(-t / 0.2) * 0.5
wr("splat.wav", x)
print("ok")
