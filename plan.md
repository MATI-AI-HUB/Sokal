# DSAI production-readiness continuation

## Goal
Improve the unpublished DSAI migration preview while protecting the existing live website and its data.

## Work
1. Diagnose the login problem and Cloud configuration. Verify which sign-in providers are actually enabled, then correct only the settings and screens needed for the promised email, Google, and Lovable sign-in flows.
2. Add a persistent, accessible light/dark appearance control using the existing DSAI palette and semantic color tokens; avoid server-rendering mismatches.
3. Clarify external-host setup with a safe environment-variable example and deployment notes. Keep private credentials out of the repository and leave generated Cloud configuration untouched.
4. Review the current database warnings against the intended owner-only and server-only rules; preserve those boundaries rather than adding broader access to silence a linter.
5. Run focused tests and preview checks for sign-in states, saved private work, theme switching, and mobile layout; update the migration ledger and roadmap with verified results and remaining blockers.

## Technical details
- Keep TanStack Start and the existing Lovable Cloud client and authentication helpers.
- Put shared theme state in a DSAI provider and visual tokens in `src/styles.css`.
- Never change the live domain, publish this preview, or redirect production traffic during this pass.
- Do not claim full migration completion: user/data exports, missing file bytes, remaining production integrations and API callers, external credentials, and cutover verification remain gated on owner-provided materials or authorization.
- This repository does not contain Android, iOS, Windows, or macOS app targets; native release packages are outside this web migration.
