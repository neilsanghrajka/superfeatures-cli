# superfeatures

`superfeatures` is a standalone CLI for feature lifecycle workflows.

## Usage (npx only)

```bash
npx --yes superfeatures@latest init
npx --yes superfeatures@latest new payment-retries
npx --yes superfeatures@latest spec 0001
npx --yes superfeatures@latest build 0001 --ensure-ready-pr --title "Payment retries"
npx --yes superfeatures@latest cleanup 0001
npx --yes superfeatures@latest list
npx --yes superfeatures@latest switch 0001
npx --yes superfeatures@latest status
```

## Commands

- `init`: create `.superfeatures.yml`, docs root, tracked registry, and operational registry
- `new <slug> [--spec-only] [--layout window|columns] [--id NNNN]`: scaffold feature docs, branch/worktree, optional setup commands
- `spec <feature-ref>`: ensure `01_design.md` and `02_testing.md`
- `build <feature-ref> [--ensure-ready-pr] [--title "..."]`: create/find PR and optionally mark ready
- `cleanup <feature-ref> [--abandon]`: merge/abandon cleanup workflow
- `list`: show tracked features
- `switch <feature-ref>`: mark active feature and show worktree path
- `status`: show operational summary

## Requirements

- Node.js 20+
- Git
- Optional: `gh` for PR automation
- Optional: `tmux` for session orchestration
