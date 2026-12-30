import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const links = [
  { to: "/admin", label: "Dashboard", icon: "M3 3h18v4H3z" },
  {
    to: "/admin/students",
    label: "Students",
    icon: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z",
  },
  { to: "/admin/teachers", label: "Teachers", icon: "M7 7h10v2H7z" },
  { to: "/admin/attendance", label: "Attendance", icon: "M3 12h18" },
  { to: "/admin/staff", label: "Staff", icon: "M6 6h12v12H6z" },
  { to: "/admin/settings", label: "Settings", icon: "M12 8v4l3 2" },
];

type SidebarProps = {
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
};

export default function Sidebar({
  mobileOpen,
  onMobileOpenChange,
}: SidebarProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = mobileOpen ?? internalOpen;
  const setOpen = onMobileOpenChange ?? setInternalOpen;
  const navigate = useNavigate();

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } catch (e) {
      // ignore
    }
    setOpen(false);
    navigate("/");
  };

  return (
    <>
      <aside className="hidden md:flex h-full shrink-0 overflow-hidden md:w-72 lg:w-64 flex-col bg-white border-r">
        <div className="flex flex-col h-full">
          <div className="px-6 py-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded flex items-center justify-center text-white font-bold">
                Y
              </div>
              <div>
                <div className="font-semibold">YAM Admin</div>
                <div className="text-xs text-slate-500">School Management</div>
              </div>
            </div>

            <nav className="mt-8 space-y-1 text-sm">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === "/admin"}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                      isActive
                        ? "bg-indigo-50 text-indigo-700 font-medium"
                        : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  <svg
                    className="w-5 h-5 text-slate-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      d={l.icon}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{l.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="mt-auto px-6 py-4 border-t">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-rose-600 bg-transparent hover:bg-rose-50 transition-colors"
            >
              <svg
                className="w-5 h-5 text-rose-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7"
                />
              </svg>
              <span className="font-medium text-rose-600">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile bottom bar */}
      <div className="md:hidden fixed bottom-4 right-4 z-40">
        <button
          onClick={() => setOpen(true)}
          className="bg-indigo-600 text-white p-3 rounded-full shadow-lg"
          aria-label="Open menu"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </div>

      {open && (
        <div className="md:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-3/4 bg-white p-6 overflow-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded flex items-center justify-center text-white font-bold">
                  Y
                </div>
                <div>
                  <div className="font-semibold">YAM Admin</div>
                  <div className="text-xs text-slate-500">
                    School Management
                  </div>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="p-2">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <nav className="mt-6 space-y-2">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === "/admin"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-md ${
                      isActive
                        ? "bg-indigo-50 text-indigo-700"
                        : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  <svg
                    className="w-5 h-5 text-slate-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      d={l.icon}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{l.label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="mt-6 pt-4 border-t">
              <button
                onClick={() => {
                  setOpen(false);
                  try {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                  } catch {}
                  navigate("/");
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100"
              >
                <svg
                  className="w-5 h-5 text-rose-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 16l4-4m0 0l-4-4m4 4H7"
                  />
                </svg>
                <span className="font-medium text-rose-600">Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
