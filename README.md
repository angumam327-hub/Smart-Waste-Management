# Smart Waste Management System (Frontend Demo)

This workspace contains a **frontend-only** React + Vite implementation for **Capstone Project 2: Smart Waste Management System** (MERN Stack PDF, frontend flow/pages 5–8). It uses shared React state (Context) and `localStorage` for **non-sensitive** demo data so the UI works without a backend.

## Tech Stack
- React 18 (JavaScript, JSX)
- Vite 6 (security-updated dev/build toolchain)
- React Router DOM 7 (security-updated)
- Reusable components, props, `useState`, `useEffect`
- CSS (custom, responsive)

## Project Structure
```text
smart-waste-management/
  README.md
  client/
    .env
    index.html
    package.json
    vite.config.js
    public/
      recycle.svg
    src/
      main.jsx
      App.jsx
      components/
        AuthLayout.jsx
        DashboardLayout.jsx
        ProtectedRoute.jsx
        PublicOnlyRoute.jsx
        Sidebar.jsx
        StatusBadge.jsx
      context/
        AuthContext.jsx
        ReportsContext.jsx
      data/
        sampleReports.js
      pages/
        AdminDashboard.jsx
        Login.jsx
        MyReports.jsx
        Register.jsx
        ReportGarbage.jsx
      styles/
        index.css
```

## Setup & Run
1. Open a terminal in the client folder:
   ```bash
   cd client
   npm install
   npm run dev
   ```
2. Open the URL shown by Vite (default): `http://127.0.0.1:5173/`

### Environment
`client/.env` is included:
```env
VITE_API_URL=http://localhost:5000
```
(No backend is created/used in this demo.)

## Frontend Demo Mode (Important)
- **Authentication is simulated on the frontend only.** There is **no real JWT**, no backend, and no real security enforcement.
- Demo session and sample reports are stored in `localStorage` (non-sensitive demo data only). **No real passwords or secrets are stored.**
- Real authentication/authorization must be enforced by the backend in a future MERN integration.

## Demo Login Accounts
Use the buttons on the Login page, or these demo emails (any password with 6+ characters is accepted for the demo flow):

| Role  | Name        | Email                      |
|-------|-------------|----------------------------|
| Admin | Maya Admin  | `admin@smartwaste.demo`    |
| User  | Aisha Patel | `aisha.patel@demo.com`     |

Additional sample users exist in the data (Rahul Mehta, Neha Sharma, Karan Singh).

## Routes
- `/register` – User registration (creates **User** role only)
- `/login` – Login (demo)
- `/report-garbage` – User: submit a waste report
- `/my-reports` – User: view/edit/delete own reports (only while status is **Reported**)
- `/admin-dashboard` – Admin: view all reports, filter, update status, delete

## Key Frontend Behaviors
- **Role-based navigation/guards (frontend demo):** users can't access admin dashboard; admins land on admin dashboard; unauthenticated users redirect to login.
- **Report workflow:** `Reported → In Progress → Collected` (invalid transitions blocked).
- **User permissions:** can edit/delete own report only while status is `Reported`.
- **Admin:** can view all reports, filter by status, update status, delete any report.
- **Dynamic counts:** Admin summary cards are calculated from shared report state.
- **Shared state:** ReportsContext + AuthContext; data persists across refresh via `localStorage` (non-sensitive).

## Notes / Future MERN Integration
- Report objects use simple fields (`id`, `reportedBy`, `reportedByEmail`, `area`, `landmark`, `description`, `wasteType`, `status`, `date`) compatible with a future API/DB model.
- Replace context/localStorage actions with API calls (and real JWT auth) when backend is added.

## AI Prompts Used (record)
1. **Prompt:** "Act as an expert React frontend developer..." (full user request in this session) — requested complete Smart Waste Management System frontend, purple/pink/lavender/sky-blue mixed gradient UI, routes, demo auth, shared reports, admin dashboard matching screenshot, validation, build/run/verify.
   - **How output was checked:** Reviewed generated source files for required routes/fields/role rules/status workflow; ran `npm install`; ran `npm run build` (production build passed); started `npm run dev` and confirmed Vite served at local URL; manually inspected key code paths (guards, status transitions, edit/delete restrictions, dynamic stats).
2. **Prompt (internal tooling):** Used shell/file tools to scaffold project, write files, install deps, build, and run dev server.
   - **How output was checked:** Verified command exit output (build success, dev server ready).
