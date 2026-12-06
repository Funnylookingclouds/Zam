"""'Pucky's Bounce' – original 1930s-style ragtime/swing romp (130 BPM, C major), synthesised with numpy (no samples).
Oom-pah stride piano, syncopated melody on a honky 'clarinet', brushes + woodblock on the bounces. ~12.5 s."""
import numpy as np, subprocess, wave, os  # PB_BARS / PB_OUT env vars make longer versions
SR = 44100; BPM = 130; B = 60 / BPM; BAR = 4 * B; BARS = int(os.environ.get('PB_BARS', 7)); OUT = os.environ.get('PB_OUT', 'video/public/music_pucky_bounce.mp3')
N = int(SR * (BARS * BAR + 1.2)); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)
def add(sig, t, pan=0.0, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig)); s = sig[: j - i] * g
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def env(n, a=0.004, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, k):
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def piano(m, dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m)
    x = sum((0.6 ** k) * np.sin(2 * np.pi * f * (k + 1) * (1 + 0.0008 * k) * t) for k in range(6))
    x += 0.5 * sum((0.6 ** k) * np.sin(2 * np.pi * f * 1.003 * (k + 1) * t) for k in range(4))  # detuned 'honky-tonk' string
    return x * env(n, 0.002, 0.35) * 0.12 * g
def clar(m, dur):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.8 * t) * np.minimum(1, t / 0.1))
    ph = np.cumsum(f) / SR; x = np.sign(np.sin(2 * np.pi * ph)) * 0.6 + np.sin(2 * np.pi * ph * 3) * 0.2
    e = np.minimum(1, t / 0.02) * np.minimum(1, (n - np.arange(n)) / (0.03 * SR))
    return lp(x, 0.16) * e * 0.14
def brush(g=1.0):
    n = int(0.12 * SR); x = rng.standard_normal(n); x = x - lp(x, 0.5)
    return x * env(n, 0.01, 0.05) * 0.12 * g
def block():
    n = int(0.08 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * 1200 * t) * env(n, 0.0005, 0.018) * 0.35
def tuba(m, dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * hz(m) * t) + 0.4 * np.sin(4 * np.pi * hz(m) * t)
    return x * env(n, 0.01, dur * 0.6) * 0.32
# C  A7  D7  G7 | C  G7  C(end)
CH = [(48, [64, 67, 72]), (45, [61, 64, 67, 69]), (50, [62, 66, 69, 72]), (43, [62, 65, 67, 71]),
      (48, [64, 67, 72]), (43, [62, 65, 67, 71]), (48, [64, 67, 72])]
# syncopated ragtime line (beat, midi, len)
MEL = [[(0, 76, .5), (.5, 79, .5), (1, 84, .75), (1.75, 79, .25), (2, 81, .5), (2.5, 79, .5), (3, 76, 1)],
       [(0, 73, .5), (.5, 76, .5), (1, 81, .75), (1.75, 79, .25), (2, 76, .5), (2.5, 73, .5), (3, 76, 1)],
       [(0, 78, .5), (.5, 81, .25), (.75, 78, .25), (1, 74, 1), (2, 72, .5), (2.5, 74, .5), (3, 78, 1)],
       [(0, 79, .75), (.75, 77, .25), (1, 74, .5), (1.5, 71, .5), (2, 74, 1), (3, 77, .5), (3.5, 74, .5)],
       [(0, 76, .5), (.5, 79, .5), (1, 84, .75), (1.75, 79, .25), (2, 81, .5), (2.5, 79, .5), (3, 76, 1)],
       [(0, 77, .5), (.5, 74, .5), (1, 79, .5), (1.5, 77, .5), (2, 74, .5), (2.5, 71, .5), (3, 74, 1)],
       [(0, 84, 1.5), (2, 79, .25), (2.5, 84, .5)]]
for bar in range(BARS):
    last = bar == BARS - 1
    t0 = bar * BAR; root, chord = CH[6 if last else bar % 6]
    for b in range(4):
        tb = t0 + b * B
        if last and b > 2: break
        if b % 2 == 0:
            add(piano(root - 12 + (7 if b == 2 else 0), B * 0.9, 1.3), tb, -0.2)
            add(tuba(root - 12 + (7 if b == 2 else 0), B * 0.9), tb)
        else:
            for m in chord: add(piano(m - 12, B * 0.45), tb, 0.2)
        add(brush(1.0 if b % 2 else 0.6), tb, 0.3); add(brush(0.5), tb + B * 0.66, 0.3)
        if b % 2 == 0: add(block(), tb, -0.4, 0.7)
    for (bt, m, ln) in MEL[6 if last else bar % 6]: add(clar(m, ln * B * 0.95), t0 + bt * B, 0.1)
    if last:  # final 'ta-DA' stab
        for m in [48, 60, 64, 67, 72]: add(piano(m, 1.2, 1.4), t0 + 2.5 * B)
mix = np.stack([L, R], 1); mix /= np.abs(mix).max() * 1.05
fade = int(0.6 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
def wav(path, x):
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
os.makedirs("temp", exist_ok=True); wav("temp/pucky_bounce.wav", mix)
# old-record EQ so it sits in the 1930s world
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "temp/pucky_bounce.wav", "-af", "highpass=f=90,lowpass=f=6500,loudnorm=I=-16:TP=-1.5", "-b:a", "192k", OUT], check=True)
print("ok", BARS * BAR, "beat", B)
