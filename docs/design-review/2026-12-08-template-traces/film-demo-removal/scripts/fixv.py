import sys, re, json, os, hashlib
sys.path.insert(0, '/tmp/demofix')
from fix import ocr, bg_of, ink_cols
from PIL import Image
import numpy as np

def runs_of(mask):
    runs = []; inrun = False; s = 0
    for i, v in enumerate(mask):
        if v and not inrun: inrun = True; s = i
        if not v and inrun: inrun = False; runs.append((s, i))
    if inrun: runs.append((s, len(mask)))
    return runs

def ocr_cached(path):
    key = hashlib.sha1(open(path, 'rb').read()).hexdigest()
    cp = f'/tmp/demofix/ocrcache/{key}.json'
    if os.path.exists(cp):
        return json.load(open(cp))
    _, words = ocr(path)
    os.makedirs('/tmp/demofix/ocrcache', exist_ok=True)
    json.dump(words, open(cp, 'w'))
    return words

def same(p, q, tol=None):
    tol = TOLG if tol is None else tol
    return int(np.abs(p.astype(int) - q.astype(int)).sum()) <= tol

def col_uniform_as(a, x, y0, y1, ref, tol=None):
    tol = TOLG if tol is None else tol
    seg = a[y0:y1, x].astype(int)
    return bool((np.abs(seg - ref.astype(int)).sum(axis=1) <= tol).all())

def vfill(orig, a, y0, y1, fa, fb, ref, tol=None, reach=None):
    tol = TOLG if tol is None else tol
    H = orig.shape[0]
    if fb <= fa: return True
    reach = reach or 2 * (y1 - y0) + 4
    def blank(y):
        if y < 0 or y >= H: return False
        seg = orig[y, fa:fb].astype(int)
        return bool((np.abs(seg - ref.astype(int)).sum(axis=1) <= tol).all())
    tops = [y for y in range(y0 - 1, max(-1, y0 - 1 - reach), -1) if blank(y)][:4]
    bots = [y for y in range(y1, min(H, y1 + reach)) if blank(y)][:4]
    if not tops and not bots: return False
    def smooth(rows):
        r = np.median(orig[rows, fa:fb].astype(float), axis=0)
        k = 3
        pad = np.pad(r, ((k, k), (0, 0)), mode='edge')
        return np.stack([np.median(pad[i:i + 2 * k + 1], axis=0) for i in range(r.shape[0])])
    rt = smooth(tops) if tops else smooth(bots)
    rb = smooth(bots) if bots else rt
    n = y1 - y0 + 1
    for i, yy in enumerate(range(y0, y1)):
        f = (i + 1) / n
        a[yy, fa:fb] = np.clip(rt * (1 - f) + rb * f + 0.5, 0, 255).astype(np.uint8)
    return True

TOLG = 24
def fix_arr(orig, words, tol=24):
    global TOLG
    TOLG = tol
    a = orig.copy()
    H, W = a.shape[:2]
    edits = []; seen = []
    for w in words:
        t = w['t']
        if not t.upper().startswith('DEMO'): continue
        x0, wy, ww, h = w['x'], w['y'], w['w'], w['h']
        if any(abs(x0 - sx) < 6 and abs(wy - sy) < 6 for sx, sy in seen): continue
        seen.append((x0, wy))
        reg = orig[wy:wy + h, max(0, x0 - 4):x0 + ww].reshape(-1, 3)
        vals, cnts = np.unique(reg, axis=0, return_counts=True)
        bg = vals[cnts.argmax()]
        # 1. where DEMO ends
        if re.fullmatch(r'DEMO[^A-Za-z0-9]*', t, re.I):
            demo_end = x0 + ww
        else:
            ink = ink_cols(orig, x0, x0 + ww, wy, wy + h, bg)
            rr = runs_of(ink)
            gaps = [(rr[i + 1][0] - rr[i][1], rr[i][1]) for i in range(len(rr) - 1) if rr[i][1] >= 0.3 * ww]
            if gaps:
                demo_end = x0 + max(gaps)[1]
            else:
                seg = orig[wy:wy + h, x0:x0 + ww].astype(int)
                prof = np.abs(seg - bg.astype(int)).sum(axis=2).sum(axis=0)
                lo, hi = int(3.2 * h), min(ww - 1, int(4.6 * h))
                if hi <= lo:
                    print('skip merged no gap', t, x0, wy); continue
                m = lo + int(np.argmin(prof[lo:hi]))
                thr = 0.3 * prof.max()
                nxt = next((i for i in range(m + 1, ww) if prof[i] > thr), None)
                if nxt is None:
                    print('skip merged no next', t, x0, wy); continue
                demo_end = x0 + m
                print('merged', t, 'demo_end', m, 'next', nxt)
        # true left edge of the D: OCR boxes can start a pixel or two inside the stroke
        ox0 = x0
        while x0 > 0 and ox0 - x0 < max(2, int(0.3 * h)) and ink_cols(orig, x0 - 1, x0, wy, wy + h, bg)[0]: x0 -= 1
        if ox0 - x0 >= max(2, int(0.3 * h)): x0 = ox0
        # if the box stops inside the O, walk to the end of the stroke first
        od = demo_end
        while demo_end < W and demo_end - od < max(2, int(0.3 * h)) and ink_cols(orig, demo_end, demo_end + 1, wy, wy + h, bg)[0]: demo_end += 1
        if demo_end - od >= max(2, int(0.3 * h)): demo_end = od
        segd = np.abs(orig[wy:wy + h, x0:demo_end].astype(int) - bg.astype(int)).sum(axis=2)
        strength = int(segd.max()) if segd.size else 60
        thr = max(18, int(0.25 * strength))
        ink = ink_cols(orig, demo_end, min(W, demo_end + 3 * h), wy, wy + h, bg, tol=thr)
        idx = np.argmax(ink) if ink.any() else None
        if idx is None:
            print('skip no next word', t, x0, wy); continue
        cut_from = demo_end + int(idx)
        shift = cut_from - x0
        # 2. pill check: column just left of DEMO, inside the container
        cx = max(0, x0 - 2)
        cy0 = wy
        while cy0 > 0 and wy - cy0 < 2 * h and same(orig[cy0 - 1, cx], bg): cy0 -= 1
        cy1 = wy + h
        while cy1 < H and cy1 - (wy + h) < 2 * h and same(orig[cy1, cx], bg): cy1 += 1
        pill = (wy - cy0) < 1.5 * h and (cy1 - wy - h) < 1.5 * h and cy0 > 3 and cy1 < H - 3
        if pill:
            outer = orig[cy0 - 3, x0]
            xa, xb = max(0, x0 - 2 * h), min(W, x0 + 4 * h)
            def row_uniform(y):
                seg = orig[y, xa:xb].astype(int)
                return bool((np.abs(seg - outer.astype(int)).sum(axis=1) <= TOLG).all())
            pill = (not same(outer, bg)) and row_uniform(cy0 - 3) and row_uniform(min(H - 1, cy1 + 2))
        if pill:
            outer = orig[cy0 - 3, x0]
            ry0, ry1 = max(0, cy0 - 2), min(H, cy1 + 2)
            # find end of the run of pills: a stretch of outer-coloured columns >= 3h
            x = cut_from; run = 0; row_end = None
            ya, yb = ry0 - h, ry1 + h
            while x < W:
                if col_uniform_as(orig, x, ry0, ry1, outer):
                    run += 1
                    if run >= 3 * h: row_end = x - run + 1; break
                else:
                    if run >= 2 and ya >= 0 and yb < H and not same(orig[ya, x], outer, 40) and not same(orig[yb, x], outer, 40) and not same(orig[(ry0 + ry1) // 2, x], outer, 40):
                        row_end = x - run + 1; print('pill row stops at a frame line', t, x0, wy, x); break
                    run = 0
                x += 1
            if row_end is None: row_end = W - run if run else W
            band = orig[ry0:ry1, cut_from:row_end].copy()
            a[ry0:ry1, x0:x0 + band.shape[1]] = band
            if not vfill(orig, a, ry0, ry1, row_end - shift, row_end, outer):
                fc = min(row_end, W - 1)
                a[ry0:ry1, row_end - shift:row_end] = orig[ry0:ry1, fc:fc + 1]
                print('pill fill fallback', t, x0, wy)
            edits.append(dict(word=t, kind='pill', x0=x0, y0=ry0, y1=ry1, cut_from=cut_from, phrase_end=row_end, shift=shift))
            continue
        # 3. plain text: phrase end on the word band
        right = min(W, cut_from + 60 * h)
        ink = ink_cols(orig, cut_from, right, wy, wy + h, bg, tol=thr)
        rr = runs_of(ink)
        if not rr:
            print('skip no phrase', t, x0, wy); continue
        pe = 0
        maxgap = max(3 * max(2, int(h * 0.22)), int(h * 0.9))
        def is_vline(r):
            if r[1] - r[0] > 4: return False
            ys = [wy - int(0.8 * h), wy + h // 2, wy + h + int(0.8 * h)]
            if ys[0] < 0 or ys[2] >= H: return False
            for c in range(cut_from + r[0], cut_from + r[1]):
                for yy in ys:
                    if int(np.abs(orig[yy, c].astype(int) - bg.astype(int)).sum()) <= thr: return False
            return True
        if is_vline(rr[0]):
            print('skip phrase starts at a line', t, x0, wy); continue
        while pe + 1 < len(rr) and rr[pe + 1][0] - rr[pe][1] < maxgap and not is_vline(rr[pe + 1]): pe += 1
        phrase_end = min(W, cut_from + rr[pe][1] + 2)
        # vertical extent: rows with ink over [x0, phrase_end], bounded
        def row_has_ink(y):
            seg = orig[y, x0:phrase_end].astype(int)
            return bool((np.abs(seg - bg.astype(int)).sum(axis=1) > thr).any())
        y0 = wy
        while y0 > 0 and wy - y0 < int(0.45 * h) + 1 and row_has_ink(y0 - 1): y0 -= 1
        y1 = wy + h
        while y1 < H and y1 - (wy + h) < int(0.6 * h) + 1 and row_has_ink(y1): y1 += 1
        y0 = max(0, y0 - (1 if y0 > 0 and not row_has_ink(y0 - 1) else 0))
        y1 = min(H, y1 + (1 if y1 < H and not row_has_ink(y1) else 0))
        band = orig[y0:y1, cut_from:phrase_end].copy()
        a[y0:y1, x0:x0 + band.shape[1]] = band
        fa, fb = x0 + band.shape[1], phrase_end
        if vfill(orig, a, y0, y1, fa, fb, bg):
            mode = 'vfill'
        else:
            for yy in range(y0, y1):
                cols = list(range(max(0, x0 - 24), x0)) + list(range(phrase_end, min(W, phrase_end + 8)))
                px = orig[yy, cols].astype(int)
                d = np.abs(px - bg.astype(int)).sum(axis=1)
                px = px[d <= 40] if (d <= 40).any() else px
                a[yy, fa:fb] = np.median(px, axis=0).astype(np.uint8)
            mode = 'median'
        edits.append(dict(word=t, kind='text', mode=mode, x0=x0, y0=y0, y1=y1, cut_from=cut_from, phrase_end=phrase_end, shift=shift))
    return a, edits
