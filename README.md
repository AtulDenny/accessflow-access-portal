# AccessFlow

## Description and features
AccessFlow is a role based portal for employees to request application access, managers to approve or reject requests, and admins to inspect an audit trail. It supports employee owned request lists, status filters, paging, role safe registration, and app access policy validation.

## Stack and architecture
The API uses Node.js, Express, MongoDB/Mongoose, Zod, bcryptjs and JWT. Controllers handle auth, requests and audit; middleware authenticates and enforces roles; review uses a conditional MongoDB update to prevent duplicate decisions. The client uses Vite, React, React Router, Axios and Tailwind CSS. API port is 3000; Vite port is 5173.

## Install and run
Requirements: Node.js 18+ and MongoDB. In `server`, run `npm install`, copy `.env.example` to `.env`, set `MONGO_URI` and a strong `JWT_SECRET`, then run `npm run seed` and `npm run dev`. In `client`, run `npm install` and `npm run dev`. Set `VITE_API_URL` only if the API is not at `http://localhost:3000/api`.

Demo accounts all use `AccessFlow123!`: `admin@accessflow.demo`, `manager@accessflow.demo`, `evan@accessflow.demo`, and `riley@accessflow.demo`. Registration always creates an employee. Demo credentials are for local development only.

## Screenshots
Include three screenshots in your submission (or link a short demo video):

- **Employee Dashboard:** sign in as `evan@accessflow.demo` and show the request list and status filter. Save as `docs/screenshots/dashboard.png`.
- **Manager Approval Queue:** sign in as `manager@accessflow.demo` and show pending requests. Save as `docs/screenshots/approval-queue.png`.
- **Admin Audit Log:** sign in as `admin@accessflow.demo` and show the recorded create/review events. Save as `docs/screenshots/audit-log.png`.

These screenshots are not included yet. Add them to the paths above and embed them here before submitting, or include a link to a short demo video.

## Testing and known limitations
Run `cd server && npm test`. Supertest coverage uses mongodb-memory-server and exercises health/404, registration/login, request scoping, approval, duplicate approval, self-review, and admin-only audit. App policy is static in `server/src/policies/apps.js`; no email notifications, downstream app integration, account recovery, or admin user management exists. Token revocation is not supported. Request mutation and audit creation are separate writes; production deployment should use transactions.

## Code0 usage
See [CODE0_LOG.md](CODE0_LOG.md) for four Code0 activities, the prompts used, how they helped, and what was independently checked. The project scaffold predates those activities and is not claimed as Code0 work.
