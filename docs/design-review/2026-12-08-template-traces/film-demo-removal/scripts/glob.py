import cv2, numpy as np, json, sys
from PIL import Image
def load(pre, i):
    return np.asarray(Image.open(f'/tmp/film/all/{pre}_{i:03d}.png').convert('RGB'))
def card_mask(img):
    g = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)
    m = (g > 215).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    x, y, w, h = st[k, :4]
    mm = np.zeros_like(m); mm[y + 8:y + h - 8, x + 8:x + w - 8] = 1
    return mm, (int(x), int(y), int(w), int(h))
orb = cv2.ORB_create(nfeatures=6000, scaleFactor=1.2, nlevels=10, fastThreshold=10)
ref = load('a', 50); rm, rbox = card_mask(ref)
rg = cv2.cvtColor(ref, cv2.COLOR_RGB2GRAY)
# exclude right AI panel from the reference mask (content changes between scenes)
rm2 = rm.copy(); rm2[:, 1330:] = 0
kr, dr = orb.detectAndCompute(rg, rm2)
bf = cv2.BFMatcher(cv2.NORM_HAMMING)
out = {}
scenes = {'a': range(13, 55), 'b': range(13, 59), 'c': range(21, 51)}
for pre, rng in scenes.items():
    for i in rng:
        f = load(pre, i); fm, fbox = card_mask(f)
        fg = cv2.cvtColor(f, cv2.COLOR_RGB2GRAY)
        kf, df = orb.detectAndCompute(fg, fm)
        ms = bf.knnMatch(dr, df, k=2)
        good = [m for m, n in (p for p in ms if len(p) == 2) if m.distance < 0.75 * n.distance]
        src = np.float32([kr[m.queryIdx].pt for m in good]); dst = np.float32([kf[m.trainIdx].pt for m in good])
        A, inl = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=2.0, maxIters=5000)
        s = float(np.hypot(A[0, 0], A[1, 0])) if A is not None else None
        out[f'{pre}_{i:03d}'] = dict(A=A.tolist() if A is not None else None, inliers=int(inl.sum()) if inl is not None else 0, matches=len(good), scale=s, card=fbox)
        print(pre, i, len(good), out[f'{pre}_{i:03d}']['inliers'], round(s, 4) if s else None, [round(v, 1) for v in A[:, 2]] if A is not None else None, fbox, flush=True)
json.dump(out, open('/tmp/film/w/glob.json', 'w'), indent=1)
