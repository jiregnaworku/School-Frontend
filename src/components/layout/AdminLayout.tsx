import { Link } from "react-router-dom";
import PortalLayout from "./PortalLayout";
import type { PortalNavLink } from "./PortalSidebar";

const links: PortalNavLink[] = [
  { to: "/admin", label: "Dashboard", icon: "M3 3h7v7H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 14h7v7H3z" },
  { to: "/admin/users", label: "User Management", icon: "M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m16 0v-2a4 4 0 00-3-3.87M10 3.13a4 4 0 010 7.75M10 7a4 4 0 11-8 0 4 4 0 018 0z" },
  { to: "/admin/settings", label: "Settings", icon: "M12 8v4l3 2" },
  { to: "/admin/payslips", label: "My Payslips", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
];

export default function AdminLayout() {
  return (
    <PortalLayout
      brandTitle="SchoolOS"
      headerTitle="Admin Dashboard"
      fallbackName="Admin"
      basePath="/admin"
      links={links}
      schoolOs
      headerActions={
        <Link to="/admin/help" className="text-sm text-slate-600 hover:text-blue-600">
          Help
        </Link>
      }
    />
  );
}
