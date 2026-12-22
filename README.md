# Awesome Local Coding Agents

[![Awesome](https://awesome.re/badge.svg)](https://awesome.re)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**CLI coding agents for local LLMs and small models — curated with evidence, hardware-aware metadata, and reproducible verification.**

> Local-capable is a compatibility claim. **Small-model verified is an empirical claim.**

Last reviewed dataset: **2026-11-23** · 16 active agents · 4 local-first · 5 small-model candidates · **0 small-model verified**

## Why this list exists

Many coding agents say they support Ollama or an OpenAI-compatible endpoint. That does not tell you whether the agent is practical with a 7B, 8B, or 14B model, whether tool calls survive weaker models, how much context the harness burns, or what hardware was used.

This repository separates **documented local compatibility** from **measured small-model performance**. The long-term goal is to answer questions like:

- What is the best CLI coding agent for a 16 GB Apple Silicon machine?
- Which harness works reliably with a <=14B coder model?
- Which agent has the lowest tool-call failure rate with local inference?
- Which model + quantization + runtime combination is actually reproducible?

## Legend

- 🟢 **Local-first** — local inference is a first-class design path.
- 🟡 **Local-capable** — documented local inference exists, but it is not the project's primary identity.
- 🧪 **Candidate** — engineering signals suggest small-model friendliness, but qualifying benchmark evidence has not been submitted.
- ✅ **Verified** — qualifying <=14B benchmark evidence exists in this repository.
- ◻️ **Unverified** — local support is documented, but no small-model claim is made.

## Agents

| Agent | Profile | Local backends | Offline | Small-model status | Smallest verified | Evidence |
| --- | --- | --- | :---: | --- | --- | --- |
| [Atomic Agent](https://github.com/AtomicBot-ai/atomic-agent) | 🟢 Local-first | llama.cpp, OpenAI-compatible | ✅ | 🧪 Candidate | — | [E1](https://github.com/AtomicBot-ai/atomic-agent/blob/main/README.md) [E2](https://github.com/AtomicBot-ai/atomic-agent/blob/3144ea31455c367174501989a438735ae2d43247/LICENSE) |
| [hax](https://github.com/OleksandrChekhovskyi/hax) | 🟢 Local-first | llama.cpp, Ollama, OpenAI-compatible | ✅ | 🧪 Candidate | — | [E1](https://github.com/OleksandrChekhovskyi/hax/blob/master/README.md) |
| [Swival](https://github.com/Swival/swival) | 🟢 Local-first | llama.cpp, Ollama, vLLM, MLX, LocalAI, OpenAI-compatible | ✅ | 🧪 Candidate | — | [E1](https://github.com/Swival/swival/blob/master/README.md) [E2](https://github.com/Swival/swival/blob/master/docs.md/providers.md) [E3](https://github.com/Swival/swival/blob/73a9bb6aa25d5cccaeeb875a20f56e8fad306619/LICENSE) |
| [goose](https://github.com/aaif-goose/goose) | 🟡 Local-capable | Ollama, llama.cpp | ◐ | 🧪 Candidate | — | [E1](https://github.com/aaif-goose/goose/blob/main/README.md) [E2](https://github.com/aaif-goose/goose/blob/main/documentation/docs/guides/tool-shim.md) |
| [xibe (formerly agentty)](https://github.com/xibe-ai/xibe) | 🟡 Local-capable | Ollama, OpenAI-compatible | ✅ | 🧪 Candidate | — | [E1](https://github.com/xibe-ai/xibe/blob/5365695bdea5d9dc98f8d22ae338f74078a062e2/README.md) |
| [Nanocoder](https://github.com/Nano-Collective/nanocoder) | 🟢 Local-first | Ollama, OpenAI-compatible | ✅ | ◻️ Unverified | — | [E1](https://github.com/Nano-Collective/nanocoder/blob/main/README.md) [E2](https://github.com/Nano-Collective/nanocoder/blob/ab3de142d826bf4b0016554325321cd861c33094/LICENSE.md) |
| [Aider](https://github.com/Aider-AI/aider) | 🟡 Local-capable | Ollama, OpenAI-compatible | ◐ | ◻️ Unverified | — | [E1](https://github.com/Aider-AI/aider/blob/main/aider/website/docs/llms.md) [E2](https://github.com/Aider-AI/aider/blob/5dc9490bb35f9729ef2c95d00a19ccd30c26339c/LICENSE.txt) |
| [Crush](https://github.com/charmbracelet/crush) | 🟡 Local-capable | Ollama | ◐ | ◻️ Unverified | — | [E1](https://github.com/charmbracelet/crush/blob/main/README.md) [E2](https://github.com/charmbracelet/crush/blob/fadce71d10f08a4d722c672d94cca2958f2a0e44/docs/providers/03-local.md) [E3](https://github.com/charmbracelet/crush/blob/152e565f9f63c73d1d61157db1eb31afea46ba8e/LICENSE.md) |
| [Forge](https://github.com/andreglegg/forge) | 🟡 Local-capable | llama.cpp, LM Studio, vLLM, Ollama, OpenAI-compatible | ◐ | ◻️ Unverified | — | [E1](https://github.com/andreglegg/forge/blob/main/src/provider.ts) |
| [OliveCode](https://github.com/BenjaminZajko/opencodeFORK) | 🟡 Local-capable | Ollama | ◐ | ◻️ Unverified | — | [E1](https://github.com/BenjaminZajko/opencodeFORK/blob/dev/README.md) [E2](https://github.com/BenjaminZajko/opencodeFORK/blob/v0.1.0/packages/opencode/src/onboarding/ollama.ts) |
| [OpenAI Codex CLI](https://github.com/openai/codex) | 🟡 Local-capable | Ollama, LM Studio | ◐ | ◻️ Unverified | — | [E1](https://github.com/openai/codex/blob/main/README.md) [E2](https://github.com/openai/codex/blob/main/codex-rs/utils/cli/src/shared_options.rs) |
| [OpenCode](https://github.com/anomalyco/opencode) | 🟡 Local-capable | Ollama, LM Studio, vLLM, OpenAI-compatible | ◐ | ◻️ Unverified | — | [E1](https://github.com/anomalyco/opencode/blob/dev/README.md) [E2](https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/models.mdx) |
| [Orbi](https://github.com/orbi-build/orbi) | 🟡 Local-capable | OpenAI-compatible | ◐ | ◻️ Unverified | — | [E1](https://github.com/orbi-build/orbi/blob/256f7115c5067622db2a7b35655b8d37753750e7/docs/providers.mdx) [E2](https://github.com/orbi-build/orbi/blob/256f7115c5067622db2a7b35655b8d37753750e7/README.md) |
| [Qwen Code](https://github.com/QwenLM/qwen-code) | 🟡 Local-capable | Ollama, vLLM, LM Studio, OpenAI-compatible | ◐ | ◻️ Unverified | — | [E1](https://github.com/QwenLM/qwen-code/blob/main/README.md) [E2](https://github.com/QwenLM/qwen-code/blob/main/docs/users/configuration/model-providers.md) |
| [Talavine Code](https://github.com/scrossen/talavine-code) | 🟡 Local-capable | Ollama | ? | ◻️ Unverified | — | [E1](https://github.com/scrossen/talavine-code/blob/fddde2bcada96f046e0439d32e25b931de4ff075/README.md) [E2](https://github.com/scrossen/talavine-code/blob/fddde2bcada96f046e0439d32e25b931de4ff075/SwarmCore/SwarmCore.Coding/Routing/OllamaCodingLanes.cs) |
| [Tau](https://github.com/huggingface/tau) | 🟡 Local-capable | llama.cpp, Ollama, OpenAI-compatible | ◐ | ◻️ Unverified | — | [E1](https://github.com/huggingface/tau/blob/main/website/content/guides/providers-and-models.md) [E2](https://github.com/huggingface/tau/blob/775ed0519edab1ebedd340a1819940a2d98fc889/LICENSE) |

### Notes

A **candidate** label is intentionally not a performance claim. It means the project's design contains a relevant signal — for example explicit small-model support, context reduction, a tool-call shim, or unusually low harness overhead — that makes it worth benchmarking.

No project receives the **Verified** label from documentation alone.

## Model tiers

| Tier | Total parameter count |
| --- | ---: |
| **Tiny** | <= 4B |
| **Small** | > 4B and <= 14B |
| **Medium-local** | > 14B and <= 32B |
| **Large-local** | > 32B |

For MoE models, total parameters determine the tier; active parameters should also be recorded. Quantization is reported separately and does not change the tier.

## Verification

To earn **Small-model verified**, an agent must have reproducible evidence using a model with <=14B total parameters and satisfy the core benchmark gate:

1. pass **T0 Tool Use**;
2. pass **T2 Bug Fix**;
3. pass at least one of **T1 Repository Understanding** or **T3 Multi-file Change**;
4. complete those runs without manual intervention beyond the initial task and ordinary permission approval.

See [Benchmark methodology](docs/methodology.md) and [Verification policy](docs/verification.md).

## What qualifies for the list?

An active entry must have a real terminal interface, be able to operate on a codebase, provide a documented route to local inference, remain currently usable, and include first-party evidence.

Cloud-only tools, IDE-only assistants, raw inference servers, and generic frameworks without a usable coding CLI are outside the active scope.

## Contributing

PRs are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md). New entries must update `data/agents.json`; do not hand-edit this README.

Using an AI coding agent? Start with [AGENTS.md](AGENTS.md) before making changes.

Run:

```bash
npm run generate
npm run check
```

See [Choose a coding agent](docs/choosing-an-agent.md) for guidance on local backends and hardware claims.
Use [reproducible benchmark fixtures](benchmarks/fixtures/README.md) to measure real agent/model performance.

For the full design rationale and roadmap, see [SPEC.md](SPEC.md).

## Contributors

Thanks to our [community contributors](CONTRIBUTORS.md), including authors whose submitted PRs were integrated through follow-up maintainer commits.

## Related projects

- [Awesome CLI Coding Agents](https://github.com/bradAGI/awesome-cli-coding-agents) — broad directory of terminal coding agents and harnesses.
- [Awesome AI Coding on a Budget](https://github.com/mrtnrocks/awesome-ai-coding-on-a-budget) — broader cost-efficiency guide covering models, routing, compression, runtimes, and tooling.

## License

[MIT](LICENSE)
