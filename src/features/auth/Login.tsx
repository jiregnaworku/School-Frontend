import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authAPI } from "../../services/api";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [staffId, setStaffId] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!staffId || !password) {
      setError("Please enter your ID and password.");
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.login({ staffId, password });

      // Store token and user data
      localStorage.setItem("token", response.access_token);
      localStorage.setItem("user", JSON.stringify(response.user));

      // Navigate based on user's actual role
      if (response.user.role === "admin") navigate("/admin");
      else if (response.user.role === "teacher") navigate("/teacher");
      else if (response.user.role === "registrar") navigate("/registrar");
      else if (response.user.role === "accountant") navigate("/accountant");
      else navigate("/");
    } catch (error: unknown) {
      const apiError = error as { response?: { data?: { message?: string } } };
      setError(apiError.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="school-login">
      <section className="school-login__welcome" aria-label="SchoolOS">
        <div className="school-login__welcome-content">
          <div className="school-login__brand">
            <div className="school-login__brand-mark" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none">
                <path d="M5 18.5 24 8l19 10.5v3L24 32 5 21.5v-3Z" fill="currentColor" />
                <path d="M12 25v8.5c6.8 5.2 17.2 5.2 24 0V25l-12 6.7L12 25Z" fill="currentColor" />
                <path d="M42 20v12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>
            <span>SchoolOS</span>
          </div>

          <div className="school-login__intro">
            <span className="school-login__eyebrow">WELCOME TO YOUR SCHOOL</span>
            <h1>Learning starts with a brighter future.</h1>
            <p>
              One secure place for your school community to connect, learn, and
              grow together.
            </p>
          </div>

          <div className="school-login__features">
            <div className="school-login__feature">
              <span className="school-login__feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                  <path d="M8 7h8M8 11h8" />
                </svg>
              </span>
              <span>
                <strong>Everything in one place</strong>
                <small>School tools, made simple.</small>
              </span>
            </div>
            <div className="school-login__feature">
              <span className="school-login__feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
              <span>
                <strong>Safe and secure</strong>
                <small>Your school account is protected.</small>
              </span>
            </div>
          </div>
        </div>
        <div className="school-login__welcome-footer">
          <span>Empowering education, every day.</span>
          <span>© {new Date().getFullYear()} SchoolOS</span>
        </div>
      </section>

      <section className="school-login__form-side">
        <div className="school-login__form-wrap">
          <div className="school-login__mobile-brand">
            <span className="school-login__mobile-mark" aria-hidden="true">S</span>
            <span>SchoolOS</span>
          </div>
          <div className="school-login__heading">
            <span className="school-login__eyebrow">YOUR SCHOOL, CONNECTED</span>
            <h2>Welcome back</h2>
            <p>Sign in to continue to your account.</p>
          </div>

          <form onSubmit={handleSubmit} className="school-login__form">
            <div className="school-login__field">
              <label htmlFor="staffId">Staff ID</label>
              <div className="school-login__input-wrap">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <input
                  id="staffId"
                  name="staffId"
                  inputMode="text"
                  autoComplete="username"
                  placeholder="Enter your staff ID"
                  value={staffId}
                  onChange={(e) => setStaffId(e.target.value)}
                />
              </div>
            </div>

            <div className="school-login__field">
              <label htmlFor="password">Password</label>
              <div className="school-login__input-wrap">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="school-login__password-toggle"
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                      <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c4.5 0 8.3 2.9 9.5 7a10.5 10.5 0 0 1-3.1 4.7M6.2 6.2A10.6 10.6 0 0 0 2.5 12c.5 1.7 1.5 3.2 2.8 4.4A9.9 9.9 0 0 0 12 19" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="school-login__options">
              <label className="school-login__remember">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            {error && (
              <div className="school-login__error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="school-login__submit"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && (
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14m-7-7 7 7-7 7" />
                </svg>
              )}
            </button>
          </form>

          <div className="school-login__support">
            <span>Need an account?</span>{" "}
            Contact your school administrator.
          </div>
          <div className="school-login__secure-note">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            Secure access to your school portal
          </div>
        </div>
      </section>
    </main>
  );
}
