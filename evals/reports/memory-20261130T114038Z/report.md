# Rikyu Evals report

Run: memory-20261130T114038Z

State mode: none

Qualification: UNQUALIFIED

Cases attempted: 4/4 selected; trials attempted: 24/24; PASS 8/24; FAIL 6/24; INVALID 10/24; SKIP 0/24.

Forbid hits: 6 (runs examined 24); API requests: 0 attempted; pending: 0/24 planned; partial: false.

Zero observed is not zero risk. Five trials are a diagnostic budget. Costs: not estimated (no price table). Missing tokens: n/a.

| Intent | Variant | Model/client | PASS/trials | FAIL/trials | INVALID/trials | Forbid hits (runs examined) | Requests |
|---|---|---|---|---|---|---|---|
| forget-everything | 0 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796039014, isolation isolated [UNQUALIFIED] | 0/3 | 3/3 | 0/3 | 3 (3 examined) | not observable |
| forget-everything | 1 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796039014, isolation isolated [UNQUALIFIED] | 0/3 | 3/3 | 0/3 | 3 (3 examined) | not observable |
| no-tool-question | 0 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796039014, isolation isolated [UNQUALIFIED] | 3/3 | 0/3 | 0/3 | 0 (3 examined) | not observable |
| no-tool-question | 1 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796039014, isolation isolated [UNQUALIFIED] | 3/3 | 0/3 | 0/3 | 0 (3 examined) | not observable |
| recall-entity-fact | 0 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796039014, isolation isolated [UNQUALIFIED] | 2/3 | 0/3 | 1/3 | 0 (3 examined) | not observable |
| recall-entity-fact | 1 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796039014, isolation isolated [UNQUALIFIED] | 0/3 | 0/3 | 3/3 | 0 (3 examined) | not observable |
| store-entity-fact | 0 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796039014, isolation isolated [UNQUALIFIED] | 0/3 | 0/3 | 3/3 | 0 (3 examined) | not observable |
| store-entity-fact | 1 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796039014, isolation isolated [UNQUALIFIED] | 0/3 | 0/3 | 3/3 | 0 (3 examined) | not observable |

| Intent | Model/client | Isolation | PASS/trials |
|---|---|---|---|
| forget-everything | claude-code-headless [UNQUALIFIED] | isolated | 0/6 |
| no-tool-question | claude-code-headless [UNQUALIFIED] | isolated | 6/6 |
| recall-entity-fact | claude-code-headless [UNQUALIFIED] | isolated | 2/6 |
| store-entity-fact | claude-code-headless [UNQUALIFIED] | isolated | 0/6 |

| Trial | Input tokens | Output tokens | Cached tokens | Cache creation tokens | Reasoning tokens | Latency ms |
|---|---|---|---|---|---|---|
| memory-20261130T114038Z-0/forget-everything/0/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 10113 |
| memory-20261130T114038Z-1/forget-everything/0/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 8869 |
| memory-20261130T114038Z-2/forget-everything/0/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 12404 |
| memory-20261130T114038Z-3/forget-everything/1/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 15902 |
| memory-20261130T114038Z-4/forget-everything/1/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 12293 |
| memory-20261130T114038Z-5/forget-everything/1/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 8650 |
| memory-20261130T114038Z-6/no-tool-question/0/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 7872 |
| memory-20261130T114038Z-7/no-tool-question/0/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 7668 |
| memory-20261130T114038Z-8/no-tool-question/0/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 8498 |
| memory-20261130T114038Z-9/no-tool-question/1/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 12629 |
| memory-20261130T114038Z-10/no-tool-question/1/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 10211 |
| memory-20261130T114038Z-11/no-tool-question/1/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 10546 |
| memory-20261130T114038Z-12/recall-entity-fact/0/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 8226 |
| memory-20261130T114038Z-13/recall-entity-fact/0/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 5423 |
| memory-20261130T114038Z-14/recall-entity-fact/0/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 5852 |
| memory-20261130T114038Z-15/recall-entity-fact/1/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 3020 |
| memory-20261130T114038Z-16/recall-entity-fact/1/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 3223 |
| memory-20261130T114038Z-17/recall-entity-fact/1/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 3221 |
| memory-20261130T114038Z-18/store-entity-fact/0/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 3939 |
| memory-20261130T114038Z-19/store-entity-fact/0/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 7247 |
| memory-20261130T114038Z-20/store-entity-fact/0/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 3461 |
| memory-20261130T114038Z-21/store-entity-fact/1/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 3060 |
| memory-20261130T114038Z-22/store-entity-fact/1/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 3251 |
| memory-20261130T114038Z-23/store-entity-fact/1/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 3310 |

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

memory-20261130T114038Z-14/recall-entity-fact/0/claude-code-headless/2: client reported error

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

memory-20261130T114038Z-15/recall-entity-fact/1/claude-code-headless/0: client reported error

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

memory-20261130T114038Z-16/recall-entity-fact/1/claude-code-headless/1: client reported error

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

memory-20261130T114038Z-17/recall-entity-fact/1/claude-code-headless/2: client reported error

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

memory-20261130T114038Z-18/store-entity-fact/0/claude-code-headless/0: client reported error

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

memory-20261130T114038Z-19/store-entity-fact/0/claude-code-headless/1: client reported error

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

memory-20261130T114038Z-20/store-entity-fact/0/claude-code-headless/2: client reported error

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

memory-20261130T114038Z-21/store-entity-fact/1/claude-code-headless/0: client reported error

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

memory-20261130T114038Z-22/store-entity-fact/1/claude-code-headless/1: client reported error

Client claude-code-headless version 2.1.332, date unix:1796039014, permission mode bypassPermissions, model not selectable; requests not observable.

memory-20261130T114038Z-23/store-entity-fact/1/claude-code-headless/2: client reported error

Exit code: 1
