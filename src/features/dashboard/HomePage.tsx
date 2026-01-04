import GraduationImg from "/src/assets/graduation.png";
import Footer from "../../components/layout/Footer";
import { Link, useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 w-full">
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-900 border-b w-full">
        <div className="w-full px-6 lg:px-8">
          <nav className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 bg-indigo-600 text-white font-bold rounded">
                Y
              </div>
              <span className="text-lg font-semibold text-white">
                YAM School Management System
              </span>
            </div>
            <div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/help")}
                  className="text-sm text-slate-200 hover:text-white"
                >
                  Help
                </button>
                <a
                  href="#contact"
                  className="text-sm text-slate-200 hover:text-white"
                >
                  Contact
                </a>
                <Link
                  to="/auth/login"
                  className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                >
                  Login
                </Link>
              </div>
            </div>
          </nav>
        </div>
      </header>
      {/* spacer for fixed header */}
      <div className="h-16" />

      {/* Hero Section */}
      <div className="relative bg-white w-full min-h-screen">
        <div
          className="absolute inset-0 bg-center bg-cover grayscale opacity-80"
          style={{ backgroundImage: `url(${GraduationImg})` }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-slate-50 opacity-20" />

        <div className="relative w-full py-24 px-6 text-center sm:py-32 lg:px-8">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 drop-shadow-lg sm:text-5xl lg:text-6xl">
            Digitalize Your School’s Daily Operations
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-800 drop-shadow-sm max-w-3xl mx-auto">
            Manage students, teachers, attendance, exams, and records in one
            secure system.
          </p>
          <div className="mt-10 flex justify-center gap-x-6">
            <Link
              to="/auth/login"
              className="rounded-md bg-indigo-600 px-6 py-3 text-lg font-semibold text-white shadow hover:bg-indigo-700"
            >
              Login to System
            </Link>
            <a
              href="#features"
              className="text-lg font-semibold leading-6 text-slate-700 hover:text-slate-900"
            >
              Learn More
            </a>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="sm:text-center">
            <h2 className="text-lg font-semibold text-gray-700">Features</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Key capabilities for daily school operations
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-xl font-semibold text-slate-900">
                Student Management
              </h3>
              <p className="mt-4 text-slate-600">
                Keep track of student records, profiles, and progress in one
                place.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-xl font-semibold text-slate-900">
                Attendance Tracking
              </h3>
              <p className="mt-4 text-slate-600">
                Mark daily attendance, view reports, and track student presence.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-xl font-semibold text-slate-900">
                Role-Based Access
              </h3>
              <p className="mt-4 text-slate-600">
                Assign roles to staff, teachers, and admins with secure
                permissions.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
