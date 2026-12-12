# DSAI migration roadmap

- [x] Inspect the attached source, identify production capabilities, and record migration status.
- [x] Build a Bengali-first public page, selected information pages, verified-email auth screens, and a private Workdesk.
- [x] Create core Cloud profiles, separate role storage, owner-scoped workspaces/messages, and the 20-question daily cap.
- [x] Verify the signed-in test account can create and reopen a private conversation; verify sign-out returns to the access gate.
- [ ] Investigate deployment configuration and sign-in failures while keeping banglarvoice24news.com unchanged.
- [ ] Add persistent light/dark appearance and polish the public pages without changing the DSAI identity.
- [ ] Verify email, Google, and Lovable sign-in plus private Workdesk flows in the unpublished preview.
- [ ] Document required variables for external hosting without exposing secrets or editing generated Cloud configuration.
- [ ] Import original users and application records; waiting for sanitized CSV/JSON exports from the owner.
- [ ] Migrate remaining source pages, APIs, provider adapters, file scanning, callbacks, billing webhook, and schedules; retain old production callers until replacements are verified.
- [ ] Complete live AI/provider and cross-account privacy checks; waiting for safe provider setup and user data/identity mapping.
