"""Run one seeded, reproducible search. The live library is never overwritten."""
import argparse, concurrent.futures, json, math, os, random, subprocess, time, tempfile
from pathlib import Path
root=Path(__file__).resolve().parent
os.chdir(root)
A=argparse.ArgumentParser()
A.add_argument('--name',default=time.strftime('%Y%m%d-%H%M%S'))
A.add_argument('--rounds',type=int,default=5)
A.add_argument('--size',type=int,default=100)
A.add_argument('--jobs',type=int,default=4)
A.add_argument('--seed',type=int,default=803)
A.add_argument('--grip-range',type=float,nargs=2,metavar=('MIN_N','MAX_N'),help='Vary the force needed to break the arm control')
opts=A.parse_args()
if opts.grip_range and not 0<opts.grip_range[0]<opts.grip_range[1]<1e6:A.error('invalid grip range')
if Path(opts.name).name!=opts.name or not 5<=opts.size<=5000 or not 1<=opts.rounds<=100 or not 1<=opts.jobs<=12: A.error('invalid run name or search dimensions')
out=Path('runs')/opts.name
out.mkdir(exist_ok=False,parents=True)
rng=random.Random(opts.seed)
if not Path('sweep').exists() or Path('sweep').stat().st_mtime<Path('sweep.cpp').stat().st_mtime:subprocess.run(['python3','build.py'],check=True)
subprocess.run(['node','targets.cjs','../assets'],check=True)
names='friction tracking damping hingeHz rotationGain liftGain rotationBlend pivotX reachX clearance kneeZ gripOffset kneeStop elbowStop gripRelease substeps'.split()
metrics='penetration rmsDepth matDepth missedHook missedPost pivotDrift gripGap anglePeak violations peakStep acceleration kneeHeight clearance settle release deepestAt hitA hitB angleLoss'.split()
bounds=[(.54,.94),(.80,1.09),(1.37,2.0),(5.2,8.3),(26,43),(47,63),(.34,.57),(-2.8,2.8),(-1.5,2.0),(-7,3),(-12,0),(-1.35,1.1),(2.48,2.655),(2.49,2.68),(6.51,7.18),(2,4)]
if opts.grip_range:
 names.append('breakForce')
 bounds.append(tuple(opts.grip_range))
def cost(m):
 # Lower is better. Report each physical feature separately to expose tradeoffs.
 return (m.get('gripBroken',0)*500+m['penetration']*14 + max(m['penetration']-1,0)*125 + m['rmsDepth']*15
   +m['matDepth']*5+max(0,m['matDepth']-1)*45
   +m['missedHook']*15 +m['missedPost']*15+max(0,abs(m['release']-7.56)-.19)*95
   +m['pivotDrift']*7 +m['gripGap']*12+ max(0,m['gripGap']-.5)*45
   +m['violations']*6+m['anglePeak']*6 +m['peakStep']*3.5+m['acceleration']*.48
   +max(0,m['kneeHeight']-7.2)*1.5+max(0,12-m['clearance'])*22 +m['settle']*6)
def simulate(item,save=None):
 id,values=item
 with tempfile.NamedTemporaryFile(mode='w',dir=root) as f:
  if values:f.write(' '.join(map(str,values)))
  f.flush()
  cmd=['./sweep',str(save) if save else '-']+([f.name] if values else [])
  raw=list(map(float,subprocess.check_output(cmd,text=True).split()))
 fields=metrics+(['gripBroken','peakConstraintN'] if values and opts.grip_range else [])
 assert len(fields)==len(raw) and all(math.isfinite(x) for x in raw)
 m=dict(zip(fields,raw))
 passed= (not m.get('gripBroken',0) and m['penetration']<1 and m['matDepth']<1 and m['missedHook']==0 and m['missedPost']==0 and m['pivotDrift']<1 and m['gripGap']<.5 and m['violations']==0 and m['peakStep']<3 and m['clearance']>=12 and m['settle']<.6 and 7.35<=m['release']<=7.85)
 return dict(id=id,params=dict(zip(names,values)),metrics=m,loss=round(cost(m),5),passed=passed)
def key(x):return (not x['passed'],x['loss'])
def propose(parent,gen):
 vals=[]
 for j,(lo,hi) in enumerate(bounds):
  if not parent: x=rng.uniform(lo,hi)
  else:
   mid=parent['params'][names[j]]
   x=rng.gauss(mid,(hi-lo)*(.17*.71**(gen-2)))
   if j==15 and rng.random()<.21:x=rng.choice([2,3,4])
  x=min(hi,max(lo,x))
  vals.append(round(x) if j==15 else round(x,5))
 return vals
reference=simulate(('jolt-v1',[]),out/'baseline')
history=dict(options=vars(opts),baseline=reference,generations=[])
def publish():
 temp=out/'pending.json'
 temp.write_text(json.dumps(history,indent=1))
 temp.replace(out/'scores.json')
publish()
start=time.monotonic()
champions=[]
print('Baseline',reference['loss'],flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=opts.jobs) as pool:
 for gen in range(1,opts.rounds+1):
  folder=out/('round-%02d'%gen);folder.mkdir()
  items=[]
  for index in range(opts.size):
   source=None if not champions or index%10==9 else rng.choice(champions[:1 if index%3==0 else 6])
   items.append(('%02d-%03d'%(gen,index+1),propose(source,gen)))
  ranked=sorted(pool.map(simulate,items),key=key)
  champions=sorted(champions+ranked,key=key)[:8]
  for row in ranked[:5]:
   r=simulate((row['id'],list(row['params'].values())),folder/row['id'])
   assert r['metrics']==row['metrics'],'non-repeatable finalist '+row['id']
  history['generations'].append(dict(round=gen,rows=ranked,leader=champions[0]['id'],passed=sum(r['passed'] for r in ranked)))
  publish()
  print('Round',gen,'passed',sum(r['passed'] for r in ranked),'best',ranked[0]['id'],ranked[0]['loss'],'time',round(time.monotonic()-start,1),flush=True)
print('Overall',champions[0],flush=True)
