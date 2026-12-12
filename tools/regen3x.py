# Rebuild every image in img/ from 3x Figma exports (ref3/NN.png). Coordinates are in 1x stage px.
import os, sys
from PIL import Image, ImageDraw
S=3; R=sys.argv[1] if len(sys.argv)>1 else '/home/claude/ref3'; OUT='img'
def load(n): return Image.open(f'{R}/{n:02d}.png').convert('RGB')
def save(im,name): im.save(f'{OUT}/{name}.webp','WEBP',quality=90,method=6); print(name, im.size)
def crop(n,name,x,y,w,h):
    save(load(n).crop((round(x*S),round(y*S),round((x+w)*S),round((y+h)*S))),name)
def blank(n,name,boxes):
    im=load(n); d=ImageDraw.Draw(im); P=4
    for b in boxes:
        x,y,w,h=b[:4]; col=b[4] if len(b)>4 else im.getpixel((max(0,int((x-P-2)*S)),max(0,int((y-P-2)*S))))
        d.rectangle([(x-P)*S,(y-P)*S,(x+w+P)*S,(y+h+P)*S],fill=col)
    save(im,name)
def hdr(eb,t,ebw=560,tw=1100,foot=False,extra=()):
    b=[(eb[0],eb[1]+8,ebw,38),(t[0],t[1]-12,tw,70)]
    if foot: b.append((40,778,1200,40,'#f6f2eb'))
    return b+list(extra)
crop(1,'s01-logo',1047,133,136,136)
crop(2,'s02-band',0,627,1280,205); crop(3,'s03-band',0,627,1280,205)
crop(4,'s04-a',427,433,426,320); crop(4,'s04-b',853,340,427,320); crop(4,'s04-c',0,512,427,320)
for i,x in enumerate([121,419,717,1015],1): crop(7,f's07-av{i}',x,272,144,144)
crop(7,'s07-meet-l',39,34,147,62); crop(7,'s07-meet-r',1084,34,147,62); crop(7,'s07-meet-ctrl',422,734,436,62)
blank(10,'s10-bg',[(104,73,250,53),(100,145,275,70),(100,672,250,72)])
blank(11,'s11-bg',[(104,73,260,53),(100,145,372,140),(98,640,160,104)])
crop(14,'s14-card',607,66,588,321)
crop(15,'s15-ban1',582,61,363,208); crop(15,'s15-ban2',894,291,363,208)
blank(18,'s18-bg',hdr((104,73.5),(104,154.5)))
blank(19,'s19-bg',hdr((105,89),(105,170)))
blank(20,'s20-bg',hdr((104,88),(104,169),tw=560,extra=[(938,95,294,66)]))
for n in (21,22,23): blank(n,f's{n}-bg',hdr((104,73.5),(104,154.5),foot=True))
for n in (24,25): blank(n,f's{n}-bg',hdr((104,73.5),(104,154.5)))
crop(26,'s26-panel',0,0,423,832)
blank(27,'s27-bg',[(198,59,260,38),(841,59,260,38)])
blank(28,'s28-bg',hdr((105,89),(105,170)))
blank(29,'s29-bg',hdr((105,89),(105,170),foot=True))
crop(30,'s30-panel',0,0,423,832); crop(31,'s31-panel',0,0,423,832)
blank(32,'s32-bg',hdr((104,73.5),(104,154.5),tw=400))
for n in range(33,43): crop(n,f's{n}-panel',0,0,606,832)
