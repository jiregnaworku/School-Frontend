import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import PortalSidebar, { type PortalNavLink } from "./PortalSidebar";
import { useAuth } from "../../services/auth.guard";

type PortalLayoutProps = {
  brandTitle: string;
  headerTitle: string;
  fallbackName: string;
  basePath: string;
  links: PortalNavLink[];
  schoolOs?: boolean;
  headerActions?: ReactNode;
};

export default function PortalLayout({
  brandTitle,
  headerTitle,
  fallbackName,
  basePath,
  links,
  schoolOs = false,
  headerActions,
}: PortalLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { pathname } = useLocation();
  const { user } = useAuth();
  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || fallbackName
    : fallbackName;
  const initial = displayName.charAt(0).toUpperCase() || fallbackName.charAt(0).toUpperCase();
  const activeLink = links
    .filter((link) => !link.onClick && (pathname === link.to || pathname.startsWith(`${link.to}/`)))
    .sort((left, right) => right.to.length - left.to.length)[0];
  const pageTitle = activeLink?.label || headerTitle;

  return (
    <div className={`${schoolOs ? "registrar-fixed-shell " : ""}dashboard-shell h-screen overflow-hidden flex ${schoolOs ? "bg-[#F5F7FA]" : "bg-slate-50"}`}>
      <PortalSidebar
        brandTitle={brandTitle}
        basePath={basePath}
        links={links}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
        collapsed={sidebarCollapsed}
        onCollapsedChange={setSidebarCollapsed}
        schoolOs={schoolOs}
      />

      <div className={`${schoolOs ? "registrar-fixed-content " : ""}dashboard-content flex h-full min-h-0 flex-1 flex-col overflow-hidden`}>
        <header className={`shrink-0 bg-white border-b ${schoolOs ? "border-slate-200 shadow-sm" : "shadow-sm"}`}>
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth < 768) setMobileOpen(true);
                  else setSidebarCollapsed((collapsed) => !collapsed);
                }}
                className="p-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600"
                aria-label="Toggle navigation"
              >
                <svg
                  className="w-5 h-5 text-slate-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  {schoolOs ? (
                    <>
                      <path
                        className="hidden md:block"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={sidebarCollapsed ? "M4 6h16M4 12h16M4 18h16" : "M6 18L18 6M6 6l12 12"}
                      />
                      <path
                        className="md:hidden"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={mobileOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
                      />
                    </>
                  ) : (
                    <path
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
              <div className="text-lg font-semibold text-slate-800">
                {pageTitle}
              </div>
            </div>

            <div className="flex items-center gap-4">
              {headerActions}
              {schoolOs && (
                <div className="hidden sm:flex items-center text-slate-500" aria-label="Notifications">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 00-4-5.7V5a2 2 0 10-4 0v.3A6 6 0 006 11v3.2a2 2 0 01-.6 1.4L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
              )}
              <div className="relative flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  {initial}
                </div>
                <button
                  type="button"
                  className="text-sm text-left"
                  onClick={() => schoolOs && setProfileOpen((open) => !open)}
                  aria-expanded={profileOpen}
                >
                  <div className="font-medium text-slate-800">{displayName}</div>
                  {user?.staffId && (
                    <div className="text-xs text-slate-500">{user.staffId}</div>
                  )}
                </button>
                {schoolOs && profileOpen && (
                  <div className="absolute right-4 top-16 z-30 w-56 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                    <div className="px-2 py-1 text-xs text-slate-500">{user?.email}</div>
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.removeItem("token");
                        localStorage.removeItem("user");
                        window.location.href = "/login";
                      }}
                      className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className={`${schoolOs ? "registrar-scroll-content " : ""}dashboard-scroll-content min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6`}>
          <div className={`mx-auto ${schoolOs ? "max-w-[1600px]" : ""}`}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
