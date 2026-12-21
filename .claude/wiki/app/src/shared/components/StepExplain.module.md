# src/shared/components/StepExplain.module.css

Styles for [StepExplain.md](StepExplain.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.what` | flex row that wraps, baseline, gap 6px 10px: a long command takes its own row above the explanation |
| `.text` | the explanation: `flex: 1 1 22em`, `white-space: pre-line` (keeps the sentence's line breaks) |
| `.changed` | block line under the explanation (its leading space collapses at the line start, so copied text still reads "…. Pattern space…"), margin-top 2px, `--graphite`, 0.93em |
| `.code` | command chip: `flex: none`, max-width 100% with `overflow-wrap: anywhere` (a very long command wraps inside), padding 1px 8px, radius `--r-chip`, `--surface` on `--signal`, 13.5px |
