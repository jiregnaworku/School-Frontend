export default function Privacy() {
  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-4xl mx-auto px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-6">Privacy Policy</h1>
          <div className="prose prose-slate max-w-none">
            <p className="text-slate-600 mb-4">Last updated: {new Date().toLocaleDateString()}</p>
            
            <h2 className="text-xl font-semibold text-slate-800 mt-6 mb-3">Information We Collect</h2>
            <p className="text-slate-700 mb-4">
              YAM School Management System collects information necessary for educational administration including:
            </p>
            <ul className="list-disc pl-6 text-slate-700 mb-4">
              <li>Student personal information (name, date of birth, contact details)</li>
              <li>Guardian/parent contact information</li>
              <li>Academic records and attendance data</li>
              <li>Teacher and staff professional information</li>
              <li>System usage logs for security purposes</li>
            </ul>

            <h2 className="text-xl font-semibold text-slate-800 mt-6 mb-3">How We Use Information</h2>
            <p className="text-slate-700 mb-4">
              We use collected information solely for educational purposes:
            </p>
            <ul className="list-disc pl-6 text-slate-700 mb-4">
              <li>Managing student enrollment and academic records</li>
              <li>Facilitating communication between school and families</li>
              <li>Tracking attendance and academic progress</li>
              <li>Generating reports for educational administration</li>
              <li>Ensuring system security and proper access control</li>
            </ul>

            <h2 className="text-xl font-semibold text-slate-800 mt-6 mb-3">Contact Us</h2>
            <p className="text-slate-700">
              Email: privacy@yamschool.local<br />
              Phone: +1 (555) 123-4567
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}