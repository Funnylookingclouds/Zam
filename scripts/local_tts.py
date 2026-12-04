#!/usr/bin/env python3
"""Local, free voices: Kokoro-82M (Apache-2.0) via kokoro-onnx, pitch-shifted with ffmpeg rubberband.
Usage: local_tts.py episode.json out_dir      (run with the venv in /home/user/tts or set KOKORO_DIR)
Segments may set "fx": "echo". Writes out_dir/voiceover.mp3 (-14 LUFS), out_dir/words.json (proportional word timings per line),
out_dir/env.json (per-speaker mouth envelope at 60 fps)."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ep = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
KD = os.environ.get("KOKORO_DIR", "/home/user/tts")
k = Kokoro(f"{KD}/kokoro-v1.0.onnx", f"{KD}/voices-v1.0.bin")
SR = 24000; FPS = 60
kw = {w.lower() for w in ep.get("keywords", [])}

def shift(x, semis):
    if not semis: return x
    a, b = f"{out}/_in.wav", f"{out}/_out.wav"
    sf.write(a, x, SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", a, "-af", f"rubberband=pitch={2 ** (semis / 12):.5f}:formant=preserved", b], check=True)
    y, _ = sf.read(b); return y.astype(np.float32)

def fx(x, kind):
    if kind != "echo": return x
    a, b = f"{out}/_in.wav", f"{out}/_out.wav"
    sf.write(a, np.concatenate([x, np.zeros(int(0.5 * SR), np.float32)]), SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", a, "-af", "aecho=0.8:0.75:110|230|360:0.45|0.3|0.18", b], check=True)
    y, _ = sf.read(b); return y.astype(np.float32)

def trim(x, th=0.012):
    idx = np.where(np.abs(x) > th)[0]
    if not len(idx): return x
    return x[max(0, idx[0] - int(0.02 * SR)): idx[-1] + int(0.06 * SR)]

audio, words, env, t = [], [], {}, 0.0
for seg in ep["segments"]:
    who = seg["id"].split("_")[0]; c = ep["cast"][who]
    pre = seg.get("pause_before", 0.0) + (ep["gap"] if audio else 0.0)
    if pre: audio.append(np.zeros(int(pre * SR), np.float32)); t += pre
    x, _ = k.create(seg["text"], voice=c["voice"], speed=c.get("speed", 1.0), lang="en-us")
    x = trim(fx(trim(shift(np.asarray(x, np.float32), c.get("pitch", 0))), seg.get("fx")), th=0.006)
    dur = len(x) / SR
    disp = seg.get("display", seg["text"]).split()
    # proportional timing by letters (+ small per-word base), punctuation adds a short hold
    wts = [len(re.sub(r"[^\w]", "", w)) + 2 + (3 if re.search(r"[.?!,]$", w) else 0) for w in disp]
    tot = sum(wts); acc = 0.0
    for w, wt in zip(disp, wts):
        s = t + dur * acc / tot; acc += wt; e = t + dur * acc / tot
        base = re.sub(r"[^\w']", "", w).lower()
        words.append({"word": base, "display": w, "start": round(s, 3), "end": round(e - 0.03, 3), "segment": seg["id"], "keyword": base in kw})
    # envelope (RMS per frame, normalised per line)
    hop = SR // FPS; n = len(x) // hop
    rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(n)])
    rms = np.clip(rms / (np.percentile(rms, 95) + 1e-6), 0, 1)
    f0 = int(round(t * FPS))
    env.setdefault(who, {})
    for i, v in enumerate(rms): env[who][f0 + i] = round(float(v), 3)
    audio.append(x); t += dur
total = int(np.ceil(t * FPS)) + 1
envd = {w: [d.get(i, 0) for i in range(total)] for w, d in env.items()}
sf.write(f"{out}/voiceover_raw.wav", np.concatenate(audio), SR)
json.dump(words, open(f"{out}/words.json", "w"), indent=1)
json.dump(envd, open(f"{out}/env.json", "w"))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{out}/voiceover_raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-b:a", "192k", f"{out}/voiceover.mp3"], check=True)
for f in ("_in.wav", "_out.wav"):
    if os.path.exists(f"{out}/{f}"): os.remove(f"{out}/{f}")
print(f"{len(words)} words, {t:.2f}s")
