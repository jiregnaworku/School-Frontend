import { createBrowserRouter, Navigate } from "react-router-dom";
import AdminLayout from "../components/layout/AdminLayout";
import RegistrarLayout from "../components/layout/RegistrarLayout";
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
import RegistrarDashboard from "../features/dashboard/Registrar/RegistrarDashboard";
import RegistrarRecords from "../features/dashboard/Registrar/RegistrarRecords";
import ClassAssignment from "../features/dashboard/Registrar/ClassAssignment";
import StudentIdCards from "../features/dashboard/Registrar/StudentIdCards";
import Promotions from "../features/dashboard/Registrar/Promotions";
import Guardians from "../features/dashboard/Registrar/Guardians";
import RegistrarSettings from "../features/dashboard/Registrar/RegistrarSettings";
import RegistrarReports from "../features/dashboard/Registrar/RegistrarReports";
import RegistrarStudentProfile from "../features/dashboard/Registrar/RegistrarStudentProfile";
import StudentVerification from "../features/public/StudentVerification";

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
    path: "/verify/student/:token",
    element: <StudentVerification />,
  },
  {
    path: "/registrar",
    element: (
      <AuthGuard requiredRole="registrar">
        <RegistrarLayout />
      </AuthGuard>
    ),
    children: [
      {
        index: true,
        element: <RegistrarDashboard />,
      },
      {
        path: "students",
        element: <StudentsList />,
      },
      {
        path: "students/register",
        element: <Navigate to="/registrar/students?register=1" replace />,
      },
      {
        path: "students/:id",
        element: <RegistrarStudentProfile />,
      },
      {
        path: "class-assignment",
        element: <ClassAssignment />,
      },
      {
        path: "bulk-import",
        element: <Navigate to="/registrar/students?bulkImport=1" replace />,
      },
      {
        path: "id-cards",
        element: <StudentIdCards />,
      },
      {
        path: "promotions",
        element: <Promotions />,
      },
      {
        path: "guardians",
        element: <Guardians />,
      },
      {
        path: "reports",
        element: <RegistrarReports />,
      },
      {
        path: "settings",
        element: <RegistrarSettings />,
      },
      {
        path: "records",
        element: <RegistrarRecords />,
      },
    ],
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
