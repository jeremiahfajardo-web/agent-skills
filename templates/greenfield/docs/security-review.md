# Security review

Two parts: this project's **security posture** (what is true of the whole app, so a spec need not re-argue it), and the **checkbox skeleton** each spec copies into its `## Security Review`.

The method (threat modelling, input validation, auth, secrets, headers, dependency hygiene) is `security-and-hardening` and its checklist. This file records what this project decided, not how to secure an app in general.

## How to use it per feature

1. Read the posture below. If the feature changes any of it, the change is part of the spec, and this file is updated in the same PR.
2. Copy the skeleton into the spec's `## Security Review`.
3. For **every** item: tick it with one line on how, or write `N/A — <why>`, or `deferred — <seam that keeps it additive>`. None is left blank. This is part of Definition of Done.
4. Give these explicit attention rather than a blanket N/A: a new outbound request (SSRF, part of A01:2025), a new permission or role check, anything rendering content a user or a model supplied, and any new place a secret or personal data is stored or logged.

**Cite every ID with its edition** (`A01:2025`, `LLM03:2026`). Both lists have been renumbered between editions, so a bare ID is ambiguous.

## Posture (fill in on day one; keep current)

| Area | This project's answer |
|---|---|
| Who can sign in, and how | <e.g. email + password with MFA; admin-provisioned only> |
| Where authorization is checked | <one place: middleware / a dependency / a policy module> |
| Roles and what each may do | <link to docs/access-matrix.md once it exists> |
| Secrets | <where they live; never in the repo; rotation: docs/runbooks/secrets-rotation.md> |
| Data classification | <what is personal or sensitive; where it is stored; retention> |
| Errors | <a fixed message plus a reference id to the user; detail only in the server log, sanitized> |
| Logging | <what is logged; what never is (secrets, tokens, personal data)> |
| Outbound requests | <which destinations are allowed; how that is enforced> |
| Dependencies | <lockfile committed; osv-scanner in CI; Dependabot> |
| Model calls (if any) | <which model; what data may be sent; what the model may do on a user's behalf> |

## Known gaps: no control today

<Each gap: what is exposed, why it is accepted for now, and the trigger that ends the acceptance. A gap that needs work gets an entry in open-items.md.>

## Checkbox skeleton (copy into each spec)

Remove the LLM block if the app makes no model calls, and say so in one line.

```markdown
## Security Review
Reviewed against docs/security-review.md. Each item is ticked (with how), or
`N/A — <why>`, or `deferred — <seam>`.

### OWASP Top 10 (2025)
- [ ] **A01:2025 Broken Access Control (incl. SSRF)** —
- [ ] **A02:2025 Security Misconfiguration** —
- [ ] **A03:2025 Software Supply Chain Failures** —
- [ ] **A04:2025 Cryptographic Failures** —
- [ ] **A05:2025 Injection** —
- [ ] **A06:2025 Insecure Design** —
- [ ] **A07:2025 Authentication Failures** —
- [ ] **A08:2025 Software or Data Integrity Failures** —
- [ ] **A09:2025 Security Logging and Alerting Failures** —
- [ ] **A10:2025 Mishandling of Exceptional Conditions** —

### OWASP Top 10 for LLM Applications (2026), only if the app calls a model
- [ ] **LLM01:2026 Prompt Injection** —
- [ ] **LLM02:2026 Sensitive Information Disclosure** —
- [ ] **LLM03:2026 Excessive Agency** —
- [ ] **LLM04:2026 Supply Chain** —
- [ ] **LLM05:2026 Data and Model Poisoning** —
- [ ] **LLM06:2026 Unbounded Consumption** —
- [ ] **LLM07:2026 Misinformation** —
- [ ] **LLM08:2026 Hidden Context Exposure** —
- [ ] **LLM09:2026 Vector and Embedding Weaknesses** —
- [ ] **LLM10:2026 Improper Output Handling** —
```

Check the list against the current editions (owasp.org/Top10, genai.owasp.org) when the project starts, and record the date checked here: <YYYY-MM-DD>.
