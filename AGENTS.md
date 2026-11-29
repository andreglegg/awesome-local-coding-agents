# Agent instructions

## Start here

This is an evidence-backed catalog of terminal coding agents for local inference. Optimize for accurate, reproducible claims, not a longer list. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. For benchmark work, also read the [methodology](docs/methodology.md) and [verification policy](docs/verification.md).

## Catalog changes

- Edit [data/agents.json](data/agents.json) for entries, labels, and evidence. Do not hand-edit the generated README. To change its prose or layout, edit [scripts/generate-readme.mjs](scripts/generate-readme.mjs) and regenerate.
- Confirm that an active entry has a usable terminal coding interface, operates on a codebase, and has a documented local inference path. Cite first-party docs, source, or tests that support the exact claim. Prefer stable links to a release or commit where practical. If a source is unreachable or inconclusive, say so rather than guessing, removing an entry, or refreshing its `lastReviewed` date.
- Treat documented local inference, offline operation, and small-model performance as separate claims. Use the narrowest supported label. For `candidate`, record a concrete small-model engineering signal, not just an Ollama integration. Do not infer hardware fit from model size or backend support.

## Benchmark changes

- Do not mark an agent `verified` without qualifying unassisted passing results for the **same** eligible model configuration: T0, T2, and at least one of T1 or T3. The limit is 14B **total** parameters; quantization and active MoE parameters do not change that limit. Follow the methodology for the full gate and what counts as assistance.
- Put actual result records in [benchmarks/results/](benchmarks/results/) using its template. Record the exact agent version, model and quantization, backend and version, context, hardware, task version, intervention, and verifier outcome. Keep failed or assisted runs labeled as such. Do not attach credentials, private repo content, or raw output containing personal or machine identifiers.
- Keep graders and reference answers out of the tested agent's workspace. Do not relax acceptance criteria to make a run pass, overwrite historical results, or execute untrusted benchmark output in privileged CI. Fixture and Docker checks alone are not model runs.

## Before handing off

From the repo root, with Node.js 20 or newer (CI uses Node.js 22):

```sh
npm run generate
npm run check
git diff --check
```

Review the generated diff for unrelated changes and preserve existing contributor credit. In the PR or handoff, list what changed, link the supporting evidence, and report which checks passed, failed, or were not run. A green `npm run check` validates the catalog, submitted result records, tests, fixtures, and README consistency; it does not reproduce a real-model benchmark.
