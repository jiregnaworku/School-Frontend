import { useNavigate } from "react-router-dom";
import PortalLayout from "./PortalLayout";
import type { PortalNavLink } from "./PortalSidebar";
import { useRegistrar } from "./RegistrarContext";
import RegistrarProvider from "./RegistrarProvider";

const links: PortalNavLink[] = [
  { to: "/registrar", label: "Dashboard", icon: "M3 3h7v7H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 14h7v7H3z" },
  { to: "/registrar/students?register=1", label: "Register Student", icon: "M12 5v14m-7-7h14" },
  { to: "/registrar/students", label: "Student Records", icon: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" },
  { to: "/registrar/class-assignment", label: "Class Assignment", icon: "M4 4h16v16H4zM9 4v16m6-16v16M4 9h16m-16 6h16" },
  { to: "/registrar/id-cards", label: "Student ID Cards", icon: "M3 5h18v14H3zM7 9h4m-4 4h4m4-4h3m-3 4h3" },
  { to: "/registrar/promotions", label: "Promotions & Transfers", icon: "M7 7h12m0 0l-4-4m4 4l-4 4M17 17H5m0 0l4 4m-4-4l4-4" },
  { to: "/registrar/guardians", label: "Guardian Management", icon: "M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m16 0v-2a4 4 0 00-3-3.87M10 3.13a4 4 0 010 7.75M10 7a4 4 0 11-8 0 4 4 0 018 0z" },
  { to: "/registrar/reports", label: "Reports", icon: "M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6" },
  { to: "/registrar/payslips", label: "My Payslips", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
  { to: "/registrar/settings", label: "Settings", icon: "M12 8a4 4 0 100 8 4 4 0 000-8zm0-5v2m0 14v2m9-9h-2M5 12H3m15.36-6.36l-1.42 1.42M7.05 16.95l-1.42 1.42m12.73 0l-1.42-1.42M7.05 7.05L5.63 5.63" },
];

export default function RegistrarLayout() {
  return (
    <RegistrarProvider>
      <RegistrarPortal />
    </RegistrarProvider>
  );
}

function RegistrarPortal() {
  const navigate = useNavigate();
  const { academicYear, academicYears, academicYearsError, setAcademicYear } = useRegistrar();
  const registrarLinks = links.map((link) => link.label === "Register Student"
    ? { ...link, onClick: () => navigate(link.to) }
    : link);

  return (
    <PortalLayout
      brandTitle="SchoolOS"
      headerTitle="Registrar Dashboard"
      fallbackName="Registrar"
      basePath="/registrar"
      links={registrarLinks}
      schoolOs
      headerActions={
        <div>
          <label className="flex items-center gap-2 text-xs text-slate-600 sm:text-sm">
            <span className="hidden lg:inline">Academic year</span>
            <select
              value={academicYear}
              onChange={(event) => setAcademicYear(event.target.value)}
              className="max-w-32 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:max-w-40 sm:px-3 sm:text-sm"
            >
              <option value="">All years</option>
              {academicYears.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </label>
          {academicYearsError && <span role="alert" className="text-xs text-red-600">{academicYearsError}</span>}
        </div>
      }
    />
  );
}
