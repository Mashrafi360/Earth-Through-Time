"""Rebuild Phase 3 artifacts out of tree and compare without touching the application."""
import hashlib
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
inputs = Path(sys.argv[1]).resolve()
with tempfile.TemporaryDirectory() as temp:
    stage = Path(temp)
    for folder in ['public/maps', 'public/library', 'src/library']:
        (stage / folder).mkdir(parents=True)
    shutil.copytree(root / 'research', stage / 'research')
    shutil.copytree(root / 'public/history', stage / 'public/history')
    for script in ['expand.py', 'library.py']:
        subprocess.run([sys.executable, root / 'scripts' / script, inputs], cwd=stage, check=True)
    files = [stage/'research/relationships.json']
    for folder in ['public/maps', 'public/library', 'src/library']:
        files.extend((stage / folder).glob('*'))
    for file in sorted(files):
        path=file.relative_to(stage)
        assert file.read_bytes()==(root/path).read_bytes(),f'Drift in {path}'
        print(hashlib.sha256(file.read_bytes()).hexdigest(),path)
    print('Matched',len(files),'files against the working project.')
