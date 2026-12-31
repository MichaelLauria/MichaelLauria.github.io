"""Rebuild the offline report for the first full-library comparison."""
import json,os
from pathlib import Path
os.chdir(Path(__file__).parent)
root=Path('runs/all-01')
items=[
 ('roll','Mount · Bridge and roll','escapes/mount',2,'The arm trap and right foot block stay in place for the lift. Compare the wrist during the turn.'),
 ('side','Side control · Recover half guard','escapes/side-control',3,'Both frames stay connected during the bridge. Watch the near knee enter as the hips move away.'),
 ('north','North–south · Face the partner','escapes/north-south',4,'Watch the right hand follow the torso as the partner circles. The right foot supplies the base during the hip shift.'),
 ('back','Back control · Clear the hooks','escapes/back-control',2,'Both hands track the threatening forearm as the lower hook clears. Follow the hand position as the shoulders reach the mat.'),
 ('wrestle','Seated guard · Single leg','sweeps/wrestle-up',5,'The right hand follows the near thigh. Check where the left hand reaches the far knee when the stance narrows.'),
 ('dog','Dogfight · Knee tap','sweeps/dogfight',3,'The left hand catches the far thigh near the knee. The finish varies from the original. Watch the head and posting arm as the partner lands.'),
 ('butterfly','Butterfly · Sweep to mount','sweeps/butterfly',4,'The new search scored 32.16. The earlier winner scored 30.68, so it stays in the player. The images below show the new challenger.'),
 ('mount','Mount · Elbow and knee escape','escapes/mount',3,'The first search missed the ankle catch. The second recovered shin contact, but the foot still meets the leg too far above the ankle. Use Original for the catch.'),
 ('half','Half guard · Underhook to dogfight','sweeps/half-guard',2,'The second path brings the right hand around the waist. The lower leg stays caught as the athlete tries to come to the knees. Use Original for the rise.'),
 ('hooks','Half guard · Butterfly entry','sweeps/half-guard',4,'The right foot can touch the thigh while remaining outside. Use Original for the two inside hooks.')]
out="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ten transitions · No-gi BJJ</title><link rel="stylesheet" href="../../../assets/guide.css">
<style>
main{max-width:1150px}p{color:var(--dim);max-width:78ch;margin:8px 0 13px}
.list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin:22px 0}
article{padding:18px;border:1px solid var(--edge);background:#152333;border-radius:16px;min-width:0}
article h2{font-size:21px;margin:7px 0 12px}article p{font-size:14px}
article img{width:100%;display:block;border-radius:10px;aspect-ratio:1.6;object-fit:cover}
small{color:var(--mint);font-size:11px;text-transform:uppercase;letter-spacing:.1em;font-weight:bold}
.trial{color:#ffcc8c}summary{cursor:pointer;font-size:14px;color:var(--mint);padding:9px 0}
details{margin-top:9px;border-top:1px solid var(--edge)}table{width:100%;text-align:right;font-size:13px;font-variant-numeric:tabular-nums;border-collapse:collapse}
td,th{padding:6px 2px;border-bottom:1px solid var(--edge)}th:first-child,td:first-child{text-align:left}
.rounds{display:flex;gap:10px;flex-wrap:wrap;padding:7px 0;font-size:13px}
.jump{display:flex;flex-wrap:wrap;gap:7px}.jump a{font-size:13px;border-radius:9px;background:#203549;padding:6px 10px}
@media(max-width:720px){.list{grid-template-columns:1fr}article{padding:14px}}
</style><main><nav><a href="../../../index.html">← Transition library</a><a href="../../index.html">Simulation history</a><a href="../../BATCH.md">Method and limits</a></nav>
<div class="eyebrow">No-gi BJJ · Jolt Physics 5.5</div><h1>Ten transitions, three rounds each</h1>
<p>Each clip went through 300 simulations. Three difficult leg entries got another 180 each. Six new versions are in the player. The butterfly sweep keeps its previous winner, and three trials remain optional.</p>
<p>Open a player at the suggested step, pause, then switch models. Use <b>Contacts</b> to see which body parts touch. Contact alone cannot confirm that a hook is inside or a grip will hold.</p>
<div class="jump">"""
for s,name,folder,step,note in items:out+=f'<a href="#{s}">{name.split(" · ")[1]}</a>'
out+='</div><div class="list">'
count=0
for s,name,folder,step,note in items:
 trial=s in ('mount','half','hooks')
 folders=['../butterfly-02'] if s=='butterfly' else [s]+(['../'+s+'-path/'+s] if trial else [])
 tables=''
 for idx,sub in enumerate(folders):
  d=json.loads((root/sub/'scores.json').read_text())
  gens=d['generations'];n=sum(len(g['rows']) for g in gens);count+=n
  total=sum(g['passed'] for g in gens)
  tag='Path corrections' if idx else 'Main search'
  tables+=f'<details><summary>{tag} · {total} of {n} passed numerical checks</summary><table><tr><th>Round</th><th>Passed</th><th>Best score</th><th>Views</th></tr>'
  for g in gens:
   row=g['rows'][0];rd=g['round'];link=f'{sub}/round-{rd:02d}'
   tables+=f"""<tr><td>{rd}</td><td>{g['passed']} / {len(g['rows'])}</td><td>{row['loss']:.2f}</td><td><a href="{link}/review.jpg">Top five</a></td></tr>"""
  tables+='</table>'
  for g in gens:
   tables+=f"""<div class="rounds">"""
   for r in g['rows'][:5]:
    tables+=f"""<a href="{sub}/round-{g['round']:02d}/{r['id']}.jpg">{r['id']}</a>"""
   tables+='</div>'
  tables+=f'<a href="{sub}/scores.json">Settings and full scores ↗</a></details>'
  id=gens[-1]['leader']
  preview=f"{sub}/round-{id.split('-')[0]}/{id}"
  best=next(r for g in gens for r in g['rows'] if r['id']==id)
 tag='Original retained · Trial available' if trial else 'Previous winner retained' if s=='butterfly' else 'Optimized · Default'
 cls='trial' if trial else ''
 url=f'../../../{folder}/index.html#{s}-{step}'
 out+=f"""<article id="{s}"><small class="{cls}">{tag}</small><h2><a href="{url}">{name} →</a></h2>
 <a href="{preview}.jpg"><img src="{preview}-drive.jpg" loading="lazy" alt="Open five views of candidate {id}"></a>
 <p>{note}</p><div class="rounds"><a href="{url}">Play step {step}</a> <a href="{preview}.jpg">Inspect {id} ↗</a></div>{tables}</article>"""
assert count==3540
out+='''</div><h2>How to read the results</h2><p>The search favors candidates that pass all numerical checks, then ranks by lowest penalty. Scores compare versions of the same movement. The butterfly sweep has its own scoring function. A passing run may still miss the correct side of a leg or the exact placement of a hand.</p>
<p>These are guided poses with simplified rigid bodies. The overlays show recorded Jolt contacts and hinge angles. Individual fingers, toes and resistance are approximate. The previous <a href="../butterfly-01/index.html">butterfly study</a> shows the retained version.</p></main></html>'''
(root/'index.html').write_text(out)
