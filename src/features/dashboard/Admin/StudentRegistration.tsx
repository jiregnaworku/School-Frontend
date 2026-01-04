import { useState } from "react";
import StudentForm from "./StudentForm";
import type { StudentFormData } from "./StudentForm";

export default function StudentRegistration() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (data: StudentFormData) => {
    // Mock submit: replace with API call
    console.log("Registering student", data);
    setSubmitted(true);
  };

  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-semibold text-slate-900">
        Register New Student
      </h2>
      <p className="text-sm text-slate-500 mt-1">
        Fill out the form to add a student to the system.
      </p>

      {submitted ? (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded">
          <div className="text-green-700 font-medium">
            Student registered successfully (mock).
          </div>
          <div className="text-sm text-slate-600 mt-1">
            Check the Students list to confirm entry.
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-4 bg-white p-6 rounded-2xl shadow border border-slate-100">
          <StudentForm onSubmit={handleSubmit} />
        </div>
      )}
    </div>
  );
}
