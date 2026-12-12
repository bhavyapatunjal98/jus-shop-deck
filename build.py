import glob
s=open('shell.html').read()
parts=[f'<!-- {f[-7:-5]} -->\n'+open(f).read() for f in sorted(glob.glob('slides/*.html'))]
open('index.html','w').write(s.replace('<!--SLIDES-->','\n'.join(parts)))
print(len(parts),'slides')
