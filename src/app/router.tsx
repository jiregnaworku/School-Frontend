import { createBrowserRouter } from "react-router-dom";
import AdminLayout from "../components/layout/AdminLayout";
import TeacherLayout from "../components/layout/TeacherLayout";
import StaffLayout from "../components/layout/StaffLayout";
import AuthGuard from "../services/auth.guard";
import HomePage from "../features/dashboard/HomePage";
import Login from "../features/auth/Login";
import ForgotPassword from "../features/auth/ForgotPassword";
import Privacy from "../features/legal/Privacy";
import Terms from "../features/legal/Terms";
import Admin from "../features/dashboard/Admin/Admin";
import Teacher from "../features/dashboard/Teachers/Teacher";
import TeacherDashboard from "../features/dashboard/Teachers/TeacherDashboard";
import MyClasses from "../features/dashboard/Teachers/MyClasses";
import TeacherStudents from "../features/dashboard/Teachers/Students";
import TeacherAttendance from "../features/dashboard/Teachers/Attendance";
import Grades from "../features/dashboard/Teachers/Grades";
import Schedule from "../features/dashboard/Teachers/Schedule";
import Staff from "../features/dashboard/Staff/Staff";
import StaffDashboard from "../features/dashboard/Staff/StaffDashboard";
import Records from "../features/dashboard/Staff/Records";
import Visitors from "../features/dashboard/Staff/Visitors";
import Inventory from "../features/dashboard/Staff/Inventory";
import Maintenance from "../features/dashboard/Staff/Maintenance";
import StaffReports from "../features/dashboard/Staff/Reports";
import TeacherRegistration from "../features/dashboard/Admin/TeacherRegistration";
import StudentRegistration from "../features/dashboard/Admin/StudentRegistration";
import StudentsList from "../features/dashboard/Admin/StudentsList";
import Attendance from "../features/dashboard/Admin/Attendance";
import Settings from "../features/dashboard/Admin/Settings";
import Help from "../features/dashboard/Admin/Help";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  {
    path: "/privacy",
    element: <Privacy />,
  },
  {
    path: "/terms",
    element: <Terms />,
  },
  {
    path: "/help",
    element: <Help />,
  },
  {
    path: "/teacher",
    element: (
      <AuthGuard requiredRole="teacher">
        <TeacherLayout />
      </AuthGuard>
    ),
    children: [
      {
        index: true,
        element: <TeacherDashboard />,
      },
      {
        path: "classes",
        element: <MyClasses />,
      },
      {
        path: "students",
        element: <TeacherStudents />,
      },
      {
        path: "attendance",
        element: <TeacherAttendance />,
      },
      {
        path: "grades",
        element: <Grades />,
      },
      {
        path: "schedule",
        element: <Schedule />,
      },
    ],
  },
  {
    path: "/staff",
    element: (
      <AuthGuard requiredRole="staff">
        <StaffLayout />
      </AuthGuard>
    ),
    children: [
      {
        index: true,
        element: <StaffDashboard />,
      },
      {
        path: "records",
        element: <Records />,
      },
      {
        path: "visitors",
        element: <Visitors />,
      },
      {
        path: "inventory",
        element: <Inventory />,
      },
      {
        path: "maintenance",
        element: <Maintenance />,
      },
      {
        path: "reports",
        element: <StaffReports />,
      },
    ],
  },
  {
    path: "/admin",
    element: (
      <AuthGuard requiredRole="admin">
        <AdminLayout />
      </AuthGuard>
    ),
    children: [
      {
        index: true,
        element: <Admin />,
      },
      {
        path: "students",
        element: <StudentsList />,
      },
      {
        path: "students/register",
        element: <StudentRegistration />,
      },
      {
        path: "teachers",
        element: <Teacher />,
      },
      {
        path: "teachers/new",
        element: <TeacherRegistration />,
      },
      {
        path: "staff",
        element: <Staff />,
      },
      {
        path: "attendance",
        element: <Attendance />,
      },
      {
        path: "settings",
        element: <Settings />,
      },
      {
        path: "help",
        element: <Help />,
      },
    ],
  },
]);
