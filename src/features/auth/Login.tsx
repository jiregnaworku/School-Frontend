import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState<string>("teacher");
  const [idNo, setIdNo] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock users for role-based login (idNo, password, role)
  const mockUsers = [
    { id: "A001", password: "adminpass", role: "admin" },
    { id: "T100", password: "teachpass", role: "teacher" },
    { id: "S200", password: "staffpass", role: "staff" },
    { id: "O300", password: "otherpass", role: "other" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!idNo || !password) {
      setError("Please enter your ID and password.");
      return;
    }

    setLoading(true);
    // simple mock authentication
    await new Promise((r) => setTimeout(r, 300));
    const user = mockUsers.find(
      (u) => u.id === idNo && u.password === password
    );
    if (!user) {
      setError("Invalid ID or password.");
      setLoading(false);
      return;
    }

    if (user.role !== role) {
      setError(`Selected role does not match account role (${user.role}).`);
      setLoading(false);
      return;
    }

    // On success, redirect to role-specific dashboard
    if (user.role === "admin") navigate("/admin");
    else if (user.role === "teacher") navigate("/teacher");
    else if (user.role === "staff") navigate("/staff");
    else navigate("/");
    setLoading(false);
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 py-12">
      <div className="max-w-4xl w-full mx-4 grid grid-cols-1 md:grid-cols-2 bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Left - Branding */}
        <div className="hidden md:flex flex-col justify-center p-10 bg-gradient-to-b from-indigo-600 to-slate-800 text-white gap-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded bg-white/10 flex items-center justify-center font-bold">
              Y
            </div>
            <div>
              <h2 className="text-2xl font-semibold">YAM Staff Portal</h2>
              <p className="text-sm text-white/90">
                Secure access for teachers, administrators and staff.
              </p>
            </div>
          </div>

          <div className="mt-4 text-sm text-white/90">
            Use your staff ID number and password to sign in. Select the role
            that best describes your access level so we can route you correctly.
          </div>

          <div className="mt-auto">
            <div className="text-xs text-white/80">Need help?</div>
            <div className="text-sm text-white/90">
              Contact operations at Jiregna@yamschool.local
            </div>
          </div>
        </div>

        {/* Right - Form */}
        <div className="p-8 md:p-10">
          <h3 className="text-xl font-semibold text-slate-700">
            Sign in to your account
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Staff ID and password required
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="role"
                className="block text-sm font-medium text-slate-700"
              >
                Role
              </label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1 block w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="teacher">Teacher</option>
                <option value="admin">Administrator</option>
                <option value="staff">Staff</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="idNo"
                className="block text-sm font-medium text-slate-700"
              >
                Staff ID
              </label>
              <input
                id="idNo"
                name="idNo"
                inputMode="numeric"
                placeholder="Enter your staff ID"
                value={idNo}
                onChange={(e) => setIdNo(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-md shadow-sm bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full px-3 py-2 pr-10 border border-slate-200 rounded-md shadow-sm bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent"
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="h-4 w-4 text-indigo-600" />
                <span className="text-slate-600">Remember me</span>
              </label>
              <a href="#" className="text-sm text-indigo-600 hover:underline">
                Forgot password?
              </a>
            </div>

            {error && <div className="text-sm text-red-600">{error}</div>}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
              >
                {loading ? "Signing in..." : `Sign in as ${role}`}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
            Need an account? Contact your administrator to create staff access.
          </div>
        </div>
      </div>
    </main>
  );
}
