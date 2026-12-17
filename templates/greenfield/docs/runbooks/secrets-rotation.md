# Runbook: rotating a secret

When a secret is exposed (committed, logged, pasted into a chat or a ticket) or a person with access leaves, rotate it. Removing it from the repo is not enough: once pushed, assume it is copied.

**Each step says whether it has been run.** Mark the untried ones.

## Inventory

Keep this table current. A secret that is not listed here is one nobody will rotate.

| Secret | Used by | Stored in | Issued by | How to rotate | Last rotated |
|---|---|---|---|---|---|
| <DATABASE_URL password> | <backend> | <secret store / .env> | <database> | <step reference below> | <YYYY-MM-DD> |

## Steps

1. **Issue the new value** at its source (provider console, database `ALTER ROLE`, key generator). Where the source allows two values at once, keep the old one valid for now.
2. **Update every place that stores it**: the secret store, each environment, CI secrets, each developer's `.env`. Use the inventory's *Stored in* column.
3. **Redeploy or restart** everything in *Used by*, and prove the new value reached the running process (a health check that uses it, not only a restart that succeeded).
4. **Revoke the old value** at its source.
5. **Check for use of the old value** in the provider's access logs since the exposure.
6. **Record it:** the date in *Last rotated*, and, if it was an exposure, an entry in open-items or an incident note with how it leaked and what stops it happening again.

If the secret was committed: gitleaks in the pre-commit hook and CI should have caught it. Find out why they did not before closing the incident.

_Run before:_ <not yet / yes, YYYY-MM-DD, which secret>
