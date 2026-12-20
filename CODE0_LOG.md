# Code0 Activity Log

I used the Code0 VS Code extension for the following four development activities. The existing scaffold was already present and is not counted as Code0 work. For each activity, Code0 reviewed or proposed changes; I checked the relevant code and made or verified the final changes myself.

## 1. Bug Hunter: login password validation

**Prompt:** “Review this repository as a bug hunter. Inspect authentication, request review, and audit code. Identify one concrete issue, cite the file and line, and suggest a minimal fix. Do not edit files or run commands.”

**How Code0 helped:** It found that the login Zod schema accepted a one-character password, while registration required at least eight characters.

**Independent check and outcome:** I inspected `server/src/controllers/auth.js`, confirmed the mismatch, and changed login validation to require 8–100 characters. I added a Supertest case confirming a short password gets 400 and an incorrect full-length password gets 401.

## 2. Test Writer: authentication regression coverage

**Prompt:** “Test Writer pass: inspect the existing Supertest suite and identify the most important missing auth validation case after the login password issue. Propose one concise test with expected request and status. Do not edit files or run commands.”

**How Code0 helped:** It proposed checking that incorrect credentials are rejected with 401.

**Independent check and outcome:** I reviewed the existing API test setup and added a test covering both the short-password validation regression (400) and incorrect credentials (401) in `server/tests/api.test.js`. The full suite passes with 9 tests.

## 3. Validation-schema review

**Prompt:** “Validation-schema prompt: review registration, login, new request, and review payload validation. Recommend exact Zod constraints that align with intended behavior and avoid accepting malformed or privileged client input. Do not edit files.”

**How Code0 helped:** It recommended keeping login password minimum length aligned with registration and constraining the requested application identifier to the supported app list.

**Independent check and outcome:** I compared the schemas with `server/src/policies/apps.js` and the registration controller. Registration assigns the employee role on the server; request creation now accepts only known app IDs and bounds the access level. The review payload already validates its decision and comment.

## 4. PR Reviewer: approval service

**Prompt:** “PR Reviewer pass: review the access request approval service after the validation changes. Check the pending-only atomic update, self-review authorization, repeat-review behavior, and audit event. Identify any correctness gap or explicitly say none found. Do not edit files.”

**How Code0 helped:** It checked the core review guarantees and found no correctness gap in the reviewed path.

**Independent check and outcome:** I inspected the review controller and route middleware. The service conditionally updates only a pending request, rejects a requester reviewing their own request with 403, returns 409 if a concurrent or repeat review already changed the status, and writes an audit event after success. The tests cover these outcomes. Audit and request writes are separate operations, as noted under known limitations in the README.
