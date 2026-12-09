import numpy as np, cv2, json, sys
from PIL import Image
# DEMO word templates from a_050 originals (list item, message, chip)
src = cv2.cvtColor(np.asarray(Image.open('/tmp/film/all/a_050.png').convert('RGB')), cv2.COLOR_RGB2GRAY).astype(np.float32)
T = {'list': src[429:447, 447:500], 'msg': src[416:436, 930:986], 'chip': src[207:226, 818:870]}
G = json.load(open('/tmp/film/w/glob.json'))
which = sys.argv[1]  # 'all' or 'out'
res = {}
for key in G:
    img = cv2.cvtColor(np.asarray(Image.open(f'/tmp/film/{which}/{key}.png').convert('RGB')), cv2.COLOR_RGB2GRAY).astype(np.float32)
    x, y, w, h = G[key]['card']; img = img[y:y + h, x:x + w]
    s = G[key]['scale']; best = (0, None)
    for name, t in T.items():
        for f in (0.92, 1.0, 1.08):
            sc = s * f
            tt = cv2.resize(t, (max(8, int(t.shape[1] * sc)), max(6, int(t.shape[0] * sc))), interpolation=cv2.INTER_AREA)
            r = cv2.matchTemplate(img, tt, cv2.TM_CCOEFF_NORMED)
            _, mx, _, loc = cv2.minMaxLoc(r)
            if mx > best[0]: best = (mx, (name, round(sc, 2), loc[0] + x, loc[1] + y))
    res[key] = best
    print(key, round(best[0], 3), best[1], flush=True)
json.dump(res, open(f'/tmp/film/w/demofind_{which}.json', 'w'), default=str)
