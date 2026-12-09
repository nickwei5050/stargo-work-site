import subprocess, os, sys, numpy as np
from PIL import Image
src, W, H, start, end, pre, base, outdir = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6], int(sys.argv[7]), sys.argv[8]
# decode frames [start, end) of src as rgb24 at native size
os.makedirs(outdir, exist_ok=True)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-vf', f"select='between(n\\,{start}\\,{end - 1})'", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
n = start; rep = 0
while n < end:
    buf = p.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    fr = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    key = f'{pre}_{n - base:03d}'
    edited = f'/tmp/film/out/{key}.png'
    if os.path.exists(edited):
        ref = np.asarray(Image.open(f'/tmp/film/all/{key}.png').convert('RGB')).astype(int)
        if (W, H) == (1920, 1080):
            d = np.abs(ref - fr.astype(int)).mean()
            if d > float(os.environ.get('TOL', '1.0')): raise SystemExit(f'frame {n} does not match {key}: {d}')
            Image.open(edited).save(f'{outdir}/{n:05d}.png'); rep += 1
        else:
            small = np.asarray(Image.fromarray(ref.astype(np.uint8)).resize((W, H), Image.LANCZOS)).astype(int)
            d = np.abs(small - fr.astype(int)).mean()
            if d > float(os.environ.get('TOL', '6.0')) + 0: raise SystemExit(f'frame {n} does not match {key} at {W}x{H}: {d}')
            Image.open(edited).convert('RGB').resize((W, H), Image.LANCZOS).save(f'{outdir}/{n:05d}.png'); rep += 1
    else:
        Image.fromarray(fr).save(f'{outdir}/{n:05d}.png')
    n += 1
print('frames', n - start, 'replaced', rep)
