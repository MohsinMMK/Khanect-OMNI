# GSD Project Template
Last Updated: 2026-02-26


Use this template for new features. Copy to `projects/[feature-name]/`

## Quick Start

1. **Discuss** (01-discuss/)
   - Define requirements
   - Compliance review
   - Carl analyzes which skills needed

2. **Plan** (02-plan/)
   - Technical design
   - Carl initializes worktrees
   - Security review

3. **Execute** (03-execute/)
   - Carl runs skill workflows
   - Daily checkpoints
   - Human reviews progress

4. **Verify** (04-verify/)
   - Testing
   - Security scan
   - Compliance sign-off

## File Structure

```
projects/[feature-name]/
├── 01-discuss/
│   ├── requirements.md
│   ├── compliance-review.md
│   └── skill-analysis.md (Carl generates)
├── 02-plan/
│   ├── architecture.md
│   ├── data-flow.md
│   ├── worktree-config.md (Carl generates)
│   └── security-review.md
├── 03-execute/
│   ├── backend-progress.md (Carl updates)
│   ├── frontend-progress.md (Carl updates)
│   └── daily-checkpoints/
├── 04-verify/
│   ├── test-results.md
│   ├── security-scan.md
│   ├── compliance-signoff.md
│   └── audit.log
└── README.md
```

## Status Flow

```
DISCUSS → PLAN → EXECUTE → VERIFY → MERGED
   ↑        ↑        ↑         ↑
Human   Human   Carl +    Human
Approval Approval Human     Approval
```

