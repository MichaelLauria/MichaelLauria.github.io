from pathlib import Path
from math import exp,sqrt,isfinite
import struct,base64
lines=[[float(x) for x in l.split()] for l in open('result.txt')]
assert len(lines)==1441 and all(len(l)==198 and all(map(isfinite,l)) for l in lines)
data=bytearray()
def dot(v,w): return sum(x*y for x,y in zip(v,w))
def norm(v):return [x/sqrt(dot(v,v)) for x in v]
for i in range(0,len(lines),3):
 weights=[(lines[max(0,min(1440,i+j))],exp(-.5*(j/6.4)**2)) for j in range(-20,21)]
 total=sum(w for _,w in weights)
 vec=[]
 for s in [0,98]:
  vec.extend([round(10000*sum(row[k]*w for row,w in weights)/total) for k in range(s,s+3)])
  for b in range(s+3,s+98,7):
   ref=lines[i][b:b+4]
   q=[0]*4
   for row,w in weights:
    v=row[b:b+4];sign=-1 if dot(v,ref)<0 else 1
    q=[a+x*w*sign for a,x in zip(q,v)]
   vec.extend([round(v*32766) for v in norm(q)])
 data+=struct.pack('<118h',*vec)
Path('assets').mkdir(exist_ok=True)
Path('assets/butterfly-jolt.js').write_text(Path('playback.in').read_text().replace('DATA',base64.b64encode(data).decode()))

