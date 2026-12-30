import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

export type PortalNavLink = {
  to: string;
  label: string;
  icon: string;
  onClick?: () => void;
};

type PortalSidebarProps = {
  brandTitle: string;
  brandSubtitle?: string;
  basePath: string;
  links: PortalNavLink[];
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  schoolOs?: boolean;
};

export default function PortalSidebar({
  brandTitle,
  brandSubtitle = "Portal",
  basePath,
  links,
  mobileOpen,
  onMobileOpenChange,
  collapsed = false,
  onCollapsedChange,
  schoolOs = false,
}: PortalSidebarProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = mobileOpen ?? internalOpen;
  const setOpen = onMobileOpenChange ?? setInternalOpen;
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setOpen(false);
    navigate(schoolOs ? "/login" : "/");
  };

  const sidebarClass = schoolOs
    ? "bg-[#173B65] text-white border-r border-[#102D4E]"
    : "bg-gradient-to-b from-indigo-600 to-indigo-800 text-white border-r border-indigo-700";

  return (
    <>
      <aside className={`hidden md:flex h-full shrink-0 overflow-hidden ${collapsed ? "md:w-20 lg:w-20" : "md:w-72 lg:w-64"} flex-col ${sidebarClass} transition-[width] duration-200`}>
        <div className="flex flex-col h-full">
          <div className={`${collapsed ? "px-3" : "px-6"} py-6`}>
            <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3"}`}>
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center text-white font-bold backdrop-blur">
                {schoolOs ? "S" : "Y"}
              </div>
              {!collapsed && <div>
                <div className="font-semibold text-white">{brandTitle}</div>
                <div className="text-xs text-indigo-200">{brandSubtitle}</div>
              </div>}
            </div>

            <nav className="mt-8 space-y-1 text-sm">
              {links.map((l) => {
                const className = `flex items-center ${collapsed ? "justify-center" : "gap-3"} px-3 py-2.5 rounded-lg transition-all text-indigo-100 hover:bg-white/10`;
                const icon = (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path d={l.icon} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                );
                return l.onClick ? (
                  <button
                    key={l.to}
                    type="button"
                    onClick={l.onClick}
                    className={className}
                    title={collapsed ? l.label : undefined}
                  >
                    {icon}
                    {!collapsed && <span>{l.label}</span>}
                  </button>
                ) : (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    end={l.to === basePath || l.to === "/registrar/students"}
                    className={({ isActive }) =>
                      `flex items-center ${collapsed ? "justify-center" : "gap-3"} px-3 py-2.5 rounded-lg transition-all ${
                        isActive
                          ? schoolOs ? "bg-white/15 text-white font-medium" : "bg-white/20 text-white font-medium shadow-lg"
                          : "text-indigo-100 hover:bg-white/10"
                      }`
                    }
                    title={collapsed ? l.label : undefined}
                  >
                    {icon}
                    {!collapsed && <span>{l.label}</span>}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className={`${schoolOs ? "" : "mt-auto"} ${collapsed ? "px-3" : "px-6"} py-4 border-t border-indigo-700`}>
            {!schoolOs && (
              <button
                type="button"
                onClick={() => onCollapsedChange?.(!collapsed)}
                className={`mb-3 w-full flex items-center ${collapsed ? "justify-center" : "gap-3"} px-3 py-2 rounded-lg text-indigo-100 hover:bg-white/10`}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <span aria-hidden="true">{collapsed ? "›" : "‹"}</span>
                {!collapsed && <span>Collapse menu</span>}
              </button>
            )}
            <button
              onClick={handleLogout}
              className={`w-full flex items-center ${collapsed ? "justify-center" : "gap-3"} px-3 py-2 rounded-lg text-white bg-white/10 hover:bg-white/20 transition`}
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
                  d="M17 16l4-4m0 0l-4-4m4 4H7"
                />
              </svg>
              {!collapsed && <span className="font-medium">Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile button */}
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

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <div className={`absolute left-0 top-0 bottom-0 w-3/4 ${sidebarClass} ${schoolOs ? "flex flex-col overflow-hidden p-5" : "overflow-auto p-6"}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center text-white font-bold">
                  {schoolOs ? "S" : "Y"}
                </div>
                <div>
                  <div className="font-semibold text-white">{brandTitle}</div>
                  <div className="text-xs text-indigo-200">{brandSubtitle}</div>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="p-2 text-white">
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

            <nav className={schoolOs ? "mt-4 space-y-1" : "mt-6 space-y-2"}>
              {links.map((l) => {
                const className = `flex items-center gap-3 px-3 ${schoolOs ? "py-1.5" : "py-2"} rounded-lg text-indigo-100 hover:bg-white/10`;
                const icon = (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path d={l.icon} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                );
                return l.onClick ? (
                  <button
                    key={l.to}
                    type="button"
                    onClick={() => {
                      l.onClick?.();
                      setOpen(false);
                    }}
                    className={className}
                  >
                    {icon}
                    <span>{l.label}</span>
                  </button>
                ) : (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    end={l.to === basePath || l.to === "/registrar/students"}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "text-indigo-100 hover:bg-white/10"
                      }`
                    }
                  >
                    {icon}
                    <span>{l.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className={`${schoolOs ? "mt-4 pt-3" : "mt-6 pt-4"} border-t border-indigo-700`}>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-white bg-white/10"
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
                    d="M17 16l4-4m0 0l-4-4m4 4H7"
                  />
                </svg>
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
