"""Fit the video to the voice recordings.

Usage: python3 retime.py ../voice
Reads vo-01 to vo-08 (any audio format), makes each chapter as long as its
recording plus a short pause, rewrites the timing in index.html, and writes
../voice/voice-track.wav with every recording placed at its chapter's start.
Then render, and join picture and sound with mux.sh.
"""
import json
import pathlib
import re
import subprocess
import sys

LEAD = 0.5   # silence before the voice starts in each chapter
TAIL = 0.7   # pause after it ends
HERE = pathlib.Path(__file__).parent
VOICE = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else HERE / "../voice").resolve()
DESIGNED = [30, 30, 30, 45, 50, 40, 30, 15]


def length(f: pathlib.Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(f)],
                         capture_output=True, text=True, check=True).stdout
    return float(json.loads(out)["format"]["duration"])


files = []
for i in range(1, 9):
    found = sorted(p for p in VOICE.glob(f"vo-0{i}.*") if p.suffix.lower() in {".m4a", ".wav", ".mp3", ".aac", ".ogg", ".flac", ".mp4", ".mov", ".webm", ".caf", ".aiff"})
    if not found:
        sys.exit(f"missing vo-0{i} in {VOICE}")
    files.append(found[0])

# Never squeeze a chapter below 80% of its designed length, so the motion stays readable.
lens = [round(max(LEAD + length(f) + TAIL, 0.8 * g), 2) for f, g in zip(files, DESIGNED)]
starts, t = [], 0.0
for d in lens:
    starts.append(round(t, 2))
    t += d
end = round(t, 2)

p = HERE / "index.html"
s = p.read_text()
s = re.sub(r"const CH = \[.*?\];", "const CH = " + json.dumps([[a, d, g] for a, d, g in zip(starts, lens, DESIGNED)]) + ";", s, count=1)
for i, (a, d) in enumerate(zip(starts, lens)):
    s = re.sub(rf'(<section id="c{i}" class="clip ch") data-start="[\d.]+" data-duration="[\d.]+"', rf'\1 data-start="{a}" data-duration="{d}"', s)
s = re.sub(r'(data-composition-id="main" data-start="0") data-duration="[\d.]+"', rf'\1 data-duration="{end}"', s)
s = re.sub(r'(<div id="idx" class="clip") data-start="0" data-duration="[\d.]+"', rf'\1 data-start="0" data-duration="{end}"', s)
s = re.sub(r'(<div id="wm" class="clip") data-start="[\d.]+" data-duration="[\d.]+"', rf'\1 data-start="{starts[1]}" data-duration="{round(starts[7] - starts[1], 2)}"', s)
p.write_text(s)

# One voice track: each recording cleaned (low cut, gentle compression, even loudness) and placed at its chapter.
inputs, chains = [], []
for i, (f, a) in enumerate(zip(files, starts)):
    inputs += ["-i", str(f)]
    ms = int((a + LEAD) * 1000)
    chains.append(f"[{i}:a]aformat=channel_layouts=mono,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,"
                  f"loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000,adelay={ms}[v{i}]")
mix = "".join(f"[v{i}]" for i in range(8)) + f"amix=inputs=8:normalize=0,apad,atrim=0:{end}[out]"
out = VOICE / "voice-track.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(chains) + ";" + mix, "-map", "[out]", "-ar", "48000", str(out)], check=True)
print("chapters:", list(zip(starts, lens)))
print("total:", end, "s =", f"{int(end // 60)}:{end % 60:04.1f}")
print("voice track:", out)
