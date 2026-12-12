# usage: python3 blank.py <src.png> <out.png> x,y,w,h[,#hex] ...   (fills boxes with bg colour sampled at box corner or given hex; pads 4px)
import sys
from PIL import Image, ImageDraw
src, out, *boxes = sys.argv[1:]
im = Image.open(src).convert('RGB'); d = ImageDraw.Draw(im)
for b in boxes:
    p = b.split(','); x, y, w, h = map(float, p[:4]); P = 4
    col = p[4] if len(p) > 4 else im.getpixel((max(0, int(x) - P - 2), max(0, int(y) - P - 2)))
    d.rectangle([x - P, y - P, x + w + P, y + h + P], fill=col)
im.save(out, optimize=False); print(out, im.size)
