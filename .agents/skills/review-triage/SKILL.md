---
name: review-triage
description: How an implementer triages code-review and security-review findings on its own change before fixing anything — classify each as valid, invalid or needs-decision with evidence, fix only valid ones, and hand the rest to the engineer. Use whenever a brief contains review findings.
---

# review-triage

Reviewers make mistakes, and so do you: you wrote the code under review, so you are biased toward rejecting findings. Evidence decides, not preference.

Classify **all** findings first, then fix the valid ones — an early fix can change what later findings refer to.

## For each finding
1. If `verify-<id>.md` exists in the same folder, read it first. CONFIRMED → valid unless you have new evidence. REJECTED → you may mark it invalid, citing the verifier. You disagree with the verifier → needs-decision.
2. Read the cited code and its surroundings; reproduce the claim if cheap (a test, typecheck, a grep).
3. Classify:
   - **valid** — the problem is real.
   - **invalid** — evidence shows it is not a problem (a guard upstream, an RLS policy, a type, an AC or recorded decision that makes it intended). Cite `path:line` or command output.
   - **needs-decision** — a real trade-off or ambiguity (behaviour the AC does not define, a product choice, a costly fix). Do not decide yourself.
4. Never mark a finding invalid because fixing it is inconvenient. A cross-brand data finding is never `invalid` without a test that proves isolation.

## Write `.work/<task>/review/<scope>/triage.md`
`<scope>` is `phase-<N>` or `final` — the folder of the review reports.

```
| ID | Source | Severity | Verdict | Evidence / reason (one line) | Action |
|----|--------|----------|---------|------------------------------|--------|
| F1 | backend-code | high | valid | missing brand context in query (orders.service.ts:42) | fixed |
| F2 | security | medium | invalid | contract strips unknown fields (cart.inputs.ts:18) | — |
| F3 | frontend-code | medium | needs-decision | AC silent on empty agent cart | ask engineer |
```

## Then
- Fix all `valid` findings and re-run your checks.
- In your report list `invalid` and `needs-decision` findings separately — the finding in one line + your reason in one line. The engineer's word is final.
- No automatic re-review: the main session asks the engineer whether to run another round.
