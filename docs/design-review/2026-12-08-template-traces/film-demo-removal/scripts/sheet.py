import sys, json, numpy as np
sys.path.insert(0, '/tmp/film')
from PIL import Image
G = json.load(open('/tmp/film/w/glob.json'))
OCCX = {'chip': (812, 200, 1345, 236), 'nordic': (442, 427, 676, 450), 'msg': (925, 413, 1308, 443), 'global': (442, 707, 672, 730), 'ocean': (442, 906, 676, 930), 'badge': (1560, 60, 1720, 106)}
keys = sys.argv[2:]; occs = sys.argv[1].split(',')
rows = []
for key in keys:
    A = np.array(G[key]['A']); a = Image.open(f'/tmp/film/all/{key}.png').convert('RGB'); b = Image.open(f'/tmp/film/out/{key}.png').convert('RGB')
    for o in occs:
        r = OCCX[o]; p0 = A @ [r[0], r[1], 1]; p1 = A @ [r[2], r[3], 1]
        box = (int(p0[0]) - 10, int(p0[1]) - 8, int(p1[0]) + 10, int(p1[1]) + 8)
        x, y, w, h = G[key]['card']; box = (max(box[0], x), max(box[1], y), min(box[2], x + w), min(box[3], y + h))
        if box[2] - box[0] < 20 or box[3] - box[1] < 8: continue
        ca = a.crop(box); cb = b.crop(box); s = 2
        ca = ca.resize((ca.width * s, ca.height * s), Image.NEAREST); cb = cb.resize((cb.width * s, cb.height * s), Image.NEAREST)
        rows.append((key + ' ' + o, ca, cb))
W = max(r[1].width for r in rows); H = sum(r[1].height * 2 + 12 for r in rows)
sh = Image.new('RGB', (W, H), 'white'); y = 0
from PIL import ImageDraw
d = ImageDraw.Draw(sh)
for t, ca, cb in rows:
    sh.paste(ca, (0, y)); sh.paste(cb, (0, y + ca.height + 2)); d.text((W - 160, y + 2), t, fill='red'); y += ca.height * 2 + 12
sh.save('/tmp/film/w/sheet.png'); print(sh.size)
