import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

export type PortalNavLink = {
  to: string;
  label: string;
  icon: string;
};

type PortalSidebarProps = {
  brandTitle: string;
  brandSubtitle?: string;
  basePath: string;
  links: PortalNavLink[];
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
};

export default function PortalSidebar({
  brandTitle,
  brandSubtitle = "Portal",
  basePath,
  links,
  mobileOpen,
  onMobileOpenChange,
}: PortalSidebarProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = mobileOpen ?? internalOpen;
  const setOpen = onMobileOpenChange ?? setInternalOpen;
  const navigate = useNavigate();

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } catch {
      // ignore storage errors
    }
    setOpen(false);
    navigate("/");
  };

  return (
    <>
      <aside className="hidden md:flex md:w-72 lg:w-64 flex-col bg-gradient-to-b from-indigo-600 to-indigo-800 text-white border-r border-indigo-700">
        <div className="flex flex-col h-full">
          <div className="px-6 py-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center text-white font-bold backdrop-blur">
                Y
              </div>
              <div>
                <div className="font-semibold text-white">{brandTitle}</div>
                <div className="text-xs text-indigo-200">{brandSubtitle}</div>
              </div>
            </div>

            <nav className="mt-8 space-y-1 text-sm">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === basePath}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive
                        ? "bg-white/20 text-white font-medium shadow-lg"
                        : "text-indigo-100 hover:bg-white/10"
                    }`
                  }
                >
                  <svg
                    className="w-5 h-5"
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

          <div className="mt-auto px-6 py-4 border-t border-indigo-700">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-white bg-white/10 hover:bg-white/20 transition"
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
          <div className="absolute left-0 top-0 bottom-0 w-3/4 bg-gradient-to-b from-indigo-600 to-indigo-800 p-6 overflow-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center text-white font-bold">
                  Y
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

            <nav className="mt-6 space-y-2">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === basePath}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "text-indigo-100 hover:bg-white/10"
                    }`
                  }
                >
                  <svg
                    className="w-5 h-5"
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

            <div className="mt-6 pt-4 border-t border-indigo-700">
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
