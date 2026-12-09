import sys, json, os
sys.path.insert(0, '/tmp/film')
import numpy as np, cv2
from PIL import Image
import fixv

G = json.load(open('/tmp/film/w/glob.json'))
def load(key):
    return np.asarray(Image.open(f'/tmp/film/all/{key}.png').convert('RGB'))
def A_of(key):
    return np.array(G[key]['A'], dtype=np.float64)
def M3(A): return np.vstack([A, [0, 0, 1]])
def compose(A2, A1):  # A2 after A1
    return (M3(A2) @ M3(A1))[:2]
def inv(A): return np.linalg.inv(M3(A))[:2]
def card_interior(key, margin=10):
    x, y, w, h = G[key]['card']
    return (x + margin, y + margin, x + w - margin, y + h - margin)
def card_mask(key, shape, margin=8):
    x0, y0, x1, y1 = card_interior(key, margin)
    m = np.zeros(shape[:2], np.float32); m[y0:y1, x0:x1] = 1
    return m

# occurrences in content (a_050) coordinates; extent = whole edited line
OCC = {
    'chip':   dict(word=dict(t='DEMOC300', x=821, y=210, w=86, h=13), extent=(812, 200, 1345, 236)),
    'nordic': dict(word=dict(t='DEMO', x=450, y=432, w=48, h=12), extent=(442, 427, 676, 450)),
    'msg':    dict(word=dict(t='DEMO', x=933, y=419, w=51, h=14), extent=(925, 413, 1308, 443)),
    'global': dict(word=dict(t='DEMO', x=451, y=712, w=48, h=12), extent=(442, 707, 672, 730)),
    'ocean':  dict(word=dict(t='DEMO', x=451, y=912, w=48, h=12), extent=(442, 906, 676, 930)),
}
REFS = {'a': [13, 50], 'b': [14, 37, 58], 'c': [22, 38, 50]}
SCENES = {'a': (13, 54), 'b': (13, 58), 'c': (21, 50)}

def map_rect(A, r):
    xs = [r[0], r[2]]; ys = [r[1], r[3]]
    pts = np.array([[x, y, 1.0] for x in xs for y in ys]) @ A.T
    return (pts[:, 0].min(), pts[:, 1].min(), pts[:, 0].max(), pts[:, 1].max())

def inside(r, c):
    return r[0] >= c[0] and r[1] >= c[1] and r[2] <= c[2] and r[3] <= c[3]

def edit_badge(orig, rect):
    a = orig.copy()
    x0, y0, x1, y1 = [int(round(v)) for v in rect]
    ref = np.median(orig[max(0, y0 - 3):y0 - 1, x0:x1].reshape(-1, 3), axis=0).astype(np.uint8)
    # tighten to the orange component
    sub = orig[y0:y1, x0:x1].astype(int)
    m = (np.abs(sub - np.array([236, 192, 132])).sum(axis=2) < 60) | (np.abs(sub - ref.astype(int)).sum(axis=2) > 40)
    ys, xs = np.nonzero(m)
    bx0, by0, bx1, by1 = x0 + xs.min() - 2, y0 + ys.min() - 2, x0 + xs.max() + 3, y0 + ys.max() + 3
    ok = fixv.vfill(orig, a, by0, by1, bx0, bx1, ref, tol=30)
    if not ok:
        a[by0:by1, bx0:bx1] = ref
    return a, (bx0, by0, bx1, by1)

def refine_word(orig, w):
    # the mapped box is only approximate: put the word's right end at the space after DEMO
    x, y, ww, h = w['x'], w['y'], w['w'], w['h']
    reg = orig[y:y + h, max(0, x - 4):x + int(1.7 * ww)].reshape(-1, 3)
    vals, cnts = np.unique(reg, axis=0, return_counts=True); bg = vals[cnts.argmax()].astype(int)
    xa = max(0, x - 4); seg = orig[y - 1:y + h + 1, xa:x + int(1.7 * ww)].astype(int)
    prof = np.abs(seg - bg).sum(axis=2).max(axis=0)
    thr = max(18, int(0.25 * prof.max()))
    ink = prof > thr
    first = int(np.argmax(ink)); x0 = xa + first
    need = max(2, int(round(0.18 * h)))
    i = first + int(0.6 * ww); run = 0
    while i < len(ink):
        if not ink[i]:
            run += 1
            if run >= need: break
        else:
            run = 0
        i += 1
    end = xa + i - run + 1
    return dict(t='DEMO', x=x0, y=y, w=end - x0, h=h)

# 1. build edits on every ref
edits = {}  # (scene, ref, occ) -> dict(E=..., region=(x0,y0,x1,y1) in ref coords)
for sc, refs in REFS.items():
    for r in refs:
        key = f'{sc}_{r:03d}'
        orig = load(key); A = A_of(key); ci = card_interior(key, 3)
        for name, o in OCC.items():
            if 'badge' in o:
                if not inside(map_rect(A, o['badge']), card_interior(key, 2)): continue
            else:
                if not inside(map_rect(A, o['extent']), card_interior(key, 22)): continue
            if 'badge' in o:
                E, reg = edit_badge(orig, map_rect(A, o['badge']))
            else:
                w = o['word']; s = float(np.hypot(A[0, 0], A[1, 0]))
                p = A @ np.array([w['x'], w['y'], 1.0])
                ww = dict(t=w['t'], x=int(round(p[0])), y=int(round(p[1])), w=int(round(w['w'] * s)), h=int(round(w['h'] * s)))
                if ww['t'] == 'DEMO':
                    ww = refine_word(orig, ww)
                E, ed = fixv.fix_arr(orig, [ww], 24)
                if not ed:
                    print('NO EDIT', key, name); continue
                e = ed[0]
                # faint anti-aliasing left of the D (video blur) that fixv's ink test does not see
                y0e, y1e = e['y0'], e['y1']
                for c in (e['x0'] - 2, e['x0'] - 1):
                    seg = orig[y0e:y1e, c].astype(int)
                    top = np.median(orig[y0e - 3:y0e, c].astype(int), axis=0); bot = np.median(orig[y1e:y1e + 3, c].astype(int), axis=0)
                    ref = (top + bot) / 2
                    dev = np.abs(seg - ref).sum(axis=1).max()
                    if 0 < dev <= 70:
                        nn = y1e - y0e + 1
                        for ii, yy in enumerate(range(y0e, y1e)):
                            f = (ii + 1) / nn
                            E[yy, c] = np.clip(top * (1 - f) + bot * f + 0.5, 0, 255).astype(np.uint8)
                reg = (e['x0'] - 3, e['y0'], e['phrase_end'] + 2, e['y1'])
            edits[(sc, r, name)] = dict(E=E, region=reg)
            print('edit', key, name, [int(v) for v in reg], flush=True)

# 2. propagate
os.makedirs('/tmp/film/out', exist_ok=True)
crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 80, 1e-5)
log = {}
for sc, (f0, f1) in SCENES.items():
    for i in range(f0, f1 + 1):
        key = f'{sc}_{i:03d}'
        F = load(key).astype(np.float32); out = F.copy()
        Fg = cv2.cvtColor(F.astype(np.uint8), cv2.COLOR_RGB2GRAY)
        Ai = A_of(key); si = float(np.hypot(Ai[0, 0], Ai[1, 0]))
        cm = card_mask(key, F.shape, 4); cm0 = card_mask(key, F.shape, 0)
        cmu = (cm > 0).astype(np.uint8)
        log[key] = []
        for name, o in OCC.items():
            # is any part of this occurrence inside the card in this frame?
            ext_i = map_rect(Ai, o['extent'])
            ci = card_interior(key, 4)
            if ext_i[2] < ci[0] or ext_i[0] > ci[2] or ext_i[3] < ci[1] or ext_i[1] > ci[3]: continue
            cands = [(s2, r) for (s2, r, n2) in edits if n2 == name]
            if not cands:
                log[key].append((name, 'NO REF')); print('NO REF', key, name); continue
            lr = lambda c: abs(np.log(si / np.hypot(*A_of(f'{c[0]}_{c[1]:03d}')[:, 0])))
            same_sc = [c for c in cands if c[0] == sc]
            if same_sc and min(map(lr, same_sc)) <= 0.2:
                s2, r = min(same_sc, key=lr)
            else:
                s2, r = min(cands, key=lambda c: (lr(c), c[0] != sc))
            rkey = f'{s2}_{r:03d}'
            R = load(rkey); ed = edits[(s2, r, name)]; E = ed['E']
            M = compose(Ai, inv(A_of(rkey)))  # ref -> frame
            x0, y0, x1, y1 = ed['region']
            pad = 18
            rc = card_interior(rkey, 3)
            wx0, wy0 = max(rc[0], x0 - pad), max(rc[1], y0 - pad); wx1, wy1 = min(rc[2], x1 + pad), min(rc[3], y1 + pad)
            T = cv2.cvtColor(R[wy0:wy1, wx0:wx1], cv2.COLOR_RGB2GRAY).astype(np.float32)
            W0 = M.copy(); W0[:, 2] = M[:, :2] @ np.array([wx0, wy0]) + M[:, 2]
            W = W0.astype(np.float32).copy()
            try:
                cc, W = cv2.findTransformECC(T, Fg.astype(np.float32), W, cv2.MOTION_AFFINE, crit, cmu, 3)
            except cv2.error as ex:
                cc = None; W = W0.astype(np.float32)
            dW = float(np.abs(W - W0.astype(np.float32))[:, 2].max())
            note = f'cc={cc if cc is None else round(cc, 3)} dW={dW:.2f}'
            if cc is None or cc < 0.95 or dW > 30:
                vis = map_rect(Ai, o['extent']); ci0 = card_interior(key, 0)
                rows = min(vis[3], ci0[3]) - max(vis[1], ci0[1])
                if rows < 8 or (cc is not None and cc >= 0.9 and dW < 12):
                    W = W0.astype(np.float32); note = 'sliver: global transform ' + note
                else:
                    log[key].append((name, rkey, f'SKIP ecc cc={cc} dW={dW:.1f}')); print('SKIP', key, name, rkey, cc, dW); continue
            Hh, Ww = F.shape[:2]
            Rw = cv2.warpAffine(R[wy0:wy1, wx0:wx1].astype(np.float32), W, (Ww, Hh), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
            Ew = cv2.warpAffine(E[wy0:wy1, wx0:wx1].astype(np.float32), W, (Ww, Hh), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
            win = np.ones((wy1 - wy0, wx1 - wx0), np.float32)
            winw = cv2.warpAffine(win, W, (Ww, Hh), flags=cv2.INTER_NEAREST) * cm
            reg = np.zeros_like(win); reg[y0 - wy0:y1 - wy0, x0 - wx0:x1 - wx0] = 1
            regw = cv2.warpAffine(reg, W, (Ww, Hh), flags=cv2.INTER_LINEAR)
            regw = cv2.GaussianBlur(regw, (0, 0), 0.8) * cm0
            # blur + gain match on the window
            sel = winw > 0.5
            best = None
            for sig in (0, 0.4, 0.7, 1.0, 1.4, 1.9):
                Rb = cv2.GaussianBlur(Rw, (0, 0), sig) if sig else Rw
                g = []; res = 0
                for ch in range(3):
                    xch = Rb[..., ch][sel]; ych = F[..., ch][sel]
                    Xm = np.vstack([xch, np.ones_like(xch)]).T
                    coef, *_ = np.linalg.lstsq(Xm, ych, rcond=None)
                    g.append(coef); res += float(np.mean((Xm @ coef - ych) ** 2))
                if best is None or res < best[0]: best = (res, sig, g)
            res, sig, g = best
            gains = [c[0] for c in g]
            if res ** 0.5 > 20 or min(gains) < 0.8 or max(gains) > 1.2:
                log[key].append((name, rkey, f'SKIP fit res={res ** 0.5:.1f} gains={gains}')); print('SKIP fit', key, name, rkey, res ** 0.5, gains); continue
            Rb = cv2.GaussianBlur(Rw, (0, 0), sig) if sig else Rw
            Eb = cv2.GaussianBlur(Ew, (0, 0), sig) if sig else Ew
            gain = np.array([c[0] for c in g], np.float32); off = np.array([c[1] for c in g], np.float32)
            P = Eb * gain[None, None, :] + off[None, None, :]
            out = out * (1 - regw[..., None]) + P * regw[..., None]
            log[key].append((name, rkey, note, round(sig, 1), [round(float(v), 3) for v in gain], round(res ** 0.5, 2)))
        # the 合成数据 badge: erase it in place from this frame's own top-bar pixels
        bx = map_rect(Ai, (1560, 50, 1720, 115))
        x0c, y0c, x1c, y1c = card_interior(key, 0)
        X0, Y0, X1, Y1 = int(max(bx[0], x0c)), int(max(bx[1], y0c)), int(min(bx[2], x1c)), int(min(bx[3], y1c))
        if X1 - X0 > 10 and Y1 - Y0 > 4:
            sub = F[Y0:Y1, X0:X1]
            m = (np.abs(sub - np.array([236, 192, 132], np.float32)).sum(axis=2) < 60).astype(np.uint8)
            m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 5), np.uint8))
            n, lab, st, _ = cv2.connectedComponentsWithStats(m)
            if n > 1:
                k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
                x, y, w, h, area = st[k]
                if area >= 30:
                    bx0, by0, bx1, by1 = X0 + x - 3, Y0 + y - 3, X0 + x + w + 3, Y0 + y + h + 3
                    # row by row, straight across from the clean top bar left and right of the badge;
                    # also the rows above it where the card's top edge blends into the frame
                    ya = max(0, by0 - 8)
                    for yy in range(ya, by1 + 1):
                        L = np.median(F[yy, bx0 - 4:bx0], axis=0); Rr = np.median(F[yy, bx1:bx1 + 4], axis=0)
                        t = (np.arange(bx1 - bx0, dtype=np.float32) + 1) / (bx1 - bx0 + 1)
                        out[yy, bx0:bx1] = L[None, :] * (1 - t[:, None]) + Rr[None, :] * t[:, None]
                    log[key].append(('badge', 'self', [int(bx0), int(ya), int(bx1), int(by1)]))
        Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).save(f'/tmp/film/out/{key}.png')
        print(key, log[key], flush=True)
json.dump(log, open('/tmp/film/w/fixlog.json', 'w'), indent=1, default=str)
