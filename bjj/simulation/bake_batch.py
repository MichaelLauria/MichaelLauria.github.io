"""Regenerate the five finalists from each round and prepare portable player data."""
from batch import *
import math,csv,sys
def bake(slug,row,out):
 prefix=out/row['id']
 again=simulate(slug,list(row['params'].values()),prefix)
 if again!=row['metrics']:raise RuntimeError('Replay differed for '+str(prefix))
 subprocess.run([sys.executable,'pack_motion.py',str(prefix)+'.txt',str(prefix)+'.js',slug],check=True)
def prepare(root,slug,count):
 d=root/slug
 data=json.loads((d/'scores.json').read_text())
 jobs=[]
 for g in data['generations']:
  out=d/('round-%02d'%g['round']);out.mkdir(exist_ok=True)
  for r in g['rows'][:count]:
   if not (out/(r['id']+'.js')).exists():jobs.append((slug,r,out))
 with ThreadPoolExecutor(3) as pool:list(pool.map(lambda a:bake(*a),jobs))
 id=data['generations'][-1]['leader']
 row=next(r for g in data['generations'] for r in g['rows'] if r['id']==id)
 prefix=d/('round-'+id.split('-')[0])/id
 frames=[[int(x) for x in line[:3]]+[round(float(x),1) for x in line[4:]] for line in csv.reader(prefix.with_suffix('.csv').open())]
 assert all(len(f)==11 for f in frames)
 study=dict(id=id,contacts=spec[slug],frames=frames,passed=row['passed'],limits=[round(math.degrees(row['params'][k]),1) for k in ['elbowLimit','kneeLimit']])
 dest=d/'candidate.js'
 dest.write_text(prefix.with_suffix('.js').read_text()+'\nwindow.matStudies=window.matStudies||{};window.matStudies.'+slug+'='+json.dumps(study,separators=(',',':'))+';\n')
 print(slug,id,row['passed'],flush=True)
if __name__=='__main__':
 root=Path('runs')/sys.argv[1]
 for slug in sys.argv[2:] or list(spec):prepare(root,slug,5)
