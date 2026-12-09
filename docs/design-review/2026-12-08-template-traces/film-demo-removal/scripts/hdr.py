import subprocess, sys, re
def ps(path):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-c:v', 'copy', '-bsf:v', 'trace_headers', '-frames:v', '1', '-f', 'null', '-'], capture_output=True, text=True).stderr
    L = [re.sub(r'^\[trace_headers @ [^\]]*\] ', '', l) for l in out.splitlines() if 'trace_headers' in l]
    res = {}; cur = None
    for l in L:
        if 'Sequence Parameter Set' in l: cur = 'sps'; res[cur] = []; continue
        if 'Picture Parameter Set' in l: cur = 'pps'; res[cur] = []; continue
        if re.search(r'Supplementary|Access Unit|Slice|Unit \d', l): cur = None; continue
        if cur:
            parts = l.split()
            if len(parts) >= 3: res[cur].append(' '.join(parts[1:2] + parts[-1:]))
            if 'rbsp_stop' in l or 'rbsp_alignment' in l: cur = None
    return res
a = ps(sys.argv[1]); b = ps(sys.argv[2])
for k in ('sps', 'pps'):
    print(k, len(a.get(k, [])), len(b.get(k, [])), 'IDENTICAL' if a.get(k) == b.get(k) else 'DIFF')
    if a.get(k) != b.get(k):
        for x, y in zip(a[k], b[k]):
            if x != y: print('  ', x, '|', y)
