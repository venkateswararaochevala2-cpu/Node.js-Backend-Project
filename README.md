# Loan Desk

A practice loan application system built with Express, Mongoose, React and JWT. Use fictional applicant data.

## Run from the project root

Loan Desk uses MongoDB Atlas exclusively. The database is `loan_management`. The `users` collection holds applicants, agents and admins. The `applications` collection holds loan records.

1. Install Node.js 24 and run `npm ci` on a fresh checkout.
2. Create a private `.env` file beside `package.json`. Set `MONGODB_URI` to your Atlas SRV connection string and `JWT_SECRET` to a long random value. The optional `PORT` defaults to 3001.
3. Allow your current public IP in Atlas Network Access. If Node uses a broken loopback DNS resolver, set ATLAS_DNS_SERVER to your network's working DNS server. Update or clear it after changing networks.
4. Run `npm run admin` once for an empty database. The script displays a generated login once and skips creation if an admin already exists.
5. Run `npm start` and open [Loan Desk](http://127.0.0.1:3001/). The server starts only after connecting to Atlas.

## Try the three roles

1. **Applicant** — Choose **New applicant? Create account**. Submit a new application with a ten-digit phone number and amounts in whole rupees. Sign out.
2. **Admin** — Sign in with your admin account. Choose **Add agent**, set their email and password, then open an application with **View** and assign it.
3. **Agent** — Sign in with the new account. Open an assigned application, inspect the details, choose **Under review** and click **Update status**.
4. **Applicant** — Sign back in or refresh a separate signed-in tab to see the change.

Reassigning a lead changes its status to Assigned and removes the old agent's access. Agents can select Under review, Documents needed, Approved or Rejected. The last two close the record. Decisions are manual. The app does not process funds or upload documents.

## Where to read the code

| Path | What it does |
| --- | --- |
| [backend/app.js](backend/app.js) | Starts Express, connects to MongoDB and serves React |
| [backend/routes/api.js](backend/routes/api.js) | Lists the API endpoints and required roles |
| [backend/middleware/auth.js](backend/middleware/auth.js) | Verifies JWTs and checks permissions |
| [backend/controllers](backend/controllers) | Handles accounts, applications, assignments and statuses |
| [backend/models](backend/models) | Defines User and Application schemas |
| [backend/app.http](backend/app.http) | Example requests for the VS Code REST Client |
| [backend/test/api.test.js](backend/test/api.test.js) | Tests access control and the loan workflow |
| [frontend/src/main.jsx](frontend/src/main.jsx) | Mounts React and imports the stylesheet |
| [frontend/src/App.jsx](frontend/src/App.jsx) | Manages the session and chooses the page |
| [pages/AuthPage.jsx](frontend/src/pages/AuthPage.jsx) | Sign-in and applicant signup |
| [pages/Dashboard.jsx](frontend/src/pages/Dashboard.jsx) | Shared dashboard state and actions for all three roles |
| [components/applications](frontend/src/components/applications) | Application list and details |
| [components/forms](frontend/src/components/forms) | Account, application, agent assignment and status controls |
| [services/api.js](frontend/src/services/api.js) | Sends API requests with the session token |
| [styles/global.css](frontend/src/styles/global.css) | Layout and responsive styles |
| [utils/formatCurrency.js](frontend/src/utils/formatCurrency.js) | Formats rupee amounts |
| [scripts](scripts) | Initial Atlas admin creation |

To trace a request, follow GET /api/applications from routes/api.js through authenticateToken into getApplications. The database filter limits applicants to their records and agents to their assignments. Admins see all applications.

Run `npm run build` to rebuild the frontend. The integration tests (`npm test`) use a separate randomly named loan_test database on Atlas and remove that test database after the run. The database account needs permission to create and remove test databases.
