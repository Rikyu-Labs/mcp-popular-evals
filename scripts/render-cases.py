#!/usr/bin/env python3
"""Render case templates without changing their bytes beyond the root token."""
import argparse
import os
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--suite-root', default=os.environ.get('SUITE_ROOT', str(Path(__file__).resolve().parents[1])))
args = parser.parse_args()
root = Path(args.suite_root).expanduser().resolve()
cases = sorted((root / 'suites').glob('*/cases/*.yaml'))
if not cases:
    parser.error('No suites/*/cases/*.yaml found under suite root')
for source in cases:
    target = root / '.rendered' / source.relative_to(root / 'suites')
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(source.read_bytes().replace(b'{{SUITE_ROOT}}', os.fsencode(root)))
print(f'Rendered {len(cases)} cases into .rendered/')
