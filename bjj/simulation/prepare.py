import subprocess,sys,os,json,tempfile,concurrent.futures
from pathlib import Path
os.chdir(Path(__file__).parent)
folder=Path('runs')/sys.argv[1]
data=json.loads((folder/'scores.json').read_text())
if not Path('sweep').exists() or Path('sweep').stat().st_mtime<Path('sweep.cpp').stat().st_mtime:
 subprocess.run([sys.executable,'build.py'],check=True)
subprocess.run(['node','targets.cjs','../assets'],check=True)
def prepare(row):
 p=folder/('round-'+row['id'].split('-')[0])/row['id'] if row['params'] else folder/'baseline'
 p.parent.mkdir(exist_ok=True)
 if not p.with_suffix('.txt').exists():
  with tempfile.NamedTemporaryFile(mode='w') as f:
   f.write(' '.join(map(str,row['params'].values())))
   f.flush()
   vals=list(map(float,subprocess.check_output(['./sweep',str(p)]+([f.name] if row['params'] else []),text=True).split()))
   assert vals==list(row['metrics'].values()),'replay mismatch '+str(p)
 subprocess.run([sys.executable,'pack.py',str(p)+'.txt',str(p)+'.js'],check=True)
with concurrent.futures.ThreadPoolExecutor(4) as pool:
 list(pool.map(prepare,[data['baseline']]+[r for g in data['generations'] for r in g['rows'][:5]]))
