"""'Zam's Jam' – original electro-swing loop (124 BPM, A minor) + record-scratch SFX, synthesised with numpy (no samples)."""
import numpy as np, subprocess, wave, os
SR = 44100; BPM = 124; B = 60 / BPM; BAR = 4 * B; BARS = 28
N = int(SR * (BARS * BAR + 2)); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
def add(sig, t, pan=0.0, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig)); s = sig[: j - i] * g
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, k):  # one-pole low-pass
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def kick():
    n = int(0.32 * SR); t = np.arange(n) / SR; f = 45 + 95 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.16) * 1.0
def clap():
    n = int(0.22 * SR); x = rng.standard_normal(n); x = x - lp(x, 0.25)
    e = env(n, 0.001, 0.06); e[: int(0.012 * SR)] *= 1 + 0.6 * np.sin(np.arange(int(0.012 * SR)) / SR * 2 * np.pi * 250)
    return x * e * 0.5
def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR); x = rng.standard_normal(n); x = x - lp(x, 0.6)
    return x * env(n, 0.001, 0.06 if open_ else 0.012) * 0.22
def saw(f, n):
    t = np.arange(n) / SR; return 2 * ((t * f) % 1) - 1
def sq(f, n, vib=0.0):
    t = np.arange(n) / SR; ph = np.cumsum(f * (1 + vib * np.sin(2 * np.pi * 5.5 * t))) / SR
    return np.sign(np.sin(2 * np.pi * ph))
def bass(m, dur):
    n = int(dur * SR); x = saw(hz(m), n) * 0.6 + np.sin(2 * np.pi * hz(m) * np.arange(n) / SR)
    return lp(x, 0.06) * env(n, 0.004, dur * 0.7) * 0.55
def stab(ms, dur=0.16):
    n = int(dur * SR); x = sum(saw(hz(m), n) + 0.5 * sq(hz(m) * 1.002, n) for m in ms)
    return lp(x, 0.18) * env(n, 0.003, 0.07) * 0.12
def lead(m, dur):
    n = int(dur * SR); x = sq(hz(m), n, 0.006) * 0.5 + saw(hz(m) * 1.003, n) * 0.5
    e = np.minimum(1, np.arange(n) / (0.015 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.04 * SR)) * (0.75 + 0.25 * np.exp(-np.arange(n) / SR / 0.1))
    return lp(x, 0.12) * e * 0.16
CH = [(45, [57, 60, 64]), (50, [57, 62, 65]), (52, [56, 59, 62, 64]), (45, [57, 60, 64])]  # Am Dm E7 Am
# 2-bar hook (beats, midi, len in beats); swing feel by placing the 'and' at 2/3 of the beat
HOOK = [(0, 69, .5), (.67, 72, .33), (1, 76, .5), (1.67, 75, .33), (2, 76, .67), (3, 72, .5), (3.67, 69, .33),
        (4, 71, .5), (4.67, 72, .33), (5, 74, 1), (6, 76, .5), (6.67, 74, .33), (7, 71, .67)]
HOOK2 = [(0, 81, .5), (.67, 79, .33), (1, 76, .5), (1.67, 77, .33), (2, 76, .67), (3, 72, .5), (3.67, 76, .33),
         (4, 75, .5), (4.67, 76, .33), (5, 71, 1), (6, 69, 1.5)]
for bar in range(BARS):
    t0 = bar * BAR; root, chord = CH[bar % 4]
    brk = bar in (16, 17)  # little breakdown
    for b in range(4):
        tb = t0 + b * B
        if not brk: add(kick(), tb, g=0.95)
        if b in (1, 3): add(clap(), tb, 0.1, 0.9 if not brk else 0.5)
        add(hat(), tb + B * 0.67, 0.35); add(hat(b == 3), tb, -0.3, 0.6)
        add(bass(root + (12 if b % 2 else 0) - 12, B * 0.9), tb, g=0.0 if brk else 1.0)
        if b in (1, 3): add(stab(chord), tb + B * 0.67, -0.25)
    if bar >= 2:
        ph = HOOK if (bar // 2) % 2 == 0 else HOOK2
        if bar % 2 == 0:
            for (bt, m, ln) in ph: add(lead(m, ln * B * 0.95), t0 + bt * B, 0.15)
# "brass" octave doubling on the second half for lift
mix = np.stack([L, R], 1); mix /= np.abs(mix).max() * 1.05
fade = int(1.5 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
def wav(path, x):
    with wave.open(path, "wb") as w:
        w.setnchannels(x.shape[1] if x.ndim > 1 else 1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
os.makedirs("temp", exist_ok=True)
wav("temp/zam_jam.wav", mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "temp/zam_jam.wav", "-af", "loudnorm=I=-16:TP=-1.5", "-b:a", "192k", "video/public/music_zam_jam.mp3"], check=True)
# record scratch: noise through a fast pitch-swept band-pass, two 'wiggles'
n = int(0.5 * SR); t = np.arange(n) / SR
f = 300 + 1600 * np.abs(np.sin(2 * np.pi * 4 * t)) ** 1.5
ph = np.cumsum(f) / SR; x = np.sin(2 * np.pi * ph) * 0.4 + rng.standard_normal(n) * 0.25
x = lp(x, 0.3) * np.minimum(1, t / 0.01) * np.exp(-t / 0.35)
wav("video/public/sfx/scratch.wav", (x / np.abs(x).max() * 0.9)[:, None].repeat(2, 1))
print("ok", BARS * BAR)
