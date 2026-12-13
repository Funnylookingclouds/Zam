import numpy as np, soundfile as sf, subprocess
from kokoro_onnx import Kokoro
k = Kokoro("/home/user/tts/kokoro-v1.0.onnx", "/home/user/tts/voices-v1.0.bin")
SR = 24000; rng = np.random.default_rng(3)
voices = ["am_michael", "am_fenrir", "am_puck", "bm_lewis", "am_santa", "bm_fable", "af_heart", "af_bella", "am_adam", "bf_emma", "af_nicole", "am_eric"]
def go(v, sp):
    x, _ = k.create("Go!", voice=v, speed=sp, lang="en-us"); x = np.asarray(x, np.float32)
    i = np.where(np.abs(x) > 0.02)[0]; return x[i[0]:i[-1]] if len(i) else x
# chant: GO! GO! GO! (beat 0.4 s = 150 BPM), 16 voices, jittered, repeated 4 bars
dur = 6.4; out = np.zeros(int(dur * SR) + SR, np.float32)
for rep in range(4):
    for j, beat in enumerate([0, 1, 2]):
        t0 = rep * 1.6 + beat * 0.4
        for v in range(16):
            x = go(voices[v % len(voices)], 0.9 + rng.random() * 0.3) * (0.5 + rng.random() * 0.5)
            i = int((0.05 + t0 + rng.normal(0, 0.02)) * SR); x = x[: len(out) - i]; out[i:i + len(x)] += x
    # clap on beat 4
    t0 = rep * 1.6 + 3 * 0.4
    for v in range(12):
        n = int(0.06 * SR); c = rng.standard_normal(n).astype(np.float32) * np.exp(-np.arange(n) / (0.01 * SR)) * 0.25
        i = int((0.05 + t0 + rng.normal(0, 0.015)) * SR); out[i:i + n] += c
sf.write("temp/chant_raw.wav", out, SR)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "temp/chant_raw.wav", "-af", "highpass=f=180,aecho=0.8:0.6:60|120|190:0.4|0.3|0.2,loudnorm=I=-16", "video/public/sfx/chant_go.wav"], check=True)
S2 = 44100
def wr(name, x): sf.write(f"video/public/sfx/{name}", (x / np.abs(x).max() * 0.9).astype(np.float32), S2)
# bench door slam: wood thud + latch click + rattle
n = int(0.6 * S2); t = np.arange(n) / S2
thud = np.sin(2 * np.pi * (70 + 80 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.08)
wood = np.convolve(rng.standard_normal(n), np.ones(30) / 30, "same") * np.exp(-t / 0.05) * 0.8
click = np.zeros(n); click[int(0.05 * S2):int(0.05 * S2) + 300] = rng.standard_normal(300) * 0.6
rattle = rng.standard_normal(n) * (np.sin(2 * np.pi * 28 * t) > 0.6) * np.exp(-t / 0.15) * 0.15
wr("door_slam.wav", thud + wood + click + rattle)
# wing flaps (3 flaps)
n = int(0.9 * S2); t = np.arange(n) / S2; x = np.zeros(n)
for o in (0, 0.28, 0.56):
    m = (t >= o) & (t < o + 0.22); tt = t[m] - o
    x[m] += np.convolve(rng.standard_normal(m.sum()), np.ones(12) / 12, "same") * np.sin(np.pi * tt / 0.22) ** 2
wr("flap.wav", x)
# heartbeat (lub-dub x4, accelerating)
n = int(2.6 * S2); t = np.arange(n) / S2; x = np.zeros(n); o = 0.0; gap = 0.75
for i in range(5):
    for d, g in ((0, 1), (0.16, 0.7)):
        m = t >= o + d; tt = t[m] - o - d
        x[m] += g * np.sin(2 * np.pi * (38 + 40 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.07)
    o += gap; gap *= 0.78
wr("heartbeat.wav", x)
# referee whistle (two-tone pea whistle trill)
n = int(0.7 * S2); t = np.arange(n) / S2
f = 2900 + 250 * np.sign(np.sin(2 * np.pi * 32 * t)); ph = np.cumsum(f) / S2
x = np.sin(2 * np.pi * ph) * np.minimum(1, t / 0.02) * np.minimum(1, (0.7 - t) / 0.05) + rng.standard_normal(n) * 0.05
wr("whistle.wav", x)
# skate carve (fast)
n = int(0.5 * S2); t = np.arange(n) / S2; x = rng.standard_normal(n); x = x - np.convolve(x, np.ones(6) / 6, "same")
wr("carve.wav", x * np.sin(np.pi * t / 0.5) ** 1.5 * (1 + 0.5 * np.sin(2 * np.pi * 40 * t)))
print("ok")
