"""PUCK RACE plinko: deterministic peg-hit schedule (shared by animation + audio).
Writes video/src/data/<name>_plinko.json  {racer: [[t, x, y], ...]} and video/public/sfx/<name>_plinko.wav
(one xylophone/marimba note per peg hit, pitch from the peg column – the bounces play a tune)."""
import json, sys, wave, numpy as np, subprocess
name = sys.argv[1] if len(sys.argv) > 1 else "puck_race_1"
T0 = 10.2
X0, DX, Y0, DY, ROWS, COLS = 140, 100, 360, 92, 12, 9
def peg_x(r, c): return X0 + c * DX + (DX / 2 if r % 2 else 0)
RACERS = {  # start column, row time, seed, start delay, slow-down from (pucky's PLING)
    "glowy": dict(c=4, dt=0.66, seed=3, d=0.0),
    "pucky": dict(c=3, dt=0.76, seed=11, d=0.12, pling=7, dt2=0.72),
    "woody": dict(c=5, dt=0.78, seed=5, d=0.30),
}
rng_all = {}
out = {}
for k, R in RACERS.items():
    rng = np.random.default_rng(R["seed"]); c = R["c"]; t = T0 + R["d"]; hits = []
    for r in range(ROWS):
        x = peg_x(r, c); hits.append([round(t, 3), float(x), Y0 + r * DY])
        dt = R["dt"] if r < R.get("pling", 99) else R.get("dt2", R["dt"])
        if r == R.get("pling", -1): dt = 1.25  # big bounce back up
        t += dt
        # move to a neighbouring gap: odd rows are offset +DX/2
        step = int(rng.choice([0, 1]))
        c = c + (step if r % 2 else step - 1)
        c = max(0, min(COLS - 1 - (1 if (r + 1) % 2 else 0), c))
    hits.append([round(t, 3), float(peg_x(ROWS, c)), Y0 + ROWS * DY + 60])  # drop out the bottom
    out[k] = hits
json.dump(out, open(f"video/src/data/{name}_plinko.json", "w"))
SR = 44100; N = int(SR * 58.5); L = np.zeros(N)
PENTA = [0, 2, 4, 7, 9]
def note(m, g):
    n = int(0.5 * SR); tt = np.arange(n) / SR; f = 440 * 2 ** ((m - 69) / 12)
    x = np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 3.9 * tt) * np.exp(-tt / 0.03) + 0.2 * np.sin(2 * np.pi * f * 2 * tt)
    return x * np.exp(-tt / 0.16) * np.minimum(1, tt / 0.001) * g
for k, hits in out.items():
    base = {"glowy": 79, "pucky": 72, "woody": 60}[k]
    for i, (t, x, y) in enumerate(hits[:-1]):
        col = int(round((x - X0) / (DX / 2))) % 10
        m = base + PENTA[col % 5] + 12 * (col // 5) - 12
        big = k == "pucky" and i == RACERS["pucky"]["pling"]
        s = note(m + (12 if big else 0), 0.5 if big else 0.28)
        a = int(t * SR); b = min(N, a + len(s)); L[a:b] += s[: b - a]
L /= max(1e-9, np.abs(L).max()) * 1.1
with wave.open(f"temp/{name}_plinko.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((L * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"temp/{name}_plinko.wav", "-ac", "2", f"video/public/sfx/{name}_plinko.wav"], check=True)
for k, h in out.items(): print(k, h[0][0], h[-1][0], "pling" if k == "pucky" else "")
