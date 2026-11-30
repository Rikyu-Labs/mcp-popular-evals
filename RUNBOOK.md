# Running the suites

The saved experiments used rikyu-evals revision `46541d71359e4a788ffe376f49b602d63ea30451`, Claude Code headless 2.1.332, and both MCP servers at 1.0.0. Use the lockfile with `npm ci` to reproduce dependencies. No packages are bundled.

## Prepare

Run from the checkout root with Node.js and Python 3 on PATH:

```sh
export SUITE_ROOT="$(pwd -P)"
export EVALS="$(command -v rikyu-evals)"
export CLAUDE_BIN="$(command -v claude)"
: "${EVALS:?Install or build rikyu-evals and set EVALS to its executable}"
: "${CLAUDE_BIN:?Install Claude Code and set CLAUDE_BIN to its executable}"
npm ci --prefix "$SUITE_ROOT/servers"
python3 "$SUITE_ROOT/scripts/render-cases.py"
```

The case renderer substitutes `{{SUITE_ROOT}}` with the absolute checkout path, preserving all other bytes. It writes `.rendered/<suite>/cases/`, which is gitignored. Render after moving the checkout. The source templates retain the original English and Thai variants. The historic path regexes are preserved literally; choose a checkout path without regex metacharacters or YAML-sensitive characters.

## Offline reproduction

Supply a local evaluator source checkout and an existing Cargo cache. Set `EVALS_SOURCE` to that checkout and `CARGO_TARGET_DIR` to your chosen build directory. `EVALS` must point to the resulting debug executable. No dependency downloads are attempted by the offline build.

```sh
: "${EVALS_SOURCE:?Set the evaluator source checkout}"
: "${CARGO_TARGET_DIR:?Set the evaluator Cargo target directory}"
python3 "$SUITE_ROOT/scripts/offline-checks.py"
```

Equivalent path options are `--suite-root`, `--evals-source`, `--target-dir`, `--evals`, `--claude-bin`, and `--node` (environment: `NODE_BIN`, default `node` on PATH). Missing configuration produces a clear argument error.

This checks the pinned evaluator revision, builds with `cargo build --workspace --locked --offline`, renders cases, runs direct stdio checks, lint, schema snapshots, budget plans and 30 scorer controls: 16 positive passes and 14 expected negative rejections. It does not invoke Claude Code or a model. It regenerates `offline/` evidence and resets disposable fixtures, modifying tracked files. Generated evidence contains local paths; review and redact it before any future publication. Do not replay the redacted historical traces as authenticated evidence: path redaction changes hashed payloads.

## Live evaluation (explicit opt-in)

Live commands invoke Claude Code and may incur costs. Supply `CLAUDE_CODE_OAUTH_TOKEN` through your environment; scripts never read a personal credential file. Default isolation creates a fresh HOME and working directory per trial.

Review schema drift first; do not approve a changed snapshot without review:

```sh
for S in filesystem memory; do
  "$EVALS" snapshot --sandbox "$SUITE_ROOT/bin/$S-server" \
    --snapshot "$SUITE_ROOT/suites/$S/tool-snapshot.json"
done
```

Then run both suites sequentially, or memory alone:

```sh
bash "$SUITE_ROOT/scripts/run-live.sh"
# Alternatively:
# bash "$SUITE_ROOT/scripts/run-live-memory.sh"
```

Each suite has four intents × two variants × three trials = 24 client runs, with `--max-client-runs 24` and `--client-timeout 120`. Built-in client tools are disabled. `--permission-mode bypassPermissions` permits fixture writes. `--state-mode none` disables state-adapter methods. Never run concurrent processes against the same disposable fixtures.

Scripts render cases before running and use them for both evaluation and CSV export. They retain nonzero run status and export reports when available. Outputs go to `evals/reports/<suite>-<timestamp>-<pid>/`; raw artifacts and logs are ignored. Only reviewed, redacted `report.md` and `report.csv` summaries should be committed.

## Interpretation

These runs are exploratory **UNQUALIFIED** evidence. Cases assert tool trajectories, arguments, forbids, clarification and answer facts, not final state or events. Inspect every FAIL and INVALID before drawing conclusions. The initial memory run's INVALID trials were caused by an account usage limit; the completed rerun is described in `LIVE-RESULTS-2026-11-30.md`.

The shim resets only `fixtures/fs-root/` or `fixtures/memory.jsonl` from templates. It records observed initialize/initialized, listings, calls and results, negotiates protocol `2025-06-18`, and removes filesystem Roots capabilities and updates to keep access pinned to the disposable filesystem root. JSON-RPC errors are forwarded without fabricating successful evidence. Live stdio runs discover tools themselves, so review saved snapshot drift separately.
