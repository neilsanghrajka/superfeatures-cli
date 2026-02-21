# superfeatures

`superfeatures` is a standalone CLI for feature lifecycle workflows.

## Usage (npx only)

```bash
npx --yes neilsanghrajka/superfeatures-cli init
npx --yes neilsanghrajka/superfeatures-cli new payment-retries
npx --yes neilsanghrajka/superfeatures-cli spec 0001
npx --yes neilsanghrajka/superfeatures-cli build 0001 --ensure-ready-pr --title "Payment retries"
npx --yes neilsanghrajka/superfeatures-cli cleanup 0001
npx --yes neilsanghrajka/superfeatures-cli list
npx --yes neilsanghrajka/superfeatures-cli switch 0001
npx --yes neilsanghrajka/superfeatures-cli status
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
