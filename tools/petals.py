"""Draws the backdrops: Petals, one design in many color sets, four or six angles each. Pure math (petals.c), no photo and no image model.
   python3 tools/petals.py [set ...]      writes site/backdrops/petal-<set>-<1..6>.webp and the phone cuts
Six sets are Macro's own stops, light to dark, copied from TutorialWallpaper.tsx (their public repo). A petal runs from one stop to the next, as theirs does. Silver is ours, for /sites."""
import subprocess, sys, os, tempfile, cv2
from pathlib import Path
HERE = Path(__file__).resolve().parent; OUT = HERE.parent / 'site/backdrops'; BIN = Path(tempfile.gettempdir()) / 'cinder-petals'
SETS = {'home': 'd5e8ef 91b7ce 657fbc 424a86', 'tasks': 'c4eee3 49ac9c 237b80 16425e', 'calls': 'ffd8cc e88b88 b95175 672650', 'docs': 'd2eaff 74b6d8 357fae 1b477c', 'mail': 'ead0ed cc65a2 971db7 450586', 'chat': 'e2dbff 9c86dd 6254b2 30256d', 'silver': 'fafbfd e6ebf0 ced6df b6c0cb',
  # one family for each page that is not part of a build: day, pricing, the consultation, the command center, the site check, then the company pages
  'amber': 'f3c3a2 cf7a4c 7a3b45 1d1a33', 'paper': 'f3ebe0 d6c5b0 86756a 2a2422', 'forest': 'd5e4d6 74a184 2d5f48 11301f', 'graphite': 'c2e6ec 4f9fb0 2f4a56 14181c', 'signal': 'f6b99d d9602f 4d3632 161416',
  'clay': 'ecd6cb bd8a78 7b4c42 33201f', 'moss': 'e1e5d3 a0a886 5d6849 23291b', 'steel': 'd8e0e9 8ea1b6 4b6079 1c2938', 'rosewood': 'efd6d8 ba7d85 78424f 34192a', 'mint': 'd5ede6 7fbcae 387a72 143a3c', 'dusk': 'e6dbea a68cb2 65507a 281f3b', 'cobalt': 'd3defa 7c9be8 3a59b8 18265e'}
FEW = {n: 4 for n in ('amber', 'paper', 'forest', 'graphite', 'signal', 'clay', 'moss', 'steel', 'rosewood', 'mint', 'dusk')}  # those pages have at most four pictures
ANGLE = [(.3, 210), (.1, 315), (.6, 270), (.45, 240), (0, 300), (.3, 255)]
LIGHT = (.92, .30, .05, .9)  # key, fill, gloss, depth: set so a lit petal shows its stop, not a brighter one
SOFT = {'silver': (.88, .46, .04, .8)}  # more bounce: the folds stay pearl grey
def draw(name, i, w, h, out, q):
    t = str(BIN) + '.ppm'; subprocess.run([BIN, 'petal', *map(str, ANGLE[i]), str(w * 2), str(h * 2), t, *SETS[name].split(), *map(str, SOFT.get(name, LIGHT)), '2'], check=True)
    cv2.imwrite(str(out), cv2.resize(cv2.imread(t), (w, h), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q]); os.remove(t)
if __name__ == '__main__':
    subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', str(HERE / 'petals.c'), '-o', str(BIN), '-lm'], check=True, stderr=subprocess.DEVNULL)
    for n in sys.argv[1:] or SETS:
        for i in range(FEW.get(n, 6)): draw(n, i, 1600, 1312, OUT / f'petal-{n}-{i + 1}.webp', 86); draw(n, i, 1062, 1010 if n != 'silver' else 1720, OUT / f'petal-{n}-{i + 1}-phone.webp', 82)
