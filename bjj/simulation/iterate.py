"""Run the offline search and build an isolated review package."""
import sys,os,subprocess,time,json
from pathlib import Path
os.chdir(Path(__file__).parent)
if '--name' not in sys.argv:sys.argv.extend(['--name',time.strftime('%Y%m%d-%H%M%S')])
def py(script,*args):subprocess.run([sys.executable,script,*args],check=True)
py('optimize.py',*sys.argv[1:])
if set(['--help','-h'])&set(sys.argv):sys.exit()
name=sys.argv[sys.argv.index('--name')+1]
folder=Path('runs')/name
py('prepare.py',name)
subprocess.run(['node','review.cjs',name],check=True)
scores=json.loads((folder/'scores.json').read_text())
if not any(g['passed'] for g in scores['generations']):
 sys.exit('No candidate passed. Inspect scores and review sheets in '+str(folder))
py('select_track.py',name)
py('check_force.py',name)
py('report.py',name)
print('Review', (folder/'index.html').resolve())
