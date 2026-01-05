export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-200 py-12">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-indigo-600 rounded flex items-center justify-center font-bold">
                Y
              </div>
              <div>
                <div className="text-lg font-semibold">
                  YAM School Management
                </div>
                <div className="text-sm text-slate-400">
                  Internal School Operations
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-400">
              Secure, role-based system for administrators, teachers and staff.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <a href="/auth/login" className="hover:underline">
                  Login
                </a>
              </li>
              <li>
                <a href="#features" className="hover:underline">
                  Features
                </a>
              </li>
              <li>
                <a href="#" className="hover:underline">
                  Support
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:underline">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-3">
              Contact
            </h4>
            <address className="not-italic text-sm text-slate-400">
              YAM School Management System
              <br />
              Anger Gute,Oromia,Ethiopia
              <br />
              Phone:{" "}
              <a href="tel:+251912345678" className="hover:underline">
                +251 912 345 678
              </a>
              <br />
              Email:{" "}
              <a
                href="mailto:jiregna@yamschool.local"
                className="hover:underline"
              >
                jiregna@yamschool.local
              </a>
            </address>
            <div className="mt-4 text-sm text-slate-400">Version v0.1.0</div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-8 pt-6 text-sm text-slate-500 flex items-center justify-between">
          <div>© {new Date().getFullYear()} YAM School Management System</div>
          <div className="space-x-4">
            <a href="/privacy" className="hover:underline">
              Privacy
            </a>
            <a href="/terms" className="hover:underline">
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
