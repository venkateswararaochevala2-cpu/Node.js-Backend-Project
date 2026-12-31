# Loan Desk — Loan Application Management System

Loan Desk lets applicants submit loan requests, admins assign them to agents, and agents record review decisions. Each person signs in through the same React interface. The Express API checks their role and their relationship to each application before returning or updating data.

**Node.js · Express · MongoDB Atlas · Mongoose · React · Vite**

[Getting started](#getting-started) · [Walkthrough](#try-the-three-dashboards) · [API](#api-reference) · [Database](#database-design) · [Files](#project-structure) · [Testing](#testing) · [Troubleshooting](#troubleshooting)

## Roles and permissions

| Dashboard | Applications visible | Actions |
| --- | --- | --- |
| Applicant (`user`) | Only their own | Submit a request, view the assigned agent and track progress |
| Admin (`admin`) | All applications | Create agent accounts, inspect applications, assign or reassign open requests and delete applications |
| Agent (`agent`) | Only applications currently assigned to them | Review applicant details and update the status of open requests |

Public registration always creates an applicant. Admins create agents through the dashboard. A setup script creates the first admin.

This is a learning project. Use fictional data. Loan Desk records manual decisions. It does not calculate eligibility, collect document uploads or transfer funds.

## Getting started

### 1. Install the project

Use **Node.js 24**, npm, Git and a MongoDB Atlas cluster. The installed Vite version requires Node.js 20.19 or later in the 20.x line, or 22.12 or later.

```sh
git clone https://github.com/venkateswararaochevala2-cpu/Node.js-Backend-Project.git
cd Node.js-Backend-Project
npm ci
```

Run all commands from the repository root. One [package.json](package.json) manages the frontend and backend.

### 2. Configure MongoDB Atlas

Create an Atlas database user with permission to read and write the `loan_management` database and create collections and indexes. Allow your current public IP in Atlas Network Access. Copy the cluster's Node.js connection string.

Create a private file named `.env` beside `package.json`. Replace the placeholders below. The repository excludes environment files.

```dotenv
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/loan_management
JWT_SECRET=<random-secret-generated-for-this-installation>
PORT=3001
```

- **MONGODB_URI** must use the Atlas SRV format. Use the full host ending in `.mongodb.net` and URL-encode special characters in the database credentials.
- **JWT_SECRET** signs and verifies login tokens. Generate a value locally with the command below and copy the output into your private file.
- **PORT** defaults to `3001`. If you change it, also update `@base` in [backend/app.http](backend/app.http).
- **ATLAS_DNS_SERVER** is optional. Leave it unset unless you encounter the DNS issue described under [Troubleshooting](#troubleshooting).

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

### 3. Create the first admin

```sh
npm run admin
```

The script connects to Atlas and creates `admin@loan.local` with a generated password. **Save the password when it appears.** The script displays it once. If an admin already exists, the script leaves that account unchanged.

The Atlas database user connects the server to MongoDB. The Loan Desk admin signs in to the dashboard. These are separate accounts.

### 4. Start the application

```sh
npm start
```

Open [http://127.0.0.1:3001](http://127.0.0.1:3001). The command builds React into `frontend/dist`, connects to Atlas, then starts Express on the local loopback address. Express serves the frontend and API on the same port. Stop the server with Ctrl+C.

## Try the three dashboards

1. **Applicant** — Select **New applicant? Create account**. Choose **New application** and submit an education loan for ₹60,000. Its initial status is **Submitted**. Sign out.
2. **Admin** — Sign in and choose **Add agent**. Create an agent account, open the application with **View**, select the agent and click **Assign agent**.
3. **Agent** — Sign in with the new account. Open **Assigned to me**, inspect the loan and applicant details, select **Under review** and click **Update status**.
4. **Applicant** — Sign back in or click **Refresh** in an existing applicant session. Check the assigned agent and the updated status.

### Application lifecycle

| Status | How it is set | What happens next |
| --- | --- | --- |
| Submitted | An applicant submits the form | An admin can assign an agent |
| Assigned | An admin assigns or reassigns the request | The assigned agent can update it |
| Under review | The agent begins reviewing the request | The agent can request documents or record a decision |
| Documents needed | The agent flags missing documents | The agent can resume review or record a decision |
| Approved or Rejected | The agent records a final decision | The application closes to further updates and reassignment |

Review steps are optional. Reassigning an open application resets its status to **Assigned** and immediately removes the previous agent's access.

## API reference

The default base URL is `http://127.0.0.1:3001/api`. Send JSON bodies with `Content-Type: application/json`. Login returns `jwtToken`, `name` and `role`. For protected endpoints, send the token in this header.

```http
Authorization: Bearer <jwtToken>
```

Tokens expire in two hours. React stores the current session in the browser tab's `sessionStorage`. The backend verifies the token and loads the user's current role from MongoDB for each protected request.

| Method | Path relative to /api | Access | Request or response |
| --- | --- | --- | --- |
| POST | `/register` | Public | Send `name`, `email`, `password` to create an applicant |
| POST | `/login` | Public | Send `email` and `password` to receive a token |
| GET | `/agents` | Admin | Returns agent IDs, names and emails |
| POST | `/agents` | Admin | Send `name`, `email`, `password` to create an agent |
| POST | `/applications` | Applicant | Submit the five fields shown below |
| GET | `/applications` | All roles | Returns permitted applications, newest first |
| GET | `/applications/:id` | All roles | Returns one permitted application with applicant details |
| PUT | `/applications/:id/assign` | Admin | Send `{"agentId":"<agent-id>"}` |
| PUT | `/applications/:id/status` | Assigned agent | Send `{"status":"Under review"}` |
| DELETE | `/applications/:id` | Admin | Permanently deletes an application of any status and returns `{"message":"Application deleted successfully"}` |

### Example submission

Send this body to `POST /api/applications` with an applicant token.

```json
{
  "phone": "9000000000",
  "loanType": "Education",
  "amount": 60000,
  "monthlyIncome": 25000,
  "purpose": "Course fees"
}
```

A successful request returns **201 Created** with the saved application. Use its `_id` in place of `:id`. For assignment, use the agent's `_id` from `GET /api/agents`. The server derives the applicant ID from the verified login.

| HTTP status | Meaning in Loan Desk |
| --- | --- |
| 200 | Login, read, update or deletion succeeded |
| 201 | Account or application created |
| 400 | Invalid input, malformed JSON or invalid ID |
| 401 | Invalid credentials or missing, expired or invalid token |
| 403 | The signed-in role cannot perform this action |
| 404 | The application is missing, outside the caller's access or already closed for the requested update |
| 409 | Email already registered |
| 500 | Unexpected server error |

## Database design

[backend/database.js](backend/database.js) connects to the **loan_management** database on MongoDB Atlas. Mongoose initializes two collections.

| Collection | Key fields and rules |
| --- | --- |
| [users](backend/models/User.js) | `_id`, `name`, unique lowercase `email`, bcrypt password hash and `role` |
| [applications](backend/models/Application.js) | `_id`, `applicant`, `agent`, `phone`, `loanType`, `amount`, `monthlyIncome`, `purpose`, `status`, `createdAt`, `updatedAt` |

Both `applicant` and `agent` reference IDs in `users`. One applicant can submit multiple applications. Each application has one applicant and at most one current agent. The agent reference starts as `null`.

**Validation rules**

- Names are limited to 80 characters. Passwords require at least 8 characters and at most 72 bytes.
- Loan types are Personal, Home, Education, Business and Vehicle.
- The phone number must be a string of exactly 10 digits.
- Loan amount and monthly income are whole rupees. The amount must be positive. Income can be zero.
- The purpose is required and limited to 400 characters.

## Project structure

```text
Node.js-Backend-Project/
├── backend/
│   ├── app.js                      Express startup and error handling
│   ├── database.js                 Atlas connection and model initialization
│   ├── app.http                    Example API requests
│   ├── controllers/
│   │   ├── authController.js       Registration, login and agent accounts
│   │   └── applicationController.js Submission, queries, assignment and status
│   ├── middleware/
│   │   └── auth.js                 JWT verification and role checks
│   ├── models/
│   │   ├── User.js
│   │   └── Application.js
│   ├── routes/
│   │   └── api.js                  HTTP routes and permissions
│   └── test/
│       └── api.test.js             Integration tests
├── frontend/
│   ├── index.html
│   └── src/
│       ├── main.jsx                React entry point
│       ├── App.jsx                 Session and page selection
│       ├── pages/
│       │   ├── AuthPage.jsx
│       │   └── Dashboard.jsx       Shared dashboard for all three roles
│       ├── components/
│       │   ├── Header.jsx
│       │   ├── applications/
│       │   │   ├── ApplicationList.jsx
│       │   │   └── ApplicationDetails.jsx
│       │   └── forms/
│       │       ├── AccountFields.jsx
│       │       ├── ApplicationFields.jsx
│       │       ├── AssignAgentForm.jsx
│       │       └── UpdateStatusForm.jsx
│       ├── services/api.js         Fetch requests and authorization headers
│       ├── styles/global.css
│       └── utils/formatCurrency.js
├── scripts/createAdmin.js          Initial admin setup
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

### Follow one request through the code

When an agent opens the dashboard, [Dashboard.jsx](frontend/src/pages/Dashboard.jsx) calls [api.js](frontend/src/services/api.js) to fetch `GET /api/applications`. The [Express router](backend/routes/api.js) runs [authenticateToken](backend/middleware/auth.js). The [application controller](backend/controllers/applicationController.js) filters by the authenticated agent's ID before querying MongoDB. The same filter protects individual records. The update query checks the assignment again so an old browser tab cannot change a reassigned loan.

## Testing

### Automated tests

```sh
npm test
```

The [integration suite](backend/test/api.test.js) starts its own HTTP server. It checks role restrictions, input validation, applicant privacy, agent assignment, reassignment, closed applications and admin-only deletion.

**Atlas access is required.** Tests create a randomly named `loan_test_*` database and drop that test database during cleanup. Use a development cluster with permission to create and remove these databases. The test suite keeps its records separate from `loan_management`.

### Manual API testing

Open [backend/app.http](backend/app.http) in VS Code with the REST Client extension. Set `LOAN_APPLICANT_PASSWORD`, `LOAN_AGENT_PASSWORD` and `LOAN_ADMIN_PASSWORD` in the environment that launches VS Code. Start the application, then send the requests in order. The file uses earlier responses to fill in tokens and IDs. Check the first agent returned by the list request before assigning a loan.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Vite reports an unsupported Node version | Run `node -v`, switch to Node.js 24 and run `npm ci` again |
| Atlas connection times out | Check the cluster status, current IP access entry and network access to Atlas. Recheck after changing networks or VPNs |
| DNS SRV lookup fails | Verify the Atlas hostname. If Node lists `127.0.0.1` as a resolver, set `ATLAS_DNS_SERVER` to a working DNS server for your network |
| Admin setup says an admin exists | Sign in with the existing credentials. Rerunning the script does not reset the password |
| An agent sees an empty list | Confirm the admin assigned the application to that agent, then select **Refresh** |
| Frontend edits are missing | Run `npm run build` and reload the page. Restart Express after backend changes |
