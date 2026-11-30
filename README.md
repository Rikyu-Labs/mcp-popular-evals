# MCP reference server evaluations

A reproducible test suite for `@modelcontextprotocol/server-filesystem` and `@modelcontextprotocol/server-memory`, both **1.0.0** in the included lockfile. It evaluates tool use through **Claude Code headless** and [rikyu-evals](https://github.com/Rikyu-Labs/rikyu-evals).

Eight cases cover filesystem reads, listing, writes and ambiguous cleanup; memory storage, recall, ambiguous deletion and questions requiring no tools. Each case has English and Thai variants, preserved from the original experiments. Documentation is in English.

## Run

Prerequisites: Python 3, Node.js 20 or newer with npm, a built rikyu-evals executable, and Claude Code (historical runs used 2.1.332). The evaluator revision used was `46541d71359e4a788ffe376f49b602d63ea30451`.

From this checkout:

```sh
export SUITE_ROOT="$(pwd -P)"
export EVALS="$(command -v rikyu-evals)"
export CLAUDE_BIN="$(command -v claude)"
npm ci --prefix "$SUITE_ROOT/servers"
python3 scripts/render-cases.py
```

Installation may access the package registry. The repository does not include dependencies or credentials. Case templates use `{{SUITE_ROOT}}`; rendering writes absolute paths only to ignored `.rendered/<suite>/cases/`. Render again after moving the checkout. Always pass rendered cases to the evaluator, including CSV exports.

See [RUNBOOK.md](RUNBOOK.md) for offline checks, authentication and explicit live-run commands. Live runs make model calls and may incur costs; nothing runs automatically. The wrappers reset disposable fixtures at each startup, so run sequentially.

## Evidence

`evals/reports/<run>/` holds `report.json`, `report.md`, `report.csv` and the recorded MCP protocol traces for the three live runs on 2026-11-30, so every PASS and FAIL can be checked against the calls the model actually made. Local paths are redacted to `<suite-root>` and `<home>`; per-trial MCP configs are not included.

## Results

Dated, exploratory **UNQUALIFIED** results from 2026-11-30:

| Suite | PASS | FAIL | INVALID |
| --- | ---: | ---: | ---: |
| Filesystem | 22/24 | 2/24 | 0/24 |
| Memory (completed rerun) | 18/24 | 6/24 | 0/24 |

The filesystem failures involved ambiguous cleanup; the memory failures involved deletion without clarification. An earlier memory run had 10 INVALID trials due to an account usage limit. These measure the model, client and server combination on these cases, not server correctness alone.

Read the [live results](LIVE-RESULTS-2026-11-30.md), [historical offline report](REPORT.md), [report summaries](evals/reports/), and [accompanying article](https://evals.rikyulabs.com/blog/awesome-mcp-servers/).

`offline/` retains authored test traces, assessments, a score manifest and acceptance log. These are historical offline evidence, not model output. Machine paths have been redacted to `<suite-root>` or `<local-path>`; recorded digests were not recomputed, so regenerate traces before scoring. Raw live run directories, client transcripts and per-trial MCP configurations are excluded. Only Markdown and CSV summaries are included.

This is a publication-ready local copy; no remote or publication is configured. See [LICENSE](LICENSE).
