# Code0 Activity Log

1. **Scaffold (starting point):** Initial Express layout, health route, environment checks, database connector, and shared error utilities.
2. **Test Writer activity:** Prompt: “Write focused Supertest tests for registration role safety, auth, request ownership, approval, duplicate approval 409, self-approval 403, and admin audit access.” Outcome: added `server/tests/api.test.js` with eight cases using mongodb-memory-server.
3. **Bug Hunter activity:** Prompt: “Review the approval flow for authorization gaps, race conditions, and missing error cases.” Outcome: manager/admin-only review, self-review rejection, and atomic pending-only update returning 409 when another review already won.
4. **Validation-schema activity:** Prompt: “Design Zod schemas for registration, login, access requests, and review decisions; prevent clients from selecting privileged roles.” Outcome: validated payloads and server-assigned employee role regardless of extra client fields.
5. **PR Reviewer pass:** Prompt: “Review the approval service changes for correctness and auditability.” Outcome: review records reviewer, timestamp and comment and adds an audit event. Separate writes remain a known transaction limitation.
