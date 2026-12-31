"""Generate a standalone file:// report from one completed run."""
from pathlib import Path
from html import escape
import json,sys,os
os.chdir(Path(__file__).parent)
folder=Path('runs')/sys.argv[1]
read=lambda name:json.loads((folder/name).read_text())
d=read('scores.json')
gens=d['generations']
base=d['baseline']
selected=read('selection.json')['id']
best=next(r for g in gens for r in g['rows'] if r['id']==selected)
bm,m=base['metrics'],best['metrics']
n=sum(len(g['rows']) for g in gens)
passed=sum(g['passed'] for g in gens)
def prefix(row):return 'round-'+row['id'].split('-')[0]+'/'+row['id']
def metric(label,name,unit=' cm',precision=2):
 return f'<tr><td>{label}</td><td>{bm[name]:.{precision}f}{unit}</td><td>{m[name]:.{precision}f}{unit}</td></tr>'
out=f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Butterfly sweep · Simulation results</title><link rel="stylesheet" href="../../../assets/guide.css">
<style>
main{{max-width:1060px}}p{{max-width:76ch;color:var(--dim);margin:9px 0 14px}}strong{{color:var(--paper)}}
table{{border-collapse:collapse;width:100%;font:14px/1.5 system-ui;font-variant-numeric:tabular-nums}}
td,th{{padding:10px 9px;border-bottom:1px solid var(--edge);text-align:right}}td:first-child,th:first-child{{text-align:left}}
th{{color:var(--dim);font-weight:520}}td:last-child,.chosen{{color:var(--mint)}}.chosen{{background:#183640}}
.hero{{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:center;margin-top:24px}}.hero img{{width:100%;display:block;border-radius:12px}}
.panel{{background:#142131;border:1px solid var(--edge);border-radius:15px;padding:12px 16px;overflow:auto}}
.panel tr:last-child td{{border:none}}.panel h2{{margin:0 0 8px}}.panel p{{font-size:14px}}
details{{border-bottom:1px solid var(--edge);padding:13px 0}}summary{{cursor:pointer;color:var(--mint)}}details a{{display:inline-block;margin:5px 11px 5px 0}}.grid{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
.grid img{{display:block;width:100%;border-radius:9px;margin-top:6px}}.grid a{{font-size:14px}}
@media(max-width:740px){{.hero,.grid{{grid-template-columns:1fr}}.panel{{padding:10px}}td,th{{font-size:12px;padding:8px 4px}}}}
</style><main>
<nav><a href="../../../sweeps/butterfly/index.html#butterfly-4">← Compare the sweep</a><a href="scores.json">All scores</a><a href="../../README.md">Run the search</a></nav>
<div class="eyebrow">Butterfly guard · {escape(folder.name)} · Jolt 5.5.0</div>
<h1>How the sweep changed</h1>
<p>{passed} of {n} variations passed the contact, motion and landing checks. The selected motion is <strong>{selected}</strong>. It scored {best['loss']:.2f} against the first simulation’s {base['loss']:.2f}. Lower scores mean fewer penalties for the measured errors.</p>
<div class="hero"><a href="{prefix(best)}.jpg"><img src="{prefix(best)}-drive.jpg" alt="The selected movement during the drive. Open the full sheet of five views."></a>
<div class="panel"><h2>During the drive</h2>
<table><tr><th>Measurement</th><th>Baseline</th><th>Selected</th></tr>
{metric('Body overlap','penetration')}{metric('Mat overlap','matDepth')}{metric('Pivot drift','pivotDrift',' cm',3)}{metric('Grip error','gripGap')}{metric('Largest 1/120 s move','peakStep')}{metric('Final torso drift','settle')}</table></div></div>
<h2>What to watch</h2>
<p>Loop steps 3–4 and choose <strong>Contacts</strong>. Follow the supporting foot as the heel turns, then switch to the left hook. The last recorded hook contact was at {m['release']:.3f} s. The foot stayed on the mat for the full 4.8–7.2 s test window.</p>
<p>The landing test measures how far both torsos move during a further half second under guidance. A wider knee position or less drift alone cannot establish control against resistance.</p>
<p><a href="https://www.youtube.com/watch?v=qiSDTWD7evk&amp;t=628s">Danaher at 10:28</a> shows the compact loading posture. <a href="https://www.youtube.com/watch?v=qiSDTWD7evk&amp;t=684s">At 11:24</a> watch how he accepts the partner’s forward pressure before turning. This slower model uses a separate upper-arm control and a guided mount finish.</p>
<h2>Search history</h2>
<p>Each round sampled new settings around the strongest prior results and reserved every tenth trial for a wider search. Each finalist was simulated again to verify its measurements.</p>
<div class="panel"><table><tr><th>Round</th><th>Passed</th><th>Best in round</th><th>Score</th><th>Best so far</th></tr>"""
for g in gens:
 r=g['rows'][0]
 cls='chosen' if r['id']==selected else ''
 out+=f"""<tr class="{cls}"><td>{g['round']:02}</td><td>{g['passed']} / {len(g['rows'])}</td><td><a href="{prefix(r)}.jpg">{r['id']}</a></td><td>{r['loss']:.2f}</td><td>{g['leader']}</td></tr>"""
out+='</table></div><h2>Visual review</h2><p>Each sheet shows the coach and overhead views, arm control, lifting foot and base foot. Open any image at full size to check the timestamps.</p>'
for g in gens:
 out+=f"""<details><summary>Round {g['round']} · Five finalists</summary><a href="round-{g['round']:02}/review.jpg">Compare this round side by side ↗</a><div class="grid">"""
 for r in g['rows'][:5]:
  out+=f"""<a href="{prefix(r)}.jpg">{r['id']} · {r['loss']:.2f} · {'Pass' if r['passed'] else 'Outside limits'}<img loading="lazy" src="{prefix(r)}.jpg" alt="Five views of {r['id']}"></a>"""
 out+='</div></details>'
if (folder/'sensitivity.json').exists() and read('sensitivity.json')['id']==selected:
 trials=read('sensitivity.json')['trials']
 out+=f"""<h2>What if the grip breaks?</h2><p>The main run uses a scheduled release. In a separate stress test the arm constraint broke early in {sum(t['broke'] for t in trials)} of {len(trials)} trials. The thresholds use the solver’s estimated impulse per substep. They cannot tell you how hard a person must grip. <a href="sensitivity.json">See the trials ↗</a></p>"""
out+='''<h2>How to read the measurements</h2>
<p>Jolt measures contact between simplified bodies before correction. The display smooths the tracks and animates fingers and toes separately. Some visual overlap may remain. Joint checks cover eight knee and elbow hinges. The grip and planted pivot use temporary constraints, and the athletes follow guided poses.</p>
<footer><a href="../../../sweeps/butterfly/index.html">Open player</a><a href="../../JOLT-LICENSE.txt">Jolt MIT license</a><a href="../../README.md">Thresholds and reproduction</a></footer></main></html>'''
(folder/'index.html').write_text(out)

