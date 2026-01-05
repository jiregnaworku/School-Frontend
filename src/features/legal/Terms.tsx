export default function Terms() {
  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-4xl mx-auto px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-6">Terms of Service</h1>
          <div className="prose prose-slate max-w-none">
            <p className="text-slate-600 mb-4">Last updated: {new Date().toLocaleDateString()}</p>
            
            <h2 className="text-xl font-semibold text-slate-800 mt-6 mb-3">Acceptance of Terms</h2>
            <p className="text-slate-700 mb-4">
              By accessing and using the YAM School Management System, you agree to be bound by these Terms of Service.
            </p>

            <h2 className="text-xl font-semibold text-slate-800 mt-6 mb-3">Authorized Use</h2>
            <p className="text-slate-700 mb-4">
              This system is intended for authorized school personnel, students, and parents/guardians only:
            </p>
            <ul className="list-disc pl-6 text-slate-700 mb-4">
              <li>Use only for legitimate educational purposes</li>
              <li>Maintain confidentiality of login credentials</li>
              <li>Do not share access with unauthorized individuals</li>
              <li>Report security concerns immediately</li>
            </ul>

            <h2 className="text-xl font-semibold text-slate-800 mt-6 mb-3">Prohibited Activities</h2>
            <p className="text-slate-700 mb-4">
              Users must not:
            </p>
            <ul className="list-disc pl-6 text-slate-700 mb-4">
              <li>Attempt to access unauthorized areas of the system</li>
              <li>Upload malicious software or harmful content</li>
              <li>Interfere with system operations or security</li>
              <li>Use the system for commercial purposes</li>
              <li>Violate any applicable laws or regulations</li>
            </ul>

            <h2 className="text-xl font-semibold text-slate-800 mt-6 mb-3">Data Responsibility</h2>
            <p className="text-slate-700 mb-4">
              Users are responsible for:
            </p>
            <ul className="list-disc pl-6 text-slate-700 mb-4">
              <li>Accuracy of information they provide</li>
              <li>Protecting sensitive student information</li>
              <li>Following school data protection policies</li>
              <li>Reporting data breaches or concerns</li>
            </ul>

            <h2 className="text-xl font-semibold text-slate-800 mt-6 mb-3">System Availability</h2>
            <p className="text-slate-700 mb-4">
              While we strive for continuous availability, the system may be temporarily unavailable for maintenance, updates, or due to technical issues.
            </p>

            <h2 className="text-xl font-semibold text-slate-800 mt-6 mb-3">Contact Information</h2>
            <p className="text-slate-700">
              For questions about these Terms of Service:<br />
              Email: support@yamschool.local<br />
              Phone: +1 (555) 123-4567
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}