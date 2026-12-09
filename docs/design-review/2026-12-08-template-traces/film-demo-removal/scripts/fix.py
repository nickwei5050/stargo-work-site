import sys, subprocess, csv, io
from PIL import Image
import numpy as np

def ocr(img_path, scale=2):
    im = Image.open(img_path).convert('RGB')
    big = im.resize((im.width*scale, im.height*scale), Image.LANCZOS)
    big.save('/tmp/demofix/_ocr.png')
    out = subprocess.run(['tesseract','/tmp/demofix/_ocr.png','-','--psm','11','tsv'],capture_output=True,text=True).stdout
    out2 = subprocess.run(['tesseract','/tmp/demofix/_ocr.png','-','--psm','3','tsv'],capture_output=True,text=True).stdout
    words=[]
    for o in (out,out2):
        for r in csv.DictReader(io.StringIO(o), delimiter='\t', quoting=csv.QUOTE_NONE):
            if r['level']!='5' or not r['text'].strip(): continue
            x,y,w,h=[int(r[k])//scale for k in ('left','top','width','height')]
            words.append(dict(t=r['text'],x=x,y=y,w=w,h=h,line=(o is out, r['block_num'],r['par_num'],r['line_num'])))
    return im, words

def bg_of(a, x, y0, y1):
    col = a[y0:y1, max(0,x-1):x+2].reshape(-1,3)
    vals, counts = np.unique(col, axis=0, return_counts=True)
    return vals[counts.argmax()]

def ink_cols(a, x0, x1, y0, y1, bg, tol=18):
    seg = a[y0:y1, x0:x1].astype(int)
    d = np.abs(seg - bg.astype(int)).sum(axis=2)
    return (d > tol).any(axis=0)

def fix(path, out_path, debug=False):
    im, words = ocr(path)
    a = np.array(im)
    H, W = a.shape[:2]
    edits = []
    seen=set()
    for w in words:
        if not w['t'].upper().startswith('DEMO'): continue
        key=(w['x']//6, w['y']//6)
        if key in seen: continue
        seen.add(key)
        y0 = max(0, w['y']-2); y1 = min(H, w['y']+w['h']+3)
        x0 = w['x']
        # background: sample left of DEMO in the band
        bg = bg_of(a, max(0,x0-3), y0, y1)
        # scan right from x0 using ink columns to find end of DEMO (first gap >= gapmin after ~ 4 glyphs)
        right = min(W, x0 + w['w']*6 + 400)
        ink = ink_cols(a, x0, right, y0, y1, bg)
        # gaps
        runs=[]; inrun=False; start=0
        for i,v in enumerate(ink):
            if v and not inrun: inrun=True; start=i
            if not v and inrun: inrun=False; runs.append((start,i))
        if inrun: runs.append((start,len(ink)))
        if len(runs)<2: continue
        gaps=[(runs[i+1][0]-runs[i][1], i) for i in range(len(runs)-1)]
        glyph_h = w['h']
        space = max(2, int(glyph_h*0.22))
        # DEMO end: first gap >= space after covering >= 0.55*demo_width_est
        demo_w_est = glyph_h*2.6
        demo_end=None
        for g,i in gaps:
            if runs[i][1] >= demo_w_est*0.75 and g >= space:
                demo_end=i; break
        if demo_end is None: continue
        cut_from = x0 + runs[demo_end+1][0]   # start of next word
        # phrase end: continue runs while gaps < 3*space ... stop at big gap
        pe = demo_end+1
        while pe+1 < len(runs) and (runs[pe+1][0]-runs[pe][1]) < max(3*space, int(glyph_h*0.9)):
            pe += 1
        phrase_end = min(W, x0 + runs[pe][1] + 3)
        shift = cut_from - x0
        orig = a.copy()
        # how far right the background continues after the phrase
        R = phrase_end
        lim = min(W, phrase_end + shift + 60)
        ink_after = ink_cols(orig, phrase_end, lim, y0, y1, bg) if lim > phrase_end else np.array([], bool)
        free = 0
        for v in ink_after:
            if v: break
            free += 1
        if free >= shift + 4:
            R = phrase_end + shift + 2
            band = orig[y0:y1, cut_from:R].copy()
            a[y0:y1, x0:x0+band.shape[1]] = band
            a[y0:y1, x0+band.shape[1]:R] = orig[y0:y1, x0+band.shape[1]:R]
        else:
            band = orig[y0:y1, cut_from:phrase_end].copy()
            a[y0:y1, x0:x0+band.shape[1]] = band
            # per-row background from the original row, non-ink pixels near the phrase
            for yy in range(y0, y1):
                cols = list(range(max(0, x0-24), x0)) + list(range(phrase_end, min(W, phrase_end+max(4, free))))
                px = orig[yy, cols].astype(int)
                d = np.abs(px - bg.astype(int)).sum(axis=1)
                px = px[d <= 40] if (d <= 40).any() else px
                a[yy, x0+band.shape[1]:phrase_end] = np.median(px, axis=0).astype(np.uint8)
        edits.append(dict(word=w['t'], x0=x0, y0=y0, y1=y1, cut_from=cut_from, phrase_end=phrase_end, shift=shift))
    Image.fromarray(a).save(out_path)
    return edits

if __name__=='__main__':
    print(fix(sys.argv[1], sys.argv[2]))
