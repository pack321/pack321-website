# Family RSVP staging deployment

This public form is intentionally disabled on the live Pack website. Test with synthetic family names/email addresses only.

1. In ScoutHQ, create the staging build and apply the separately reviewed PostgreSQL 0036 migration to the **staging database only**. Do not run it against production.
2. Create a Pages branch-preview deployment. In its preview configuration set `SCOUTHQ_RSVP_ENABLED=true`, `SCOUTHQ_RSVP_PUBLIC_ORIGIN` to the exact HTTPS branch preview hostname, bind `RSVP_HQ` to `scouthq-pack321-staging` (not the live worker), and configure `SCOUTHQ_RSVP_BRIDGE_TOKEN` as a secret of at least 32 random characters.
3. Use the exact same origin and secret in the staging HQ Worker, and set `SCOUTHQ_RSVP_ENABLED=true` there. Do not enable these settings in production. The token is never sent to the family browser.
4. Sign in with an authorized staging leadership account and create/publish a confirmed non-recurring Pack event. Open the event details, then Manage Family RSVP. Save enabled settings; copy the registration link and scan its QR code. Submit synthetic Yes and No RSVPs, confirm totals, duplicate-email protection and capacity. Check that a parent, scoped leader, anonymous visitor and unrelated organization cannot view the protected results.
5. Verify that expired/closed/cancelled/superseded events cannot accept responses, and that a revised calendar event does not silently inherit an earlier link. Test concurrent capacity-bound submissions against PostgreSQL.
6. The form collects only a family name, adult contact email, yes/no response, and age-band headcounts. No children’s names or personal details. This staging code does not send email or have a public list of events. For edits, use authorized leadership or the RSVP mailbox.
7. Before production approval, establish response retention/deletion, abuse monitoring, production route and credentials, and secure deployment instructions. No production manifest or live domain changes are part of this branch.
