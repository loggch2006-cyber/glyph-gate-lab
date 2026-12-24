# Glyph Gate · What changed if the text stayed the same?

An agent reviewing a release sees the label **A 茶𠀀** in both builds. A string diff is empty.
The old stack routes the last character to Extension. The new stack dropped that face.
Query **lostroute** to retrieve the missing U+20000 at scalar index 3, then **restored** for the repair.
Compare **newcopy** for an identical final label that needs a different fix.

A standalone Apache-2.0 pack for [Knolo challenge #294, lane 3](https://github.com/HiveForensics-AI/knolo-core/issues/294).
All strings and coverage tables are synthetic. No fonts, private inputs or external services are needed.

| Search key | Expected | What to check |
| --- | --- | --- |
| lostroute | BLOCK | Font change only |
| newcopy | BLOCK | Text change only |
| legacygap | DEBT | Existing gap survives an unrelated edit |
| restored | CLEAR | Repaired route |
| accentwatch | REVIEW | Decomposed accent spans faces |
| variantwatch | REVIEW | Sequence support unknown |
| fallbackok | CLEAR | New text covered by a fallback |

## Replay the published evidence

Tested with Node 24 and pnpm. Installation fetches the locked packages. The checks run locally.

```sh
pnpm install --frozen-lockfile --ignore-scripts --config.node-linker=hoisted
node --test cases.test.mjs
node check.mjs
```

[skills.v5](skills.v5) · [Full verify and cite outputs](verification.json) · [Example receipt](lostroute.receipt.json)

```text
sha256    7e400e5981e4a69ce7540897893ac1f9ff54ee19806690b7a839301e1495306e
stateRoot sha256-a5992ac753d66d4cb653d52643c91609275bf928bbd1d4c98386755709dd4aa4
```

To inspect one pair or rebuild and check every live MCP hit against its exact source passage:

```sh
pnpm exec knolo receipt verify lostroute.receipt.json --pack skills.v5
pnpm exec knolo receipt cite lostroute.receipt.json --pack skills.v5
node build.mjs
node check.mjs --rebuilt
```

The build follows [pack/share/mount](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/pack-share-mount.md) and [receipt bundles](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/receipt-bundle.md).
It writes seven passages to an isolated temporary home, runs Box build and export, mounts the local image by digest, searches over MCP stdio, and exports each receipt. New bundles go to **rebuilt/**. Session timestamps and receipt IDs can change. The checker requires the published image digest, distinct hit IDs and a successful replay for each query. The citation binds the bundle and image. Only the separate tests check the decision logic.

## Reuse and limits

Import **inspect** from [cases.mjs](cases.mjs) with before/after strings and oldStack/stack objects mapping named faces to covered characters in priority order. A new missing scalar blocks even when there is also old debt. Combining marks, joiners, emoji modifiers and selectors flag review ahead of old debt. Indices include whitespace. The checker skips ASCII spaces, tabs and line breaks and does no normalization. CLEAR means the simple scalar check passed. It cannot certify shaping, typography or real font coverage. Inspect the rendered UI separately.

Created with Codex assistance. Code, synthetic fixtures and pack are released under [Apache-2.0](LICENSE).
