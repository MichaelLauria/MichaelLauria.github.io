"""Sensitivity check for the selected run. The impulse estimate is solver-specific."""
from pathlib import Path
import json,subprocess,sys,os,tempfile
os.chdir(Path(__file__).parent)
folder=Path('runs')/sys.argv[1]
scores=json.loads((folder/'scores.json').read_text())
selected=json.loads((folder/'selection.json').read_text())['id']
row=next(r for g in scores['generations'] for r in g['rows'] if r['id']==selected)
results=[]
for threshold in [150,300,600,1200,2400,4800,100000]:
 with tempfile.NamedTemporaryFile(mode='w') as f:
  f.write(' '.join(map(str,list(row['params'].values())[:16]+[threshold])))
  f.flush()
  raw=list(map(float,subprocess.check_output(['./sweep','-',f.name],text=True).split()))
  if not raw[-2]:assert raw[:-2]==list(row['metrics'].values())[:19]
  results.append(dict(thresholdN=threshold,broke=bool(raw[-2]),peakSolverN=raw[-1]))
print(results)
(folder/'sensitivity.json').write_text(json.dumps(dict(id=selected,trials=results),indent=2))
