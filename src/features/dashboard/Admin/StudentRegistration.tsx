import { useState } from "react";
import StudentForm from "./StudentForm";
import type { StudentFormData } from "./StudentForm";
import { studentsAPI } from "../../../services/api";

export default function StudentRegistration() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: StudentFormData) => {
    try {
      setError(null);
      await studentsAPI.create(data);
      setSubmitted(true);
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to register student");
    }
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
            Student registered successfully!
          </div>
          <div className="text-sm text-slate-600 mt-1">
            Check the Students list to confirm entry.
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-4 bg-white p-6 rounded-2xl shadow border border-slate-100">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded">
              <div className="text-red-700 font-medium">Error</div>
              <div className="text-sm text-red-600 mt-1">{error}</div>
            </div>
          )}
          <StudentForm onSubmit={handleSubmit} />
        </div>
      )}
    </div>
  );
}
