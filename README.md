# StrataHR — Enterprise Employee Management System

A full-stack, commercial-grade **Employee Management System** built with **React (Vite)**, **Tailwind CSS**, **Lucide React**, **Node.js / Express**, **MySQL**, **JWT Authentication**, and **Axios**.

---

## Key Features

- **Executive Dashboard**: Personalized greeting, live KPI cards (Total, Active, Inactive Employees, Departments), interactive 12-month Employee Growth SVG chart, interactive Department Distribution Donut chart, Recently Added Employees, Activity History, and Quick Actions.
- **Complete Employee CRUD**:
  - Auto-generated sequential Employee IDs (`EMP-1001`, `EMP-1002`, ...).
  - Profile photo upload (`multipart/form-data`, PNG/JPG/WEBP up to 3 MB) with instant preview & monogram fallback avatars.
  - Client & server-side field validation + email uniqueness enforcement.
  - Paginated directory with search (name, ID, email, phone, designation), Department & Status filters, column sorting, and an **Advanced Search** multi-field filter panel (employment type, gender, salary range, joining date range).
  - Dedicated **Employee Profile Page** with organization/compensation breakdown and per-employee audit trail.
  - Confirmation modal before deletion.
- **Department Management**: Full CRUD for departments with live headcount, active count, average salary, payroll vs. annual budget utilization bar, and referential integrity protection.
- **Reports, Analytics & Export**: Compensation spread, employment type mix, gender diversity, tenure distribution, department payroll matrix, full filterable **Activity History** audit log, and **CSV Export** (with spreadsheet formula-injection neutralization).
- **Security & RBAC**:
  - Passwords hashed with `bcryptjs` (12 salt rounds).
  - Stateless JWT authentication with Express middleware & role-based access control (`super_admin`, `hr_admin`, `admin`).
  - Parameterized SQL queries (`mysql2/promise`) to prevent SQL injection, Helmet security headers, and login rate-limiting.
- **Dark Mode & Notifications**: Persistent Light/Dark theme switcher (synced to admin account) and real-time toast notification system.

---

## Project Structure

```text
empmgt/
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.sql
│   ├── uploads/
│   ├── tests/
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── scripts/initDb.js
│       └── utils/
└── frontend/
    ├── .env.example
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── api/axios.js
        ├── components/
        ├── context/
        ├── pages/
        └── utils/
```

---

## Installation & Setup

### Prerequisites
- **Node.js** v18+ (tested on Node v24)
- **MySQL** 8.0+ running locally or remotely

### 1. Configure Backend Environment
```bash
cd backend
cp .env.example .env
```
Edit `backend/.env` and set your MySQL credentials and a strong `JWT_SECRET`:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=strata_hr_db

JWT_SECRET=your_long_random_secret_key
JWT_EXPIRES_IN=8h
```

### 2. Install Dependencies & Initialize MySQL Database
```bash
# From backend/
npm install
npm run db:init
```
`npm run db:init` creates the `strata_hr_db` database, creates all 4 tables (`admins`, `departments`, `employees`, `activity_logs`), hashes the seeded admin passwords with `bcrypt`, and inserts 6 departments and 16 realistic sample employees.

### 3. Configure & Install Frontend
```bash
cd ../frontend
cp .env.example .env
npm install
```

### 4. Run the Application
Start the backend API (port `5000`) and frontend Vite dev server (port `5173`) in separate terminals:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## Default Seeded Administrator Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Super Admin (`super_admin`) | `admin@stratahr.io` | `Admin@1234` |
| HR Admin (`hr_admin`) | `elena.vance@stratahr.io` | `HrAdmin@1234` |

---

## Verification & Testing

```bash
# Backend unit tests (validation & CSV export)
cd backend
npm test

# Frontend production build check
cd ../frontend
npm run build
```
