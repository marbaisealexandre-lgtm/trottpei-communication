# Place chaque phrase de la prise de Grégory au bon moment du reel (30 s)
import subprocess, sys
src, pei, out_dir = sys.argv[1], sys.argv[2], sys.argv[3]
SEG = [  # (début source, fin source, début dans le reel) en secondes
 (0.00, 1.75, 0.25), (2.10, 2.95, 3.05), (3.55, 4.45, 4.72), (5.15, 6.98, 6.38),
 (6.98, 8.45, 8.45), (8.95, 10.88, 10.5), (10.88, 11.78, 12.6), (11.78, 12.80, 14.55),
 (12.80, 13.58, 16.3), (13.58, 14.62, 17.25), (14.70, 15.78, 18.4), (15.78, 17.98, 20.15),
 (18.12, 20.55, 23.55), (20.80, 22.52, 27.7)]
def build(first, name):
    inputs, filters = [], []
    for i, (a, b, t) in enumerate(SEG):
        f, a2, b2 = (first if i == 0 else (src, a, b))
        inputs += ["-i", f]
        d = b2 - a2
        filters.append(f"[{i}:a]atrim={a2}:{b2},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={max(0,d-0.04)}:d=0.04,adelay={int(t*1000)}|{int(t*1000)}[s{i}]")
    mix = "".join(f"[s{i}]" for i in range(len(SEG))) + f"amix=inputs={len(SEG)}:normalize=0,apad=whole_dur=30,atrim=0:30[o]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters + [mix]), "-map", "[o]", "-c:a", "libmp3lame", "-b:a", "192k", f"{out_dir}/{name}"], check=True)
    print(name)
build((src, 0.0, 1.75), "voixoff.mp3")
build((pei, 0.0, float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",pei],capture_output=True,text=True).stdout)), "voixoff-pei.mp3")
