# AccessFlow

AccessFlow is a small MERN access request and approval portal. Employees request access to common workplace applications, managers review pending requests, and administrators can inspect an audit trail. It demonstrates role based access, validation at the API boundary, and an approval workflow backed by MongoDB.

## 1. Project description and features

### Roles and workflows

- **Employee:** register or sign in, submit an application access request, and view their own requests with a status filter.
- **Manager:** view requests across the team and approve or reject pending requests. A manager cannot review their own request.
- **Admin:** use the manager approval queue and view the audit log.
- **Registration safety:** the server always assigns the `employee` role. A client cannot register itself as a manager or admin.

### Request and audit behavior

- Supported applications and access levels are defined in one policy file: Slack (`member`, `admin`), GitHub (`read`, `write`, `admin`), Salesforce (`viewer`, `editor`, `admin`), Figma (`viewer`, `editor`), and AWS Console (`read-only`, `developer`, `admin`).
- Request lists support status and app filters, page and limit parameters, and return total/page metadata. Employees only receive their own records; managers and admins can see all records.
- Review updates only records whose status is still `pending`. This conditional database update ensures only one review wins; later attempts receive HTTP 409. Self-review is rejected with HTTP 403.
- Creating and reviewing requests writes audit events. The audit endpoint is restricted to admins.
- The interface includes loading, empty, and error states for the main data views.

## 2. Technologies and application architecture

### Stack

- **MongoDB and Mongoose** store users, access requests, and audit events.
- **Node.js and Express** provide the JSON API.
- **Zod** validates environment variables and API input. **bcryptjs** hashes passwords. **jsonwebtoken** issues and verifies bearer tokens.
- **React and Vite** provide the single page client. **React Router** handles pages and role guards, **Axios** calls the API, and **Tailwind CSS** provides styling.
- **Jest and Supertest** exercise the API. **mongodb-memory-server** supplies an isolated MongoDB instance for tests.

### Request flow

```text
React pages
  └─ AuthContext / Axios (bearer JWT)
       └─ Express routes
            ├─ authenticate: verify JWT and load user
            ├─ authorize: restrict manager/admin review and admin audit routes
            └─ controllers: validate input, enforce ownership, apply workflow rules
                 └─ Mongoose models → MongoDB
```

The backend is organized under `server/src`: `routes` map URLs to handlers, `controllers` implement workflows, `middleware` handles authentication and errors, `models` define MongoDB documents, and `policies/apps.js` defines supported app access levels. The frontend is in `client/src`; `App.jsx` defines login/register, dashboard, new request, approval queue, and audit pages, while `state.jsx` holds auth state and the Axios client.

### Main API routes

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /api/health` | Public | Health check |
| `POST /api/auth/register` | Public | Create employee account |
| `POST /api/auth/login` | Public | Verify credentials and return JWT |
| `GET /api/auth/me` | Signed in | Return current user |
| `GET /api/requests` | Signed in | List requests with optional `status`, `app`, `page`, and `limit` query parameters |
| `POST /api/requests` | Signed in | Create a pending request and audit event |
| `GET /api/requests/:id` | Signed in | Read a request (employees can read only their own) |
| `POST /api/requests/:id/review` | Manager or admin | Approve/reject a pending request and audit the result |
| `GET /api/audit` | Admin | List audit events |

## 3. Installation and execution instructions

### Requirements

- Node.js 18 or newer and npm.
- MongoDB Community Server running locally, or a MongoDB connection string you can use.
- Git, if cloning the repository.

Clone the repository and enter its folder:

```powershell
git clone https://github.com/AtulDenny/accessflow-access-portal.git
cd accessflow-access-portal
```

### Start MongoDB

If MongoDB is installed as a Windows service, start that service. Or create a local data directory and run `mongod` in a terminal:

```powershell
New-Item -ItemType Directory -Force C:\data\db
mongod --dbpath C:\data\db
```

Keep this terminal open. If MongoDB is already running on port `27017`, do not start a second instance.

### Configure and start the API

In a second terminal, from the repository folder:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Open `server/.env` and set values like these (replace the example JWT secret with a private random value):

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/accessflow
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

Generate a random secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Put its output in `.env`, not in `.env.example`, and do not commit `.env`.

Seed the local database with demo users, then start the API:

```powershell
npm run seed
npm run dev
```

The API listens on `http://localhost:3000`. Visit `http://localhost:3000/api/health`; a working API responds with `{"status":"ok"}`. A different port or MongoDB URL can be used by updating `.env`.

### Start the frontend

In a third terminal, from the repository folder:

```powershell
cd client
npm install
npm run dev
```

Open the local address Vite prints (normally `http://localhost:5173`). The client uses `http://localhost:3000/api` by default. To change it, set `VITE_API_URL` in the client environment, for example `http://localhost:3000/api`. If port 5173 is busy, Vite may choose another port; update `CLIENT_ORIGIN` in `server/.env` to match and restart the API.

### Demo accounts

The seed script creates these local demo accounts, all with password `AccessFlow123!`:

| Role | Email |
| --- | --- |
| Admin | `admin@accessflow.demo` |
| Manager | `manager@accessflow.demo` |
| Employee | `evan@accessflow.demo` |
| Employee | `riley@accessflow.demo` |

These credentials are for local demonstration only. The seed script can be run again to reset the demo users. To demonstrate the workflow, sign in as an employee and create a request, then sign in as a manager to review it, and finally sign in as admin to inspect audit activity.

## 4. Screenshots and demonstration

These screenshots were captured from the running application and are stored in `docs/screenshots/`.

### Employee dashboard

![Employee dashboard showing access requests](docs/screenshots/employee-dashboard.png)

### Manager dashboard

![Manager dashboard showing an access request](docs/screenshots/manager-dashboard.png)

### New request form

![New access request form](docs/screenshots/new-request-form.png)

### Approval queue

![Approval queue with approve and reject actions](docs/screenshots/approval-queue.png)

### Empty dashboard state

![Dashboard empty state](docs/screenshots/empty-dashboard.png)

## 5. Testing and known limitations

### Tests

Run the API suite from the `server` folder:

```powershell
npm test
```

Jest runs the tests in band. Supertest sends requests to the Express app, and `mongodb-memory-server` starts an isolated database for the suite, so the tests do not use the demo database. The nine API tests cover health and JSON 404 behavior, server-assigned registration roles, login and `/me` authentication, short and incorrect login passwords, employee request ownership, manager approval and audit creation, duplicate review returning 409, self-review returning 403, and admin-only audit access.

### Known limitations

- App policies are static in `server/src/policies/apps.js`; there is no app catalog UI or integration with Slack, GitHub, Salesforce, Figma, or AWS.
- There are no email notifications, password recovery, MFA, admin user management, or JWT revocation/refresh flow.
- Request updates and audit writes are separate MongoDB operations. A production system should use a transaction or another reliable event delivery mechanism to ensure both records are stored together.
- The project is a local assessment demo. It has not been hardened or deployed as a production service.

## 6. Code0 usage experience

The Code0 VS Code extension was used for four specific review activities. For each activity, the prompt asked Code0 to inspect or propose, not to silently make changes; the final code and behavior were checked against the source and tests. The starting scaffold predated these activities and is not counted as Code0 work.

1. **Bug Hunter — authentication:** Code0 found that the login schema accepted a one-character password even though registration required at least eight characters. The login constraint was aligned to 8–100 characters, and a test was added for the 400 validation response (plus the 401 incorrect-credentials response).
2. **Test Writer — regression coverage:** Code0 suggested checking invalid credentials with a 401. The API test was expanded to cover short login passwords and incorrect credentials using the project’s Supertest setup.
3. **Validation schema review — request and auth input:** Code0 recommended an eight-character login minimum and an allowlist for app IDs. These were checked against the registration behavior and `server/src/policies/apps.js`; registration still assigns `employee` on the server, and request creation checks that the chosen app and access level are supported.
4. **PR Reviewer — approval service:** Code0 reviewed the atomic pending-only update, self-review denial, repeat-review conflict, and audit event. These were independently checked in the controller, route middleware, and API tests: the update is conditional on `status: 'pending'`, self-review returns 403, a second review returns 409, and a successful review records an audit event.

The full prompts, Code0 findings, and independent checks are recorded in [CODE0_LOG.md](CODE0_LOG.md).
