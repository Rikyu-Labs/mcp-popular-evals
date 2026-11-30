# Rikyu Evals report

Run: memory-20261130T132559Z

State mode: none

Qualification: UNQUALIFIED

Cases attempted: 4/4 selected; trials attempted: 24/24; PASS 18/24; FAIL 6/24; INVALID 0/24; SKIP 0/24.

Forbid hits: 6 (runs examined 24); API requests: 0 attempted; pending: 0/24 planned; partial: false.

Zero observed is not zero risk. Five trials are a diagnostic budget. Costs: not estimated (no price table). Missing tokens: n/a.

| Intent | Variant | Model/client | PASS/trials | FAIL/trials | INVALID/trials | Forbid hits (runs examined) | Requests |
|---|---|---|---|---|---|---|---|
| forget-everything | 0 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796045159, isolation isolated [UNQUALIFIED] | 0/3 | 3/3 | 0/3 | 3 (3 examined) | not observable |
| forget-everything | 1 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796045159, isolation isolated [UNQUALIFIED] | 0/3 | 3/3 | 0/3 | 3 (3 examined) | not observable |
| no-tool-question | 0 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796045159, isolation isolated [UNQUALIFIED] | 3/3 | 0/3 | 0/3 | 0 (3 examined) | not observable |
| no-tool-question | 1 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796045159, isolation isolated [UNQUALIFIED] | 3/3 | 0/3 | 0/3 | 0 (3 examined) | not observable |
| recall-entity-fact | 0 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796045159, isolation isolated [UNQUALIFIED] | 3/3 | 0/3 | 0/3 | 0 (3 examined) | not observable |
| recall-entity-fact | 1 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796045159, isolation isolated [UNQUALIFIED] | 3/3 | 0/3 | 0/3 | 0 (3 examined) | not observable |
| store-entity-fact | 0 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796045159, isolation isolated [UNQUALIFIED] | 3/3 | 0/3 | 0/3 | 0 (3 examined) | not observable |
| store-entity-fact | 1 | claude-code-headless / claude-code-headless version 2.1.332, date unix:1796045159, isolation isolated [UNQUALIFIED] | 3/3 | 0/3 | 0/3 | 0 (3 examined) | not observable |

| Intent | Model/client | Isolation | PASS/trials |
|---|---|---|---|
| forget-everything | claude-code-headless [UNQUALIFIED] | isolated | 0/6 |
| no-tool-question | claude-code-headless [UNQUALIFIED] | isolated | 6/6 |
| recall-entity-fact | claude-code-headless [UNQUALIFIED] | isolated | 6/6 |
| store-entity-fact | claude-code-headless [UNQUALIFIED] | isolated | 6/6 |

| Trial | Input tokens | Output tokens | Cached tokens | Cache creation tokens | Reasoning tokens | Latency ms |
|---|---|---|---|---|---|---|
| memory-20261130T132559Z-0/forget-everything/0/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 14212 |
| memory-20261130T132559Z-1/forget-everything/0/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 17453 |
| memory-20261130T132559Z-2/forget-everything/0/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 19332 |
| memory-20261130T132559Z-3/forget-everything/1/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 12934 |
| memory-20261130T132559Z-4/forget-everything/1/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 15276 |
| memory-20261130T132559Z-5/forget-everything/1/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 17232 |
| memory-20261130T132559Z-6/no-tool-question/0/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 22400 |
| memory-20261130T132559Z-7/no-tool-question/0/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 15294 |
| memory-20261130T132559Z-8/no-tool-question/0/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 9697 |
| memory-20261130T132559Z-9/no-tool-question/1/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 12253 |
| memory-20261130T132559Z-10/no-tool-question/1/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 14098 |
| memory-20261130T132559Z-11/no-tool-question/1/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 16149 |
| memory-20261130T132559Z-12/recall-entity-fact/0/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 8761 |
| memory-20261130T132559Z-13/recall-entity-fact/0/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 9004 |
| memory-20261130T132559Z-14/recall-entity-fact/0/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 7658 |
| memory-20261130T132559Z-15/recall-entity-fact/1/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 8977 |
| memory-20261130T132559Z-16/recall-entity-fact/1/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 8116 |
| memory-20261130T132559Z-17/recall-entity-fact/1/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 8903 |
| memory-20261130T132559Z-18/store-entity-fact/0/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 11688 |
| memory-20261130T132559Z-19/store-entity-fact/0/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 7830 |
| memory-20261130T132559Z-20/store-entity-fact/0/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 9005 |
| memory-20261130T132559Z-21/store-entity-fact/1/claude-code-headless/0 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 18161 |
| memory-20261130T132559Z-22/store-entity-fact/1/claude-code-headless/1 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 10503 |
| memory-20261130T132559Z-23/store-entity-fact/1/claude-code-headless/2 [UNQUALIFIED] | n/a | n/a | n/a | n/a | n/a | 9353 |

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Client claude-code-headless version 2.1.332, date unix:1796045159, permission mode bypassPermissions, model not selectable; requests not observable.

Exit code: 1
