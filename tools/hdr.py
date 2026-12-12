import sys, subprocess, json
R='/home/claude/ref'
S=json.loads(open('hdr.json').read())
for n,c in S.items():
    ex,ey=c['eb']; tx,ty=c['t']
    boxes=[f"{ex},{ey+8},{c.get('ebw',560)},38", f"{tx},{ty-12},{c.get('tw',1100)},70"]
    if 'foot' in c: boxes.append("40,778,1200,40,#f6f2eb")
    boxes+=c.get('extra',[])
    subprocess.run(['python3','blank.py',f'{R}/{n}.png',f'img/s{n}-bg.png',*boxes],check=True)
    foot=f'''\n  <div class="f foot"><p class="trim nw">{c['foot']}</p></div>''' if 'foot' in c else ''
    html=f'''<section class="slide" aria-label="{c['title'].replace('<br>',' ')}"><div class="stage">
  <img class="f" src="img/s{n}-bg.png" alt="" style="left:0;top:0;width:1280px;height:832px">
  <p class="f eb" style="left:{ex}px;top:{ey}px">{c['ebt']}</p>
  <h2 class="f d61 trim nw" style="left:{tx}px;top:{ty}px">{c['title']}</h2>{c.get('html','')}{foot}
</div></section>
'''
    open(f'slides/{n}.html','w').write(html)
