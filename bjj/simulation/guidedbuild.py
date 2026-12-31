from pathlib import Path
import subprocess,sys
subprocess.run([sys.executable,str(Path(__file__).with_name('build.py')),'guided'],check=True)
