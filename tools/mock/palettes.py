"""Backdrop options for Sam to pick from. python3 palettes.py OUTDIR [option ...]"""
import subprocess, sys, cv2, os
# option -> form, (key, fill, gloss, depth), page -> (seed, rotation, four colors)
OPT = {
 'A': ('silk', (1.30, .42, .30, 1.0), {'home': (6.2, 51, '1238f5 0b22c8 2f8bff 4a2cff'), 'online': (14.7, 56, '00b478 009c88 5cffb8 00a0b4'), 'marketing': (7.9, 88, 'f02638 c00a3c ff6a5a d0107a'), 'sales': (13.0, 19, '009fd0 0062d6 4fe8f5 1546e8'), 'operations': (19.8, -13, '7a2cf5 5a22e0 c88cff 3a2cff')}),
 'B': ('petal', (1.05, .42, .12, 1.0), {'home': (.30, 210, 'd8e8ff 2f6bff 12c4f5 4b3dff'), 'online': (0, 300, 'd0f9ea 00b57f 6ff0c8 008fa0'), 'marketing': (.6, 270, 'ffe0e4 ff3d44 ff8a9a d6123f'), 'sales': (.45, 240, 'd0f5fc 00a5d8 66e6f2 1467f0'), 'operations': (.15, 330, 'ebe2ff 7a45ff b88fff c02ad0')}),
 'C': ('halo', (.95, .42, .12, 1.0), {'home': (1, -120, '1238e8 1f5cff 2f9bff 9be4ff'), 'online': (1, -150, '007a5c 00a574 1ed69a b8ffe0'), 'marketing': (1, -60, 'c80f35 f02a3c ff5a5f ffc2c8'), 'sales': (1, -30, '006f9e 0098c8 1fc6e6 c0f7ff'), 'operations': (1, -165, '5420d6 7a3cff a673ff e6d4ff')}),
 'D': ('sheet', (1.10, .44, .06, 1.0), {'home': (2.0, 48, 'e8f1ff 8fc4ff 1f62ff 0a34e8'), 'online': (1.5, 31, 'e6f8ff 7fdcff 1aa4ff 1260f0'), 'marketing': (4.5, 133, '1238f0 2f74ff 9ccaff eef5ff'), 'sales': (2.5, 65, 'eef4ff 5a9cff 0f3cf0 74c8ff'), 'operations': (.5, -3, 'eceeff 97a6ff 3f4dff 2424d8')})}
SITES = {'1': ('silk', (.98, .40, .22, .75), (7.9, 88, 'e9edf2 dbe1e8 fbfcfe d3dae4')), '2': ('halo', (.78, .36, .10, .9), (1, -60, 'b9daf5 cfe6fa e2f2fe f7fcff')), '3': ('petal', (.84, .44, .06, .5), (0, 300, 'f6f4fa ece6fa dff1f7 fae9ef')), '4': ('sheet', (.96, .34, .05, 1.7), (4.5, 133, 'ececeb f6f6f5 f1f1f0 fafafa'))}
def draw(form, k, spec, w, h, out):
    seed, rot, cols = spec; tmp = out + '.ppm'; S = 1.25
    subprocess.run(['/tmp/mk/light', form, str(seed), str(rot), str(int(w * S)), str(int(h * S)), tmp, *[c.rjust(6, '0') for c in cols.split()], *map(str, k)], check=True)
    cv2.imwrite(out, cv2.resize(cv2.imread(tmp), (w, h), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 95]); os.remove(tmp)
if __name__ == '__main__':
    o = sys.argv[1]; only = sys.argv[2:]
    for n, (f, k, pages) in OPT.items():
        if only and n not in only: continue
        for p, s in pages.items(): draw(f, k, s, 1856, 1520, f'{o}/{n}-{p}.jpg'); draw(f, k, s, 1062, 1010, f'{o}/{n}-{p}-phone.jpg')
    for n, (f, k, s) in SITES.items():
        if only and 's' + n not in only: continue
        draw(f, k, s, 1776, 1290, f'{o}/s{n}.jpg'); draw(f, k, s, 1062, 1720, f'{o}/s{n}-phone.jpg')
