![Style Memory settings preview](preview.svg)

## Highlights

- **Codex-Inspired Two-Phase Distillation**: Phase 1 asynchronously extracts quote-oriented phrasing signals and corrections from completed root sessions (skipping subagents); Phase 2 ranks evidence by usage count & recency into a compact `memory_summary.md` (`< 8 KB`).
- **Quote-Oriented Phrasing Triggers**: Preserves short verbatim user phrases and decision triggers (e.g., `"plan only"` → output design without editing) instead of vague personality labels, preventing single-task requests from overfitting into global rules.
- **Dual Mode + Write Like Me**: Switch between **Understand Phrasing** and **Mirror Writing Voice**, import real writing samples to extract tone and cadence, and export your consolidated voice profile as a reusable `write-like-me/SKILL.md`.
- **Progressive Disclosure & Data-Not-Instructions Guard**: Injects only the compact summary at session start with explicit data-only boundaries; exposes `style_memory_lookup` (updates usage-weighted retention) and `style_memory_note` (`add` / `correct` / `forget`) on demand.
- **Local-First & Zero Runtime Dependencies**: Stored locally under `<DSH_HOME>/dsh-style-memory/` with automatic secret redaction, reusing your existing DSH model route with no extra API keys.
