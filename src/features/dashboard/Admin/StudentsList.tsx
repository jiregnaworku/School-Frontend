import { useState, useEffect } from "react";
import StudentForm from "./StudentForm";
import type { StudentFormData } from "./StudentForm";
import { studentsAPI } from "../../../services/api";

export default function StudentsList() {
  const [students, setStudents] = useState<StudentFormData[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentFormData | null>(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await studentsAPI.getAll();
      setStudents(data);
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleCreate = async (data: StudentFormData) => {
    try {
      await studentsAPI.create(data);
      setOpen(false);
      fetchStudents(); // Refresh the list
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to create student");
    }
  };

  return (
    <div>
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Students</h2>
          <p className="text-sm text-slate-500 mt-1">
            List of enrolled students.
          </p>
        </div>

        <div>
          <button
            onClick={() => setOpen(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md"
          >
            Register New Student
          </button>
        </div>
      </div>

      <div className="mt-6">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded">
            <div className="text-red-700 font-medium">Error</div>
            <div className="text-sm text-red-600 mt-1">{error}</div>
          </div>
        )}
        
        {loading ? (
          <div className="bg-white p-6 rounded-2xl shadow border border-slate-100">
            <div className="text-sm text-slate-500">Loading students...</div>
          </div>
        ) : students.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl shadow border border-slate-100">
            <div className="text-sm text-slate-500">
              No students yet. Click "Register New Student" to add one.
            </div>
          </div>
        ) : (
          <div className="bg-white p-4 rounded-2xl shadow border border-slate-100">
            <table className="w-full text-sm">
              <thead className="text-slate-500 text-left">
                <tr>
                  <th className="pb-2">Student ID</th>
                  <th className="pb-2">Name</th>
                  <th className="pb-2">Grade</th>
                  <th className="pb-2">Gender</th>
                  <th className="pb-2">Age</th>
                </tr>
              </thead>
              <tbody className="text-slate-700">
                {students.map((st) => (
                  <tr 
                    key={st.studentId} 
                    className="border-t hover:bg-slate-50 cursor-pointer"
                    onClick={() => setSelectedStudent(st)}
                  >
                    <td className="py-2">{st.studentId}</td>
                    <td className="py-2">{st.fullName}</td>
                    <td className="py-2">{st.grade || "-"}</td>
                    <td className="py-2">{st.gender}</td>
                    <td className="py-2">{st.age || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      {/* Student Profile Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSelectedStudent(null)} />
          <div className="absolute left-1/2 top-1/2 w-11/12 max-w-3xl -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-2xl shadow-lg max-h-[80vh] overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">Student Profile</h3>
              <button onClick={() => setSelectedStudent(null)} className="p-2 text-slate-500 hover:text-slate-700">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="font-medium">Student ID:</span> {selectedStudent.studentId}</div>
                <div><span className="font-medium">Full Name:</span> {selectedStudent.fullName}</div>
                <div><span className="font-medium">Gender:</span> {selectedStudent.gender}</div>
                <div><span className="font-medium">Age:</span> {selectedStudent.age || "-"}</div>
                <div><span className="font-medium">DOB:</span> {selectedStudent.dob}</div>
                <div><span className="font-medium">Nationality:</span> {selectedStudent.nationality || "-"}</div>
                <div><span className="font-medium">Grade:</span> {selectedStudent.grade || "-"}</div>
                <div><span className="font-medium">Academic Year:</span> {selectedStudent.academicYear || "-"}</div>
                <div><span className="font-medium">Admission Type:</span> {selectedStudent.admissionType || "-"}</div>
                <div><span className="font-medium">Admission Date:</span> {selectedStudent.admissionDate || "-"}</div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Address</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>Region: {selectedStudent.region || "-"}</div>
                  <div>City: {selectedStudent.city || "-"}</div>
                  <div>Kebele: {selectedStudent.kebele || "-"}</div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Guardians</h4>
                {selectedStudent.guardians?.map((g, idx) => (
                  <div key={g.id} className="border rounded p-3 mb-2">
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>Name: {g.fullName}</div>
                      <div>Relationship: {g.relationship}</div>
                      <div>Phone: {g.phone}</div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Academic Background</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>Previous School: {selectedStudent.previousSchool || "-"}</div>
                  <div>Previous Grade: {selectedStudent.previousGrade || "-"}</div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Financial Information</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>Fee Category: {selectedStudent.feeCategory || "-"}</div>
                  <div>Tuition Fee: {selectedStudent.tuitionFee || "-"}</div>
                  <div>Payment Status: {selectedStudent.paymentStatus || "-"}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-1/2 top-1/2 w-11/12 max-w-3xl -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Register New Student</h3>
              <button
                onClick={() => setOpen(false)}
                className="p-2 text-slate-500"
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="mt-4">
              <StudentForm
                onSubmit={handleCreate}
                submitLabel="Create Student"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
