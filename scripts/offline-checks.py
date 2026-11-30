#!/usr/bin/env python3
"""Reproduce local acceptance only. No web, sockets, model, or Claude Code calls."""
import json
import os
from pathlib import Path
import subprocess

import argparse
import shutil

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--suite-root', default=os.environ.get('SUITE_ROOT', str(Path(__file__).resolve().parents[1])))
parser.add_argument('--evals-source', default=os.environ.get('EVALS_SOURCE'))
parser.add_argument('--target-dir', default=os.environ.get('CARGO_TARGET_DIR'))
parser.add_argument('--evals', default=os.environ.get('EVALS'))
parser.add_argument('--claude-bin', default=os.environ.get('CLAUDE_BIN'))
parser.add_argument('--node', default=os.environ.get('NODE_BIN', 'node'))
config = parser.parse_args()
for name in ('evals_source', 'target_dir', 'evals', 'claude_bin'):
    if not getattr(config, name):
        parser.error(f'Set --{name.replace("_", "-")} or its documented environment variable')
ROOT = Path(config.suite_root).expanduser().resolve()
SOURCE = Path(config.evals_source).expanduser().resolve()
TARGET = Path(config.target_dir).expanduser().resolve()
CLI = shutil.which(config.evals)
NODE = shutil.which(config.node)
if not CLI or not NODE:
    parser.error('EVALS and NODE_BIN must identify executable programs')
LOG = ROOT / 'offline/acceptance.log'
LOG.parent.mkdir(exist_ok=True)
env = dict(os.environ, SUITE_ROOT=str(ROOT), CARGO_NET_OFFLINE='true',
           CARGO_TARGET_DIR=str(TARGET), CARGO_BUILD_JOBS='4')
subprocess.run(['python3', str(ROOT / 'scripts/render-cases.py'), '--suite-root', str(ROOT)], check=True, env=env)

with LOG.open('w') as log:
    def emit(text):
        print(text, flush=True)
        log.write(text + '\n')
        log.flush()

    def run(args, cwd=ROOT, show=True):
        result = subprocess.run(args, cwd=cwd, env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        if show:
            import shlex
            emit('$ ' + shlex.join(map(str, args)))
            emit(result.stdout.rstrip())
            emit(f'exit {result.returncode}\n')
        return result

    revision = run(['git', 'rev-parse', 'HEAD'], SOURCE)
    assert revision.returncode == 0 and revision.stdout.strip() == '46541d71359e4a788ffe376f49b602d63ea30451'
    build = run(['cargo', 'build', '--workspace', '--locked', '--offline'], SOURCE)
    assert build.returncode == 0, build.stdout
    assert run([CLI, '--version']).returncode == 0
    assert run([NODE, 'scripts/check-stdio.mjs']).returncode == 0
    for server in ['filesystem', 'memory']:
        base = ROOT / 'suites' / server
        policies = ['--cases', str(ROOT / '.rendered' / server / 'cases'), '--ontology', str(base / 'ontology.yaml'), '--fixtures', str(base / 'fixtures.yaml')]
        for args in [
            [CLI, 'lint', *policies, '--root', str(base)],
            [CLI, 'snapshot', '--sandbox', str(ROOT / 'bin' / f'{server}-server'), '--snapshot', str(base / 'tool-snapshot.json')],
            [CLI, 'run', '--plan', '--client', '--client-version', '2.1.332', '--claude-bin', config.claude_bin,
             '--client-tools', '', '--permission-mode', 'bypassPermissions', '--state-mode', 'none', '--trials', '3',
             '--max-client-runs', '24', '--client-timeout', '120', '--allow-unqualified',
             '--sandbox', str(ROOT / 'bin' / f'{server}-server'), *policies],
        ]:
            result = run(args)
            assert result.returncode == 0, result.stdout
    manifest = json.loads((ROOT / 'offline/score-manifest.json').read_text())
    totals = {'PASS': 0, 'FAIL': 0}
    for item in manifest:
        base = ROOT / 'suites' / item['server']
        for variant in range(2):
            result = run([CLI, 'score', '--trace', item['trace'], '--case', str(ROOT / '.rendered' / item['server'] / 'cases' / (item['intent'] + '.yaml')),
                          '--cases', str(ROOT / '.rendered' / item['server'] / 'cases'), '--ontology', str(base / 'ontology.yaml'),
                          '--fixtures', str(base / 'fixtures.yaml'), '--variant', str(variant)], show=False)
            assessment = json.loads(result.stdout)
            assert assessment['verdict'] == item['expected'], (item, variant, result.stdout)
            assert not assessment['incomplete_evidence'], assessment
            totals[item['expected']] += 1
            label = Path(item['trace']).stem
            emit(f'score {label} variant={variant}: {assessment["verdict"]} (expected {item["expected"]}); reason={assessment["reason_code"]}')
            (ROOT / 'offline' / f'{label}-v{variant}.assessment.json').write_text(json.dumps(assessment, ensure_ascii=False, indent=2) + '\n')
    assert totals == {'PASS': 16, 'FAIL': 14}, totals
    emit('\nPASS: 16 authored positive variant replays; 14 expected negative variant rejections; 0 incomplete evidence.')
    emit('No live model or Claude Code execution was performed. run --plan only loads policies and prints budgets.')
