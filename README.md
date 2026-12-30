# YAM School Management System — Frontend

Web frontend for the YAM School Management System, built with React, TypeScript, Vite, and Tailwind CSS. Connects to the `.NET 8` + XAMPP MySQL (`yam_school_db`) backend in `../School-backend` at `http://localhost:5050`.

## Features

- **Role-Based Portals & Route Guards**: Separate protected dashboards for **Admin**, **Registrar**, **Teacher**, and **Staff** enforced by `AuthGuard` (`src/services/auth.guard.tsx`)
- **Authentication**: Staff ID + password login with JWT stored in `localStorage`, dynamic user header info, and automatic `401` logout/redirect
- **Student Management (Admin)**: Full CRUD (list, profile modal, 7-step registration form, edit, delete) and photo upload via `/uploads/single`
- **Registrar Portal**: Live student/enrollment dashboard, student registration, and student record management (create and edit)
- **Registrar Dashboard Analytics**: Backend-filtered registration trends, grade distribution, paginated recent registrations, and academic-year filtering
- **Registrar Student ID Cards**: Filtered card management, live two-sided SchoolOS previews, programmatic QR verification, A4 printing with student front/back pairs together, and generation/reprint history
- **Public Student Verification**: Login-free verification page that exposes only approved student identity and enrollment information
- **Teacher Management (Admin)**: List, profile modal, and registration connected to the backend API
- **Dashboard Overview (Admin)**: Live student and teacher counts from `/dashboard/stats`
- **Help & Legal Pages**: Searchable FAQ page, Privacy Policy, Terms of Service, and support contact page

## Tech Stack

- **React** 19.2.0
- **TypeScript** 5.9.3
- **Vite** 7.2.4
- **Tailwind CSS** 3.4.19
- **React Router DOM** 7.11.0
- **Axios** 1.13.2
- **Redux Toolkit** 2.11.2 (scaffolded in `src/app/store.ts`)

## Prerequisites

- **Node.js** (with `npm`)
- Running **XAMPP MySQL** and the **`School-backend`** API (`http://localhost:5050`)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure API URL (Optional)

The API client defaults to `http://localhost:5050`. To override it, copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:5050
```

### 3. Run Development Server

```bash
npm run dev
```

App runs at `http://localhost:5173`.

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server (`http://localhost:5173`) |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run lint` | Run ESLint across the project |
| `npm run preview` | Preview the production build locally |

## Seeded Login Credentials

Sign in at `http://localhost:5173/login` using **Staff ID** and **Password**:

| Role | Staff ID | Password | Email |
|---|---|---|---|
| **Admin** | `A001` | `adminpass` | `admin@yamschool.local` |
| **Registrar** | `R100` | `registrarpass` | `registrar@yamschool.local` |
| **Teacher** | `T100` | `teachpass` | `teacher@yamschool.local` |
| **Staff** | `S200` | `staffpass` | `staff@yamschool.local` |

*(Accounts are automatically seeded by `School-backend` into the `yam_school_db` MySQL database on startup.)*

## Project Structure

```text
src/
├── app/
│   ├── hooks.ts          # Typed Redux hooks
│   ├── router.tsx        # Routes + AuthGuard role protection
│   └── store.ts          # Redux store setup
├── assets/               # Static images
├── components/
│   └── layout/           # AdminLayout, TeacherLayout, StaffLayout, Sidebars, Footer
├── features/
│   ├── auth/             # Login, ForgotPassword
│   ├── dashboard/
│   │   ├── HomePage.tsx  # Landing page
│   │   ├── Admin/        # Admin dashboard, Students CRUD, TeacherRegistration, Attendance, Settings, Help
│   │   ├── Teachers/     # Admin Teachers list/modal + Teacher portal pages
│   │   └── Staff/        # Staff portal pages
│   └── legal/            # Privacy, Terms
├── services/
│   ├── api.ts            # Axios instance, interceptors, API wrappers
│   ├── auth.guard.tsx    # Route guard & useAuth() helper
│   └── permissions.ts    # Placeholder for fine-grained permissions
└── styles/               # Global CSS
```

## Available Routes & API Status

### Public

- `/` — Landing page
- `/login` — Login page *(live API: `POST /auth/login`)*
- `/forgot-password` — Support contact info for password reset
- `/help` — Searchable Help & FAQ
- `/privacy` — Privacy Policy
- `/terms` — Terms of Service

### Admin Portal (`/admin`, requires `admin`)

- `/admin` — Dashboard *(live counts from `GET /dashboard/stats`; `attendanceRate` & Recent Activity mocked)*
- `/admin/students` — Students list, profile, edit, delete *(live API)*
- `/admin/students/register` — 7-step student registration + photo upload *(live API)*
- `/admin/teachers` — Teachers list, profile modal, add modal *(live API)*
- `/admin/teachers/new` — Teacher registration *(live API)*
- `/admin/staff` — Staff overview *(static placeholder)*
- `/admin/attendance` — Attendance *(placeholder)*
- `/admin/settings` — Settings *(placeholder)*
- `/admin/help` — Help & FAQ

### Registrar Portal (`/registrar`, requires `registrar`)

- `/registrar` — Live student and pending enrollment counts
- `/registrar/students` — Student list, profile, create, and edit *(live API; delete is restricted)*
- `/registrar/students/:id` — Student profile *(live API)*
- Sidebar **Register Student**, dashboard **Register Student**, and `/registrar/students/register` — open the student registration modal on the Student Records page *(live API; legacy route redirects to the modal)*
- `/registrar/class-assignment` — Persist grade, section, and academic-year placement *(existing student fields/API)*
- `/registrar/bulk-import` — CSV student import through the existing registration API
- `/registrar/id-cards` — Search/filter/select students, preview both card sides, and print up to three student front/back pairs together on each A4 portrait sheet. Residential address and emergency contact inclusion can be controlled before printing.
- `/registrar/promotions` — Update academic placement and existing transfer details
- `/registrar/guardians` — Search and update guardian details stored on student records
- `/registrar/records` — Searchable academic records *(live API)*
- `/registrar/reports` — Live summaries and grade-distribution CSV export
- `/registrar/settings` — Dashboard academic-year preference and signed-in profile

The registrar layout loads academic-year options from the authenticated dashboard metadata endpoint, so the selector is available when opening a registrar subpage directly.

The school database currently has no class catalog, academic-term calendar, transfer history, or notification entity. Class counts represent distinct grade/section combinations, and the dashboard's "term" trend is a rolling 12-week window. These screens use only data and operations supported by existing student APIs.

- `/verify/student/:token` — Public verification using a non-sequential random token; displays only student ID, name, grade/section, verification status, school identity, and a photo only when enabled in backend configuration.

Configure the school's name, address, phone, logo URL, tagline, public frontend URL, and public-photo consent with the backend `School__...` settings. Browser printing places each student's front and back side-by-side, with up to three student pairs per A4 portrait sheet. Duplex printing is not required.

### Teacher Portal (`/teacher`, requires `teacher`)

- `/teacher` — Dashboard *(mock UI)*
- `/teacher/classes` — My Classes *(mock UI)*
- `/teacher/students` — Students *(mock UI)*
- `/teacher/attendance` — Attendance *(mock UI)*
- `/teacher/grades` — Grades *(mock UI)*
- `/teacher/schedule` — Schedule *(mock UI)*

### Staff Portal (`/staff`, requires `staff`)

- `/staff` — Dashboard *(mock UI)*
- `/staff/records` — Records *(mock UI)*
- `/staff/visitors` — Visitors *(mock UI)*
- `/staff/inventory` — Inventory *(mock UI)*
- `/staff/maintenance` — Maintenance *(mock UI)*
- `/staff/reports` — Reports *(mock UI)*

## Support

- Email: `jiregna@yamschool.local`
- Phone: `+251 912 345 678`
