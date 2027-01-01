import { createBrowserRouter, Navigate } from "react-router-dom";
import AdminLayout from "../components/layout/AdminLayout";
import AccountantLayout from "../components/layout/AccountantLayout";
import DirectorLayout from "../components/layout/DirectorLayout";
import RegistrarLayout from "../components/layout/RegistrarLayout";
import TeacherLayout from "../components/layout/TeacherLayout";
import AuthGuard from "../services/auth.guard";
import HomePage from "../features/dashboard/HomePage";
import Login from "../features/auth/Login";
import ForgotPassword from "../features/auth/ForgotPassword";
import Privacy from "../features/legal/Privacy";
import Terms from "../features/legal/Terms";
import Admin from "../features/dashboard/Admin/Admin";
import TeacherDashboard from "../features/dashboard/Teachers/TeacherDashboard";
import MyClasses from "../features/dashboard/Teachers/MyClasses";
import TeacherStudents from "../features/dashboard/Teachers/Students";
import TeacherAttendance from "../features/dashboard/Teachers/Attendance";
import Grades from "../features/dashboard/Teachers/Grades";
import Schedule from "../features/dashboard/Teachers/Schedule";
import AccountantDashboard from "../features/dashboard/Accountant/AccountantDashboard";
import FeeCollection from "../features/dashboard/Accountant/FeeCollection";
import PaymentHistory from "../features/dashboard/Accountant/PaymentHistory";
import Expenses from "../features/dashboard/Accountant/Expenses";
import Payroll from "../features/dashboard/Accountant/Payroll";
import AccountantReports from "../features/dashboard/Accountant/AccountantReports";
import DirectorDashboard from "../features/dashboard/Director/DirectorDashboard";
import DirectorPayroll from "../features/dashboard/Director/DirectorPayroll";
import DirectorReports from "../features/dashboard/Director/DirectorReports";
import StaffPayslips from "../features/dashboard/StaffPayslips";
import StudentsList from "../features/dashboard/Admin/StudentsList";
import UserManagement from "../features/dashboard/Admin/UserManagement";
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
      {
        path: "payslips",
        element: <StaffPayslips />,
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
      {
        path: "payslips",
        element: <StaffPayslips />,
      },
    ],
  },
  {
    path: "/director",
    element: (
      <AuthGuard requiredRole="director">
        <DirectorLayout />
      </AuthGuard>
    ),
    children: [
      {
        index: true,
        element: <DirectorDashboard />,
      },
      {
        path: "payroll",
        element: <DirectorPayroll />,
      },
      {
        path: "reports",
        element: <DirectorReports />,
      },
      {
        path: "payslips",
        element: <StaffPayslips />,
      },
    ],
  },
  {
    path: "/accountant",
    element: (
      <AuthGuard requiredRole="accountant">
        <AccountantLayout />
      </AuthGuard>
    ),
    children: [
      {
        index: true,
        element: <AccountantDashboard />,
      },
      {
        path: "fees",
        element: <FeeCollection />,
      },
      {
        path: "payments",
        element: <PaymentHistory />,
      },
      {
        path: "invoices",
        element: <Navigate to="/accountant/payments" replace />,
      },
      {
        path: "expenses",
        element: <Expenses />,
      },
      {
        path: "payroll",
        element: <Payroll />,
      },
      {
        path: "payslips",
        element: <StaffPayslips />,
      },
      {
        path: "reports",
        element: <AccountantReports />,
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
        path: "users",
        element: <UserManagement />,
      },
      {
        path: "settings",
        element: <Settings />,
      },
      {
        path: "help",
        element: <Help />,
      },
      {
        path: "payslips",
        element: <StaffPayslips />,
      },
      {
        path: "*",
        element: <Navigate to="/admin" replace />,
      },
    ],
  },
]);
