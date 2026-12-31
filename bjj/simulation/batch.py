"""Contact-guided search for the nine transitions outside the butterfly sweep."""
from pathlib import Path
import argparse,os,json,random,math,subprocess,time
from concurrent.futures import ThreadPoolExecutor
os.chdir(Path(__file__).resolve().parent)
spec=json.loads(Path('contacts.json').read_text())
names='friction tracking damping bend twist response kneeLimit elbowLimit spring pressure substeps'.split()
fields='body mat rms step acceleration settle pose finish violations excess peakAt hit1 gap1 worst1 hit2 gap2 worst2 hit3 gap3 worst3'.split()
base=[.75,1.,1.63,7,36,.48,2.66,2.69,0,0,1]
limits=[(.48,.95),(.75,1.14),(1.32,2.08),(5.2,8.4),(22,46),(.32,.62),(2.48,2.65),(2.5,2.68),(1500,9500),(40,175),(2,4)]
def simulate(slug,values,save='-'):
 args=values[:11]+[x for hold in spec[slug] for x in hold[:4]]+values[11:]
 raw=subprocess.check_output(['./guided' if len(values)>11 else './motion','multi/'+slug+'.txt',str(save)],text=True,input=' '.join(map(str,args)))
 vals=list(map(float,raw.split()))
 assert len(vals)==len(fields) and all(map(math.isfinite,vals))
 return dict(zip(fields,vals))


def rate(m):
 hit=min(m['hit'+str(i)] for i in [1,2,3])
 gap=max(m['worst'+str(i)] for i in [1,2,3])
 good=(m['body']<1 and m['mat']<1 and m['step']<3 and m['settle']<.6 and m['violations']==0 and hit>=.98 and gap<1)
 cost=(14*m['body']+5*m['mat']+15*m['rms']+3.5*m['step']+.48*m['acceleration']+6*m['settle']+1.8*m['pose']+1.1*m['finish']+80*(1-hit)+gap*5+min(80,m['violations']*3)+max(0,m['step']-3)*40+max(0,m['settle']-.6)*30)
 return good,round(cost,6)
def key(r):return not r['passed'],r['loss']
def run(name,slugs,size,rounds,jobs,seed):
 root=Path('runs')/name
 root.mkdir(exist_ok=False,parents=True)
 start=time.monotonic()
 def work(args):
  slug,id,params=args
  m=simulate(slug,params)
  ok,loss=rate(m)
  return dict(id=id,metrics=m,passed=ok,loss=loss,params=dict(zip(names,params)))
 with ThreadPoolExecutor(jobs) as pool:
  for slug in slugs:
   rng=random.Random(seed+list(spec).index(slug))
   out=root/slug;out.mkdir()
   history=dict(slug=slug,seed=seed+list(spec).index(slug),contacts=spec[slug],baseline=work((slug,'base',base)),generations=[])
   elite=[]
   for g in range(1,rounds+1):
    items=[]
    for j in range(size):
     parent=rng.choice(elite[:1 if j%3==0 else 6]) if elite and j%10 else None
     vals=[]
     for k,(lo,hi) in enumerate(limits):
      v=rng.gauss(parent['params'][names[k]],(hi-lo)*(.18*.65**(g-2))) if parent else rng.uniform(lo,hi)
      v=max(lo,min(hi,v))
      vals.append(round(v) if k==10 else round(v,5))
     items.append((slug,'%02d-%03d'%(g,j+1),vals))
    rows=sorted(pool.map(work,items),key=key)
    elite=sorted(elite+rows,key=key)[:7]
    passed=sum(r['passed'] for r in rows)
    history['generations'].append(dict(round=g,rows=rows,leader=elite[0]['id'],passed=passed))
    p=out/'next.json';p.write_text(json.dumps(history,indent=1));p.replace(out/'scores.json')
    print(round(time.monotonic()-start,1),slug,g,passed,elite[0]['id'],elite[0]['loss'],[round(x,2) for x in elite[0]['metrics'].values()],flush=True)
   best=elite[0];again=simulate(slug,list(best['params'].values()),out/best['id'])
   assert again==best['metrics']
if __name__=='__main__':
 p=argparse.ArgumentParser()
 p.add_argument('name');p.add_argument('--size',type=int,default=100);p.add_argument('--rounds',type=int,default=3)
 p.add_argument('--jobs',type=int,default=6);p.add_argument('--seed',type=int,default=1510)
 p.add_argument('--clips',nargs='+',choices=list(spec),default='roll side north back wrestle dog half hooks mount'.split())
 a=p.parse_args()
 if Path(a.name).name!=a.name or not 5<=a.size<=5000 or not 1<=a.jobs<=12 or not 1<=a.rounds<=50:p.error('invalid batch')
 Path('multi').mkdir(exist_ok=True)
 if not Path('motion').exists() or Path('motion.cpp').stat().st_mtime>Path('motion').stat().st_mtime:subprocess.run(['python3','multibuild.py'],check=True)
 subprocess.run(['node','multi-targets.cjs','../assets'],check=True)
 run(a.name,a.clips,a.size,a.rounds,a.jobs,a.seed)

