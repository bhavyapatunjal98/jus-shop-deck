# usage: python3 crop.py <src> <out> x y w h
import sys; from PIL import Image
s,o,x,y,w,h=sys.argv[1:]; x,y,w,h=map(round,map(float,(x,y,w,h)))
Image.open(s).convert('RGB').crop((x,y,x+w,y+h)).save(o); print(o,w,h)
