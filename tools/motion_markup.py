"""One-off, idempotent: add motion hooks (data-* attrs, classes) to slides/*.html. Run, then python3 build.py."""
import re
def rw(n, fn):
    p=f'slides/{n:02d}.html'; s=open(p).read(); t=fn(s)
    if t!=s: open(p,'w').write(t)
def sec(s, attrs):
    for a in attrs:
        k=a.split('=')[0]
        if k+'=' not in s.split('>',1)[0]: s=s.replace('<section class="slide"','<section class="slide" '+a,1)
    return s
CH={1:'Context',6:'Direction',13:'Foundation',17:'Pre-Launch',26:'Validation',30:'Deliver',31:'Launch'}
for n,c in CH.items(): rw(n, lambda s,c=c: sec(s,[f'data-chapter="{c}"']))
# images that unmask on entry
for n in (4,14,15): rw(n, lambda s: re.sub(r'<img class="f" src="(img/s(?:04|14|15)-[\w]+\.webp)"', r'<img class="f" data-rv="up" src="\1"', s))
for n in (26,30,31): rw(n, lambda s: s.replace('<img class="f" src="img/s%d-panel.webp"'%n,'<img class="f" data-rv="left" src="img/s%d-panel.webp"'%n))
RECT={33:(104,0,375,757),34:(115,0,375,757),35:(115,137,375,695),36:(115,0,375,789),37:(115,55,375,777),38:(115,55,375,777),39:(115,74,375,758),40:(115,0,375,832),41:(115,74,375,758),42:(115,74,375,758)}
for n,(x,y,w,h) in RECT.items():
    rw(n, lambda s,n=n,x=x,y=y,w=w,h=h: s.replace('<img class="f" src="img/s%d-panel.webp"'%n,'<img class="f" data-rv="up" data-skel="%d %d %d %d" src="img/s%d-panel.webp"'%(x,y,w,h,n)))
rw(33, lambda s: sec(s,['data-launch="1056 496"']))
# version counters
rw(26, lambda s: s.replace('Just 0.5<br>','Just <span data-count="0.1>0.5">0.5</span><br>') if 'data-count' not in s else s)
rw(31, lambda s: s.replace('Just 0.7<br>','Just <span data-count="0.5>0.7">0.7</span><br>') if 'data-count' not in s else s)
# the call
def meet(s):
    s=sec(s,['data-seq="meet"'])
    s=s.replace('border-radius:20px;background:#36373c;border:2px solid #419dff','border-radius:20px;background:#36373c')
    tiles=iter(range(4))
    def t(m):
        i=next(tiles); return '<div class="f mt%s" style="%s"></div>'%(' on' if i==3 else '', m.group(1))
    s=re.sub(r'<div class="f" style="(left:\d+px;top:232px;width:288px;height:464px;[^"]*)"></div>',t,s)
    return s.replace('class="f meet-q trim"','class="f meet-q mq trim"')
for n in (7,12): rw(n, meet)
