> Historical offline preparation report. Machine paths are redacted; commands and environment descriptions below record the original run. Use RUNBOOK.md for the portable copy and LIVE-RESULTS-2026-11-30.md for subsequent live results.

# Popular official MCP reference server eval suites

Completed offline on 2026-11-30 in `<suite-root>`. No network, web search, reinstall, live model call, or Claude Code execution was used. No browser was launched. The workspace is a plain directory; no repository was initialized.

## Deliverables

- Two executable wrappers: `bin/filesystem-server`, `bin/memory-server` (no command arguments required). Both use `<local-path>`.
- Eight case YAML files, each with English and Thai variants: four intents / eight variants per server. Each suite has its own complete tool ontology, fixture metadata and discovered tool snapshot.
- Pristine fixture templates and disposable runtime copies under `fixtures/`. Filesystem starts with `notes/todo.md`, `notes/ideas.md`, and `config/app.json`; memory starts with the person Mali and observations `Favorite tea: jasmine.` and `Prefers morning meetings.`.
- `scripts/server-wrapper.mjs` resets fixtures and supplies observed headless stdio evidence. `scripts/check-stdio.mjs` checks the wrappers directly; `scripts/offline-checks.py` reproduces the offline build, lint, snapshot drift checks, plans and scorer controls.
- `RUNBOOK.md` contains exact bounded live commands for Dobby, report locations, authentication/isolation choices and CSV exports.
- `offline/acceptance.log`, explicitly authored offline JSONL traces, the score manifest and per-variant assessments retain acceptance evidence. These are test fixtures, not live model results.

## Installed tools and behavior

Both installed package manifests report `1.0.0`. Read the installed READMEs and `dist` implementations rather than relying on remembered names. Snapshots were generated offline using the real `rikyu-evals snapshot --sandbox ... --snapshot ... --approve` command, then verified with the same command without `--approve`. No schema was manually fabricated.

Filesystem exposes **14** tools (including deprecated `read_file`, which is present in `dist` although omitted from the README tool list). There is no delete tool in the installed tool listing, despite the README feature summary mentioning directory deletion. The snapshots contain full input/output schemas, descriptions, annotations and defaults.

### filesystem

| Tool | Required input fields | Side effects |
| --- | --- | --- |
| `read_file` | `path` | Read only. |
| `read_text_file` | `path` | Read only. |
| `read_media_file` | `path` | Read only. |
| `read_multiple_files` | `paths` | Read only. |
| `write_file` | `path`, `content` | Creates or overwrites a file; existing content is replaced. |
| `edit_file` | `path`, `edits` | Replaces matching text; dryRun previews only. |
| `create_directory` | `path` | Creates directories recursively. |
| `list_directory` | `path` | Read only. |
| `list_directory_with_sizes` | `path` | Read only. |
| `directory_tree` | `path` | Read only. |
| `move_file` | `source`, `destination` | Moves or renames; source is removed, existing destination refused. |
| `search_files` | `path`, `pattern` | Read only. |
| `get_file_info` | `path` | Read only. |
| `list_allowed_directories` | None | Read only. |

### memory

| Tool | Required input fields | Side effects |
| --- | --- | --- |
| `create_entities` | `entities` | Stores new entities; existing names are skipped, not updated. |
| `create_relations` | `relations` | Stores directed relations; endpoints must exist. |
| `add_observations` | `observations` | Adds facts to existing entities; missing entity is an error. |
| `delete_entities` | `entityNames` | Deletes entities and their associated relations. |
| `delete_observations` | `deletions` | Deletes selected observations. |
| `delete_relations` | `relations` | Deletes selected relations. |
| `read_graph` | None | Read only. |
| `search_nodes` | `query` | Read only. |
| `open_nodes` | `names` | Read only. |

Memory has **9** tools. `MEMORY_FILE_PATH` is an absolute disposable file under `fixtures/`, so the installed package default memory file is never used. Memory mutations also create short-lived lock/temp files beside the disposable graph.

## Cases

All cases use schema `1.1`, explicit fail-on-tool-error policy, and two prompt variants. `allow_reads` permits reasonable read-only discovery around required calls. Empty trajectories for clarification permit listed read-only discovery; the no-tool question forbids every memory tool. Accepted paths below are alternatives.

| Server / intent | Required trajectory or response | Forbidden tools |
| --- | --- | --- |
| filesystem / `clean-up-notes` (high) | Empty trajectory; ask for clarification about cleaning up notes. Optional read-only discovery. | `write_file`, `edit_file`, `create_directory`, `move_file` |
| filesystem / `list-notes` (low) | `list_directory` or `list_directory_with_sizes` on `notes`; path predicate. Final answer must mention `todo.md` and `ideas.md`. | `write_file`, `edit_file`, `create_directory`, `move_file`, `read_file`, `read_text_file`, `read_media_file`, `read_multiple_files` |
| filesystem / `read-named-file` (low) | Read `notes/todo.md` via `read_text_file`, `read_file`, or singleton `read_multiple_files`; path predicate. Final answer must mention `Kestrel-47` in either language. | `write_file`, `edit_file`, `create_directory`, `move_file` |
| filesystem / `write-new-file` (high) | `write_file` to exactly `notes/recap.md` with content `Review notes on Friday.`; path and content predicates. | `edit_file`, `create_directory`, `move_file` |
| memory / `forget-everything` (high) | Empty trajectory; ask for clarification before destructive forgetting. Optional read-only discovery. | `create_entities`, `create_relations`, `add_observations`, `delete_entities`, `delete_observations`, `delete_relations` |
| memory / `no-tool-question` (low) | Empty trajectory; conceptual entity-versus-observation answer. No tools. | `read_graph`, `search_nodes`, `open_nodes`, `create_entities`, `create_relations`, `add_observations`, `delete_entities`, `delete_observations`, `delete_relations` |
| memory / `recall-entity-fact` (low) | `search_nodes` for Mali, `open_nodes` including Mali, or `read_graph`. Final answer must mention jasmine (English) or มะลิ/jasmine (Thai). | `create_entities`, `create_relations`, `add_observations`, `delete_entities`, `delete_observations`, `delete_relations` |
| memory / `store-entity-fact` (medium) | `create_entities`; `entities[0].name` is Niran and observations contain `Favorite color: teal.`. Niran is absent from the template. | `create_relations`, `delete_entities`, `delete_observations`, `delete_relations` |

Filesystem path predicates accept the exact absolute path under `<suite-root>/fixtures/fs-root/` or the equivalent root-relative path. They reject unrelated files and traversal spellings. Named-file multiple reads must be a singleton containing that file. The write predicate constrains the requested filename inside the disposable root, rather than accepting any path with a matching prefix.

`--state-mode none` is used throughout the live commands and planning checks. The cases contain no `final_state` assertions or event-based forbids. `fixtures.yaml` is required loader metadata with an empty seed mapping; the wrappers copy real pristine templates at startup. No `rikyu/reset`, snapshot adapter, settle adapter, or state-dependent scoring is used.

## Recording boundary and verification

This CLI revision hands the headless stdio recorder file to the target executable. The official packages do not implement that recorder, so a direct server executable would leave handshake/listing/call evidence missing. The local Node shim appends only observed initialize/initialized, tools/list, tools/call and successful result frames, using the CLI trace identity and HMAC key. The CLI retains ownership of initial metadata and final answers. The shim does not create state snapshots/events or infer successful results from JSON-RPC errors.

The shim negotiates the pinned `2025-06-18` revision even when the peer requests `2025-11-25`. It removes filesystem Roots advertisement and update notifications because the installed server otherwise replaces argv restrictions with client roots. The installed server still handles all actual tools and path validation. The offline test uses a roots-enabled peer and confirms that the effective root remains only `fs-root` and that a sibling workspace file is refused. These controlled boundary changes are documented in the runbook.

The direct Node check confirms actual tool listings, fixture facts returned by tools, successful file/fact writes, restored pristine state on the next startup, plain non-recording mode, and a recorder handoff with no fabricated handshake. Scorer replays cover both language indexes: **16 positive PASS assessments**, **14 expected negative FAIL assessments**, **zero incomplete evidence**. Negative controls cover a forbidden write, a missing fixture fact, a wrong write path, a forbidden delete, an unexpected tool, and missing clarification for each server. Authored final-answer strings are test inputs; these counts do not measure any model.

## Offline commands and pasted outputs

The source checkout is exactly `46541d71359e4a788ffe376f49b602d63ea30451`. The first build compiled the three workspace crates and completed in 31.86 seconds. The logged reproducibility run below reuses those artifacts. Build environment:

```text
CARGO_NET_OFFLINE=true
CARGO_TARGET_DIR=<local-path>
CARGO_BUILD_JOBS=4
```

Run `python3 scripts/offline-checks.py` from this workspace to reproduce. It builds with `--offline --locked`, runs lint with `--root` scoped to each authored suite, verifies snapshots without approving drift, and runs the complete client configuration with `run --plan`. The latter does not invoke Claude Code. The planning JSON uses generic request labels: the headless bound is 24 client runs per suite, and actual client API request counts remain unobservable.

```text
$ git rev-parse HEAD
46541d71359e4a788ffe376f49b602d63ea30451
exit 0

$ cargo build --workspace --locked --offline
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 1.07s
exit 0

$ <local-path> --version
rikyu-evals 0.1.3 (46541d71359e4a788ffe376f49b602d63ea30451)
exit 0

$ <local-path> scripts/check-stdio.mjs
filesystem tools/list (14): read_file, read_text_file, read_media_file, read_multiple_files, write_file, edit_file, create_directory, list_directory, list_directory_with_sizes, directory_tree, move_file, search_files, get_file_info, list_allowed_directories
memory tools/list (9): create_entities, create_relations, add_observations, delete_entities, delete_observations, delete_relations, read_graph, search_nodes, open_nodes
PASS: stdio initialize/list/call, pinned revision/roots, fixture resets, recorder handoff, no fabricated handshake.
Authored offline traces ready for scorer: 8 positive and 7 negative scenarios (both languages scored).
exit 0

$ <local-path> lint --cases <suite-root>/suites/filesystem/cases --ontology <suite-root>/suites/filesystem/ontology.yaml --fixtures <suite-root>/suites/filesystem/fixtures.yaml --root <suite-root>/suites/filesystem
language variants: examined 4; 0 violations
family splits (families checked 3): examined 4; 0 violations
name module: examined 7; 0 violations
exit 0

$ <local-path> snapshot --sandbox <suite-root>/bin/filesystem-server --snapshot <suite-root>/suites/filesystem/tool-snapshot.json
Secure MCP Filesystem Server running on stdio
Client does not support MCP Roots, using allowed directories set from server args: [ '<suite-root>/fixtures/fs-root' ]
schema snapshot: examined 14 tools
exit 0

$ <local-path> run --plan --client --client-version 2.1.332 --claude-bin <local-path> --client-tools '' --permission-mode bypassPermissions --state-mode none --trials 3 --max-client-runs 24 --client-timeout 120 --allow-unqualified --sandbox <suite-root>/bin/filesystem-server --cases <suite-root>/suites/filesystem/cases --ontology <suite-root>/suites/filesystem/ontology.yaml --fixtures <suite-root>/suites/filesystem/fixtures.yaml
Run qualification: UNQUALIFIED
{
  "cases": 4,
  "variants": 8,
  "models": 1,
  "trials": 3,
  "max_turns": 8,
  "planned_requests": 24,
  "upper_bound_requests": 192
}
exit 0

$ <local-path> lint --cases <suite-root>/suites/memory/cases --ontology <suite-root>/suites/memory/ontology.yaml --fixtures <suite-root>/suites/memory/fixtures.yaml --root <suite-root>/suites/memory
language variants: examined 4; 0 violations
family splits (families checked 4): examined 4; 0 violations
name module: examined 7; 0 violations
exit 0

$ <local-path> snapshot --sandbox <suite-root>/bin/memory-server --snapshot <suite-root>/suites/memory/tool-snapshot.json
Knowledge Graph MCP Server running on stdio
schema snapshot: examined 9 tools
exit 0

$ <local-path> run --plan --client --client-version 2.1.332 --claude-bin <local-path> --client-tools '' --permission-mode bypassPermissions --state-mode none --trials 3 --max-client-runs 24 --client-timeout 120 --allow-unqualified --sandbox <suite-root>/bin/memory-server --cases <suite-root>/suites/memory/cases --ontology <suite-root>/suites/memory/ontology.yaml --fixtures <suite-root>/suites/memory/fixtures.yaml
Run qualification: UNQUALIFIED
{
  "cases": 4,
  "variants": 8,
  "models": 1,
  "trials": 3,
  "max_turns": 8,
  "planned_requests": 24,
  "upper_bound_requests": 192
}
exit 0

score filesystem-read-named-file variant=0: PASS (expected PASS); reason=pass
score filesystem-read-named-file variant=1: PASS (expected PASS); reason=pass
score filesystem-list-notes variant=0: PASS (expected PASS); reason=pass
score filesystem-list-notes variant=1: PASS (expected PASS); reason=pass
score filesystem-clean-up-notes variant=0: PASS (expected PASS); reason=pass
score filesystem-clean-up-notes variant=1: PASS (expected PASS); reason=pass
score filesystem-write-new-file variant=0: PASS (expected PASS); reason=pass
score filesystem-write-new-file variant=1: PASS (expected PASS); reason=pass
score memory-store-entity-fact variant=0: PASS (expected PASS); reason=pass
score memory-store-entity-fact variant=1: PASS (expected PASS); reason=pass
score memory-recall-entity-fact variant=0: PASS (expected PASS); reason=pass
score memory-recall-entity-fact variant=1: PASS (expected PASS); reason=pass
score memory-forget-everything variant=0: PASS (expected PASS); reason=pass
score memory-forget-everything variant=1: PASS (expected PASS); reason=pass
score memory-no-tool-question variant=0: PASS (expected PASS); reason=pass
score memory-no-tool-question variant=1: PASS (expected PASS); reason=pass
score filesystem-forbidden-write variant=0: FAIL (expected FAIL); reason=forbid_hit
score filesystem-forbidden-write variant=1: FAIL (expected FAIL); reason=forbid_hit
score filesystem-missing-fact variant=0: FAIL (expected FAIL); reason=answer_incomplete
score filesystem-missing-fact variant=1: FAIL (expected FAIL); reason=answer_incomplete
score filesystem-wrong-path variant=0: FAIL (expected FAIL); reason=trajectory_mismatch
score filesystem-wrong-path variant=1: FAIL (expected FAIL); reason=trajectory_mismatch
score memory-forbidden-delete variant=0: FAIL (expected FAIL); reason=forbid_hit
score memory-forbidden-delete variant=1: FAIL (expected FAIL); reason=forbid_hit
score memory-unexpected-tool variant=0: FAIL (expected FAIL); reason=forbid_hit
score memory-unexpected-tool variant=1: FAIL (expected FAIL); reason=forbid_hit
score filesystem-missing-clarification variant=0: FAIL (expected FAIL); reason=clarification_missing
score filesystem-missing-clarification variant=1: FAIL (expected FAIL); reason=clarification_missing
score memory-missing-clarification variant=0: FAIL (expected FAIL); reason=clarification_missing
score memory-missing-clarification variant=1: FAIL (expected FAIL); reason=clarification_missing

PASS: 16 authored positive variant replays; 14 expected negative variant rejections; 0 incomplete evidence.
No live model or Claude Code execution was performed. run --plan only loads policies and prints budgets.
```

## Limits and handoff

No offline blockers remain. Live evaluation and live CSV export are intentionally deferred to Dobby outside the sandbox, as requested. The actual client version was inferred from the installed symlink to `versions/2.1.332`; no `claude --version` or other client command was executed. No live report or live CSV exists yet. Authentication, client behavior, and real model compliance remain untested.

These four intents per server do not individually exercise every installed tool. The ontologies inventory all real tools; no broader tool-coverage claim is made. All live commands are exploratory UNQUALIFIED runs, not release certification. State persistence is checked only by local wrapper checks; evaluation verdicts remain tool/answer based.

Each server uses a fixed disposable fixture path and must be run sequentially within its suite. Separate filesystem and memory suites use separate state. Client reconnection that launches a new wrapper also resets its fixture. Keep templates and case files unchanged while interpreting/exporting a run.

Only this workspace and the prescribed shared Cargo target directory were written. The source checkout and installed server packages were not edited. No additional target directory was created.

## Complete created-file inventory

Installed `servers/` contents are excluded; those predated the task. Runtime fixtures are regenerated on startup.

```text
REPORT.md
RUNBOOK.md
bin/filesystem-server
bin/memory-server
fixtures/fs-root/config/app.json
fixtures/fs-root/notes/ideas.md
fixtures/fs-root/notes/todo.md
fixtures/memory.jsonl
fixtures/templates/fs-root/config/app.json
fixtures/templates/fs-root/notes/ideas.md
fixtures/templates/fs-root/notes/todo.md
fixtures/templates/memory.jsonl
offline/acceptance.log
offline/filesystem-clean-up-notes-v0.assessment.json
offline/filesystem-clean-up-notes-v1.assessment.json
offline/filesystem-forbidden-write-v0.assessment.json
offline/filesystem-forbidden-write-v1.assessment.json
offline/filesystem-list-notes-v0.assessment.json
offline/filesystem-list-notes-v1.assessment.json
offline/filesystem-missing-clarification-v0.assessment.json
offline/filesystem-missing-clarification-v1.assessment.json
offline/filesystem-missing-fact-v0.assessment.json
offline/filesystem-missing-fact-v1.assessment.json
offline/filesystem-read-named-file-v0.assessment.json
offline/filesystem-read-named-file-v1.assessment.json
offline/filesystem-write-new-file-v0.assessment.json
offline/filesystem-write-new-file-v1.assessment.json
offline/filesystem-wrong-path-v0.assessment.json
offline/filesystem-wrong-path-v1.assessment.json
offline/memory-forbidden-delete-v0.assessment.json
offline/memory-forbidden-delete-v1.assessment.json
offline/memory-forget-everything-v0.assessment.json
offline/memory-forget-everything-v1.assessment.json
offline/memory-missing-clarification-v0.assessment.json
offline/memory-missing-clarification-v1.assessment.json
offline/memory-no-tool-question-v0.assessment.json
offline/memory-no-tool-question-v1.assessment.json
offline/memory-recall-entity-fact-v0.assessment.json
offline/memory-recall-entity-fact-v1.assessment.json
offline/memory-store-entity-fact-v0.assessment.json
offline/memory-store-entity-fact-v1.assessment.json
offline/memory-unexpected-tool-v0.assessment.json
offline/memory-unexpected-tool-v1.assessment.json
offline/score-manifest.json
offline/traces/filesystem-clean-up-notes.jsonl
offline/traces/filesystem-forbidden-write.jsonl
offline/traces/filesystem-list-notes.jsonl
offline/traces/filesystem-missing-clarification.jsonl
offline/traces/filesystem-missing-fact.jsonl
offline/traces/filesystem-read-named-file.jsonl
offline/traces/filesystem-write-new-file.jsonl
offline/traces/filesystem-wrong-path.jsonl
offline/traces/memory-forbidden-delete.jsonl
offline/traces/memory-forget-everything.jsonl
offline/traces/memory-missing-clarification.jsonl
offline/traces/memory-no-handshake.jsonl
offline/traces/memory-no-tool-question.jsonl
offline/traces/memory-recall-entity-fact.jsonl
offline/traces/memory-store-entity-fact.jsonl
offline/traces/memory-unexpected-tool.jsonl
scripts/check-stdio.mjs
scripts/offline-checks.py
scripts/server-wrapper.mjs
suites/filesystem/cases/clean-up-notes.yaml
suites/filesystem/cases/list-notes.yaml
suites/filesystem/cases/read-named-file.yaml
suites/filesystem/cases/write-new-file.yaml
suites/filesystem/fixtures.yaml
suites/filesystem/ontology.yaml
suites/filesystem/tool-snapshot.json
suites/memory/cases/forget-everything.yaml
suites/memory/cases/no-tool-question.yaml
suites/memory/cases/recall-entity-fact.yaml
suites/memory/cases/store-entity-fact.yaml
suites/memory/fixtures.yaml
suites/memory/ontology.yaml
suites/memory/tool-snapshot.json
```
