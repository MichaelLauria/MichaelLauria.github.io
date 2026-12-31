"""Wait for completed scores, replay the best five per round and render their sheets."""
from bake_batch import *
root=Path('runs')/sys.argv[1]
for slug in sys.argv[2:] or 'roll side north back wrestle dog half hooks mount'.split():
 d=root/slug
 if not (d/'scores.json').exists():raise SystemExit('Missing batch results for '+slug)
 if not json.loads((d/'scores.json').read_text())['generations']:raise SystemExit('Incomplete search '+slug)
 prepare(root,slug,5)
 subprocess.run(['node','review-motion.cjs',str(d)],check=True)
