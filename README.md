# YAM School Management System — Frontend

Web frontend for the YAM School Management System, built with React, TypeScript, Vite, and Tailwind CSS. Connects to the `.NET 8` + XAMPP MySQL (`yam_school_db`) backend in `../School-backend` at `http://localhost:5050`.

## Features

- **Role-Based Portals & Route Guards**: Separate protected dashboards for **Admin**, **Teacher**, and **Staff** enforced by `AuthGuard` (`src/services/auth.guard.tsx`)
- **Authentication**: Staff ID + password login with JWT stored in `localStorage`, dynamic user header info, and automatic `401` logout/redirect
- **Student Management (Admin)**: Full CRUD (list, profile modal, 7-step registration form, edit, delete) and photo upload via `/uploads/single`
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
