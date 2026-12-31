"""Refine the hand or foot path at fixed contact windows."""
import batch as b
import subprocess,sys
ranges={
 'half':[(5,42),(-10,28),(-39,11),(-25,22),(-32,22),(8,45),(-25,50),(-35,38)],
 'hooks':[(-32,17),(-45,20),(-35,15),(-12,35),(-25,25),(2,45),(-42,8),(-36,20)],
 'mount':[(-10,28),(-15,33),(15,50),(-28,15),(3,46),(-16,24),(-33,35),(-34,19)]}
if not b.Path('guided').exists():subprocess.run(['python3','guidedbuild.py'],check=True)
b.names.extend('path'+str(i) for i in range(8))
parser=b.argparse.ArgumentParser()
parser.add_argument('--suffix',default='path-02')
parser.add_argument('clips',nargs='*')
args=parser.parse_args()
if b.Path(args.suffix).name!=args.suffix:parser.error('invalid suffix')
for slug in args.clips or ranges:
 b.limits[11:]=ranges[slug]
 b.run(slug+'-'+args.suffix,[slug],60,3,6,1832)
