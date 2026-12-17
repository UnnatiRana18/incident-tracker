# Incident Tracker
 
A MERN application that helps teams record, assign and resolve service incidents. It replaces scattered chat messages with one place that shows what is broken, who owns it and what has happened.
 
- **Live app:** https://incident-tracker-hazel.vercel.app
- **API:** https://incident-tracker-ydd6.onrender.com/api
 
> The API runs on a free plan, so the first request after a quiet period can take about a minute.
 
## Features
 
- Register and log in with hashed passwords and token authentication
- Two roles: engineer (default) and admin
- Create incidents with a title, description and priority (Low, Medium, High)
- Assign incidents to a user
- Fixed status flow: Open → In Progress → Resolved
- Activity log of creation, assignment and status changes
- Search by title and filter by status
- Dashboard counts for each status
- Admin-only deletion
- Input validation, error messages, loading and empty states
- Responsive interface
 
## Technologies
 
| Area | Tools |
|---|---|
| Frontend | React, Vite, React Router, TanStack Query, Tailwind CSS |
| Backend | Node.js, Express, Zod, JSON Web Token, bcryptjs, Helmet, CORS |
| Database | MongoDB Atlas, Mongoose |
| Testing | Vitest, Supertest, mongodb-memory-server |
| Quality and CI | ESLint, GitHub Actions |
| Hosting | Vercel (frontend), Render (API) |
 
## Architecture
 
```mermaid
flowchart LR
    A[React app] -->|REST, JSON and token| B[Express API]
    B -->|Mongoose| C[(MongoDB Atlas)]
```
 
```
incident-tracker/
├── client/src/
│   ├── api.js          # API requests
│   ├── App.jsx         # Layout and routes
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   └── Details.jsx
├── server/src/
│   ├── server.js       # Database connection and startup
│   ├── app.js          # Middleware and error handling
│   ├── auth.js         # Register, login, token check
│   ├── incidents.js    # Incident routes
│   ├── models.js       # User and Incident schemas
│   └── app.test.js     # API tests
└── .github/workflows/ci.yml
```
 
### API endpoints
 
| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/users` | List users for assignment |
| GET | `/api/stats` | Count incidents by status |
| GET | `/api/incidents` | List, search and filter |
| POST | `/api/incidents` | Create |
| GET | `/api/incidents/:id` | View one |
| PATCH | `/api/incidents/:id` | Assign or change status |
| DELETE | `/api/incidents/:id` | Delete (admin) |
 
All paths except register and login require a token.
 
## Setup and installation
 
Requirements: Node.js 22 or later, Git and a MongoDB Atlas cluster.
 
```bash
git clone YOUR_REPO_URL
cd incident-tracker
cd server && npm install
cd ../client && npm install
```
 
Create `server/.env`:
 
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
CLIENT_URL=http://localhost:5173
```
 
Create `client/.env`:
 
```
VITE_API_URL=http://localhost:5000/api
```
 
## Running the application
 
Use two terminals, both starting in the project folder.
 
```bash
cd server
npm run dev
```
 
```bash
cd client
npm run dev
```
 
Open http://localhost:5173. To make an admin, change the user's `role` to `admin` in MongoDB, then log in again.
 
### Tests
 
```bash
cd server
npm test
```
 
Three API tests cover access without login, status order and deletion permissions, and invalid input. GitHub Actions runs the tests, lint and build on every push.
 
## Screenshots
 
### Login
<!-- Add screenshots/login.png -->
![Login page](screenshots/login.png)
 
### Dashboard
<!-- Add screenshots/dashboard.png -->
![Dashboard](screenshots/dashboard.png)
 
### Incident details
<!-- Add screenshots/details.png -->
![Incident details](screenshots/details.png)
 
## AI development experience
 
I used Code0 (CodeZero) to understand, review, test and plan the application. I also used another AI assistant for the initial code and setup guidance, and checked the results by running the application and tests.
 
### Tasks done with Code0
 
| Task | How it helped | What I verified | Outcome |
|---|---|---|---|
| Traced incident creation | Explained the path from form to database | Compared it with `Dashboard.jsx`, `api.js`, `incidents.js` and `models.js` | Understood the request flow |
| Security review | Flagged missing rate limits and costly search and stats queries | Read the routes it referred to | Recorded as known limitations |
| Validation test | Added a test for a too-short title | Read the test and ran `npm test` | All 3 tests passed |
| UI redesign planning | Planned a responsive layout | Tested the main workflows, lint and build | New UI deployed (edits made with TOOL_NAME) |
 
## Known limitations
 
- Any logged-in user can update any incident, and registration is open to anyone.
- No rate limiting; search and stats queries could become slow with much data.
- The list shows at most 50 incidents, with no pagination.
- The login token is stored in `localStorage`.
- No password reset or email verification.
- The frontend has no automated tests.
 
