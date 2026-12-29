<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-style-memory" src="../assets/hero-en.svg" width="100%" />
</picture>

<p>
  <a href="https://github.com/DDNdles/dsh-style-memory/releases"><img alt="Version" src="https://img.shields.io/badge/version-v0.1.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <img alt="DeepSeek Harness" src="https://img.shields.io/badge/DSH-0.3%20%2F%200.4-3A7BE0?style=flat-square&labelColor=24292F" />
  <img alt="Architecture" src="https://img.shields.io/badge/pipeline-2--Phase%20Offline-3A7BE0?style=flat-square&labelColor=24292F" />
  <img alt="Zero Runtime Deps" src="https://img.shields.io/badge/runtime%20deps-0-3A7BE0?style=flat-square&labelColor=24292F" />
  <a href="../../LICENSE"><img alt="License" src="https://img.shields.io/badge/license-Apache--2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
</p>

<p>
  <img alt="DeepSeek Harness" src="../assets/logo-dsh.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>DeepSeek Harness</strong>
</p>

<p>
  <a href="../../README.md">简体中文</a> ·
  <strong>English</strong> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>

<p>
  <a href="#architecture">01 Architecture</a> &nbsp;&nbsp;
  <a href="#installation">02 Installation</a> &nbsp;&nbsp;
  <a href="#capabilities">03 Capabilities</a> &nbsp;&nbsp;
  <a href="#privacy--tools">04 Privacy &amp; Tools</a> &nbsp;&nbsp;
  <a href="#repository">05 Repository</a>
</p>

</div>

**`dsh-style-memory`** is a local-first speaking and writing style memory plugin for DeepSeek Harness (DSH 0.3 / 0.4), modeled after OpenAI Codex's two-phase offline memory distillation (`Memories` Phase 1 / Phase 2) and `Write Like Me` sample analysis. Reusing your active DSH model route with zero extra API keys, it learns your **verbatim phrasing triggers, correction habits, and authentic writing voice**, injecting a compact `< 8 KB` progressive-disclosure summary into future sessions.

<p align="center">
  <img alt="Style Memory settings preview" src="../../docs/preview.svg" width="100%" />
</p>

> **Boundaries & Compatibility**: Targets DeepSeek Harness `>=0.3.0-rc.1 <0.5.0`. All memory artifacts live locally under `<DSH_HOME>/dsh-style-memory/` with automatic secret redaction. Injected summaries are explicitly framed as historical user-style data (never overriding current turn instructions). Ships with zero external runtime dependencies in one offline `.tgz`.

<img alt="01 ARCHITECTURE" src="../assets/route-01.svg" width="100%" />

## Architecture

```text
Root Session turn/end (skips subagents)
        │
        ▼
┌──────────────────────────────────────────────────────────┐
│ Phase 1 · Single-Session Quote Extraction                │
│  · Evidence priority: User text > Corrections > Assistant│
│  · Preserves verbatim phrasing triggers & scopes         │
│  · No-op signal gate skips trivial one-off chats         │
│  · Writes isolated rollouts/<session>.json only          │
└──────────────────────────────────────────────────────────┘
        │
        ▼  (usageCount + recency ranking + explicit ad_hoc notes)
┌──────────────────────────────────────────────────────────┐
│ Phase 2 · Global Usage-Weighted Consolidation            │
│  · Serialized lock; deterministic fallback when offline  │
│  · Forget notes permanently prune matching claims        │
│  · Outputs compact memory_summary.md (< 8 KB) + MEMORY.md│
└──────────────────────────────────────────────────────────┘
        │
        ▼
┌──────────────────────────────────────────────────────────┐
│ Read Path · Progressive Disclosure + Usage Feedback Loop │
│  · Injects compact summary with data-only security guard │
│  · style_memory_lookup fetches details & bumps usageCount│
│  · style_memory_note records add / correct / forget      │
└──────────────────────────────────────────────────────────┘
```

<img alt="02 INSTALLATION" src="../assets/route-02.svg" width="100%" />

## Installation

### Option 1: npm (Recommended)

```bash
dsh plugin add @ddnoodles/dsh-style-memory
```

Or open **Settings → Plugins → Add Plugin** in DSH Desktop and enter `@ddnoodles/dsh-style-memory`.

### Option 2: Offline `.tgz` from GitHub Releases

Download `ddnoodles-dsh-style-memory-0.1.0.tgz` from [Releases](https://github.com/DDNdles/dsh-style-memory/releases) and run:

```bash
dsh plugin --profile desktop add ./ddnoodles-dsh-style-memory-0.1.0.tgz
```

> Fully quit and relaunch DSH Desktop after installation so the host plugin, tools, and RPC endpoints reload. Configure everything under **Settings → Style Memory**.

<img alt="03 CAPABILITIES" src="../assets/route-03.svg" width="100%" />

## Capabilities

| Capability | Description | Codex Inspiration |
| :--- | :--- | :--- |
| **Quote-Oriented Triggers** | Keeps verbatim shorthand cues (`"plan only"` → design without editing) instead of vague personality labels | Phase 1 `Preference signals` |
| **Dual Mode** | Switch between **Understand Phrasing** (interpret terse instructions) and **Mirror Writing Voice** (match tone & cadence in drafts) | Memories + Write Like Me |
| **Writing Sample Analyzer** | Paste real emails, chats, or reviews to distill voice patterns into your style profile | `write_like_me` sampling |
| **Explicit Ad-Hoc Notes** | Add, correct, or permanently forget specific rules via UI or chat; forgotten claims never resurrect | `extensions/ad_hoc/notes/` |
| **Export `SKILL.md`** | Compile your consolidated voice profile into a portable `write-like-me/SKILL.md` | Chronicle `writingStyleSkillPrompt` |
| **Usage-Weighted Retention** | Rollouts gain `usageCount` on lookup; stale unused rollouts decay beyond `maxUnusedDays` | Phase 2 `usage_count` ranking |

<img alt="04 PRIVACY & TOOLS" src="../assets/route-04.svg" width="100%" />

## Privacy & Tools

- **Local storage (`<DSH_HOME>/dsh-style-memory/`)**: `memory_summary.md` (`v1`, `< 8 KB`), `MEMORY.md`, `rollouts/*.json`, `notes/ad_hoc.md`, and `state.json`.
- **Automatic secret redaction**: Strips Bearer tokens, API keys (`sk-*`, `gh*_*`, `npm_*`, `github_pat_*`), PEM keys, and query secrets before writing to disk.
- **Model tools**: `style_memory_lookup` (progressive-disclosure retrieval + usage feedback) and `style_memory_note` (`add` / `correct` / `forget`).
- **Owner RPC guard**: All mutating `dshStyleMemory` RPC endpoints reject non-owner peers.

<img alt="05 REPOSITORY" src="../assets/route-05.svg" width="100%" />

## Repository

```text
dsh-style-memory/
├── src/
│   ├── core/          # Types, secret redactor, Phase 1/2 prompts, deterministic consolidator
│   ├── host/          # DSH host entry, atomic storage, session collector, LLM pipeline, RPC
│   └── client/        # Native DSH Settings UI (@deepseek-ai/dsh-client-ui-primitives)
├── locale/            # 8-language dictionaries with meta.detail bindings
├── docs/              # DSH Plugin Detail pages (DETAIL*.md) & 640×300 preview SVGs
├── scripts/           # Sourcemap-free esbuild bundler, verify runner, version bump
├── tests/             # Core unit, host integration, and client VM smoke tests
├── cordis.patch.yml   # DSH Cordis mount manifest
└── icon.svg           # Official-palette 36×36 transparent SVG icon
```

<details>
<summary><strong>Local Development & Verification</strong></summary>

```bash
npm install
npm run verify   # build -> typecheck -> typecheck:tests -> vitest
npm pack         # produces zero-runtime-dep offline .tgz
```

</details>

---

**License**: [Apache-2.0](../../LICENSE) · Contact: `zzl_stella05@mail.ustc.edu.cn`
