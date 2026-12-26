import { useState } from "react";
import { Outlet } from "react-router-dom";
import PortalSidebar, { type PortalNavLink } from "./PortalSidebar";
import { useAuth } from "../../services/auth.guard";

type PortalLayoutProps = {
  brandTitle: string;
  headerTitle: string;
  fallbackName: string;
  basePath: string;
  links: PortalNavLink[];
};

export default function PortalLayout({
  brandTitle,
  headerTitle,
  fallbackName,
  basePath,
  links,
}: PortalLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || fallbackName
    : fallbackName;
  const initial = displayName.charAt(0).toUpperCase() || fallbackName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen flex bg-slate-50">
      <PortalSidebar
        brandTitle={brandTitle}
        basePath={basePath}
        links={links}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
      />

      <div className="flex-1 min-w-0">
        <header className="bg-white border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="md:hidden p-2 rounded bg-slate-100 hover:bg-slate-200"
                aria-label="Open navigation menu"
              >
                <svg
                  className="w-5 h-5 text-slate-600"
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
              <div className="text-lg font-semibold text-slate-800">
                {headerTitle}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  {initial}
                </div>
                <div className="text-sm">
                  <div className="font-medium text-slate-800">{displayName}</div>
                  {user?.staffId && (
                    <div className="text-xs text-slate-500">{user.staffId}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
