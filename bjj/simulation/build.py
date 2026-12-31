from pathlib import Path
from subprocess import run
from concurrent.futures import ThreadPoolExecutor
import os,sys
here=Path(__file__).resolve().parent
os.chdir(here)
jolt=Path('JoltPhysics-5.5.0')
if not jolt.exists():raise SystemExit('Extract the Jolt v5.5.0 source tree here before building.')
obj=Path('obj')
obj.mkdir(exist_ok=True)
base='/Library/Developer/CommandLineTools'
sdk=base+'/SDKs/MacOSX.sdk'
flags=[base+'/usr/bin/clang++','-I'+str(jolt),'-isysroot',sdk,'-isystem',sdk+'/usr/include/c++/v1','-std=c++17','-DNDEBUG','-O2','-fno-rtti','-fno-exceptions','-ffp-contract=off']
sources=sorted(p for p in (jolt/'Jolt').rglob('*') if p.suffix in ['.cpp','.h','.inl'])
assert all('SPDX-License-Identifier: MIT' in p.read_text(errors='replace') for p in sources)
print('Checked',len(sources),'MIT declarations',flush=True)
def compile(p):
 out=obj/(str(p).replace('/','-')+'.o')
 if not out.exists() or out.stat().st_mtime<p.stat().st_mtime:
  run(flags+['-c',str(p),'-o',str(out)],check=True)
 return str(out)
with ThreadPoolExecutor(max_workers=6) as pool:
 objects=list(pool.map(compile,[p for p in sources if p.suffix=='.cpp' and ('ObjectStream' not in p.parts or p.name=='SerializableObject.cpp')]))
target=sys.argv[1] if len(sys.argv)>1 else 'sweep'
if target not in ('sweep','motion','guided'):raise SystemExit('Unknown simulation')
src=Path(target+'.cpp')
if target=='guided' and (obj/'guided.cpp.o').exists() and Path('paths.inl').stat().st_mtime>(obj/'guided.cpp.o').stat().st_mtime:
 run(flags+['-c',str(src),'-o',str(obj/'guided.cpp.o')],check=True)
run(flags+['-B'+base+'/usr/bin',compile(src)]+objects+['-o',target],check=True)
print('Built',len(objects),'Jolt objects and',target)
