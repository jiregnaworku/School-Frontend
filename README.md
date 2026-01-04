# YAM School Management System

A comprehensive web-based school management system built with React, TypeScript, and Tailwind CSS.

## Features

- **Student Management**: Register, view, and manage student records
- **Teacher Management**: Teacher registration and profile management
- **Attendance Tracking**: Mark and track student attendance
- **Role-Based Access**: Separate portals for Admin, Teachers, and Staff
- **Modern UI**: Clean, responsive design with Tailwind CSS

## Tech Stack

- React 19.2.0
- TypeScript 5.9.3
- Vite 7.2.4
- Tailwind CSS 3.4.19
- React Router DOM 7.11.0
- Redux Toolkit 2.11.2
- Axios 1.13.2

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Login Credentials

### Admin

- Username: `A001`
- Password: `adminpass`

### Teacher

- Username: `T100`
- Password: `teachpass`

### Staff

- Username: `S200`
- Password: `staffpass`

## Project Structure

```
src/
├── app/              # Store, router, hooks
├── components/       # Reusable UI components
│   ├── layout/      # Layout components (AdminLayout, TeacherLayout, StaffLayout)
│   └── ui/          # UI components
├── features/        # Feature modules
│   ├── auth/        # Authentication
│   └── dashboard/   # Dashboard features (Admin, Teachers, Staff)
├── services/        # API services
└── styles/          # Global styles
```

## Available Routes

### Public

- `/` - Home page
- `/help` - Help & FAQ
- `/auth/login` - Login page

### Admin Portal (`/admin`)

- Dashboard
- Students (List, Register)
- Teachers (List, Register)
- Staff Management
- Attendance
- Settings
- Help

### Teacher Portal (`/teacher`)

- Dashboard
- My Classes
- Students
- Attendance
- Grades
- Schedule

### Staff Portal (`/staff`)

- Dashboard
- Records
- Visitors
- Inventory
- Maintenance
- Reports

```

```
