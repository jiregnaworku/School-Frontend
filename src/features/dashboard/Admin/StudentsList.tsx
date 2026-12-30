import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import StudentForm from "./StudentForm";
import type { StudentFormData } from "./StudentForm";
import BulkImport from "../Registrar/BulkImport";
import { studentsAPI } from "../../../services/api";
import { useAuth } from "../../../services/auth.guard";

type StudentRecord = StudentFormData & { _id?: string };

export default function StudentsList() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const canDeleteStudents = user?.role !== "registrar";
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [open, setOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(
    null
  );
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await studentsAPI.getAll();
      setStudents(data);
    } catch (err: unknown) {
      const asAxiosLike = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(
        asAxiosLike?.response?.data?.message ||
          asAxiosLike?.message ||
          "Failed to fetch students"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (searchParams.get("register") === "1") {
      setCreateError(null);
      setOpen(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (searchParams.get("bulkImport") === "1") {
      setBulkImportOpen(true);
    }
  }, [searchParams]);

  const closeCreateModal = () => {
    setOpen(false);
    setCreateError(null);
    if (searchParams.has("register")) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("register");
      setSearchParams(nextParams, { replace: true });
    }
  };

  const closeBulkImportModal = useCallback(() => {
    setBulkImportOpen(false);
    if (searchParams.has("bulkImport")) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("bulkImport");
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleCreate = async (data: StudentRecord) => {
    try {
      await studentsAPI.create(data);
      closeCreateModal();
      await fetchStudents();
    } catch (err: unknown) {
      const asAxiosLike = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setCreateError(
        asAxiosLike?.response?.data?.message ||
          asAxiosLike?.message ||
          "Failed to create student"
      );
    }
  };

  const handleUpdate = async (data: StudentRecord) => {
    if (!selectedStudent?._id) {
      setError("Missing student id (_id) for update");
      return;
    }
    try {
      setSavingEdit(true);
      if (user?.role === "registrar") {
        const studentDetails = { ...data };
        delete studentDetails.feeCategory;
        delete studentDetails.registrationFee;
        delete studentDetails.tuitionFee;
        delete studentDetails.paymentStatus;
        await studentsAPI.update(selectedStudent._id, studentDetails);
      } else {
        await studentsAPI.update(selectedStudent._id, data);
      }
      setEditOpen(false);
      setSelectedStudent(null);
      await fetchStudents();
    } catch (err: unknown) {
      const asAxiosLike = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(
        asAxiosLike?.response?.data?.message ||
          asAxiosLike?.message ||
          "Failed to update student"
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedStudent?._id) {
      setError("Missing student id (_id) for delete");
      return;
    }

    const ok = window.confirm(
      `Delete student ${selectedStudent.fullName} (${selectedStudent.studentId})?`
    );
    if (!ok) return;

    try {
      setDeleting(true);
      await studentsAPI.remove(selectedStudent._id);
      setSelectedStudent(null);
      await fetchStudents();
    } catch (err: unknown) {
      const asAxiosLike = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(
        asAxiosLike?.response?.data?.message ||
          asAxiosLike?.message ||
          "Failed to delete student"
      );
    } finally {
      setDeleting(false);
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

        <div className="flex flex-wrap items-center gap-2">
          {user?.role === "registrar" && (
            <button
              type="button"
              onClick={() => setBulkImportOpen(true)}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              Bulk Import
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setCreateError(null);
              setOpen(true);
            }}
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
                    <td className="py-2">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
                          {st.photoUrl ? (
                            <img
                              src={st.photoUrl}
                              alt={st.fullName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-[10px] text-slate-500">
                              N/A
                            </span>
                          )}
                        </div>
                        <span>{st.fullName}</span>
                      </div>
                    </td>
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
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setSelectedStudent(null)}
          />
          <div className="absolute left-1/2 top-1/2 w-11/12 max-w-3xl -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-2xl shadow-lg max-h-[80vh] overflow-auto text-slate-900">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Student Profile
                </h3>
                {!selectedStudent._id && (
                  <div className="text-xs text-red-600 mt-1">
                    Warning: student _id missing; edit/delete disabled.
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!selectedStudent._id}
                  onClick={() => setEditOpen(true)}
                  className="px-3 py-2 text-sm rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Edit
                </button>
                {canDeleteStudents && (
                  <button
                    type="button"
                    disabled={!selectedStudent._id || deleting}
                    onClick={handleDelete}
                    className="px-3 py-2 text-sm rounded-md bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {deleting ? "Deleting..." : "Delete"}
                  </button>
                )}
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="p-2 text-slate-500 hover:text-slate-700"
                  aria-label="Close"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div className="space-y-6 text-slate-800">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
                  {selectedStudent.photoUrl ? (
                    <img
                      src={selectedStudent.photoUrl}
                      alt={selectedStudent.fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-slate-500">No photo</span>
                  )}
                </div>
                <div>
                  <div className="text-base font-semibold text-slate-900">
                    {selectedStudent.fullName}
                  </div>
                  <div className="text-sm text-slate-600">
                    {selectedStudent.studentId}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-medium">Student ID:</span>{" "}
                  {selectedStudent.studentId}
                </div>
                <div>
                  <span className="font-medium">Full Name:</span>{" "}
                  {selectedStudent.fullName}
                </div>
                <div>
                  <span className="font-medium">Gender:</span>{" "}
                  {selectedStudent.gender}
                </div>
                <div>
                  <span className="font-medium">Age:</span>{" "}
                  {selectedStudent.age || "-"}
                </div>
                <div>
                  <span className="font-medium">DOB:</span>{" "}
                  {selectedStudent.dob}
                </div>
                <div>
                  <span className="font-medium">Nationality:</span>{" "}
                  {selectedStudent.nationality || "-"}
                </div>
                <div>
                  <span className="font-medium">Grade:</span>{" "}
                  {selectedStudent.grade || "-"}
                </div>
                <div>
                  <span className="font-medium">Academic Year:</span>{" "}
                  {selectedStudent.academicYear || "-"}
                </div>
                <div>
                  <span className="font-medium">Admission Type:</span>{" "}
                  {selectedStudent.admissionType || "-"}
                </div>
                <div>
                  <span className="font-medium">Admission Date:</span>{" "}
                  {selectedStudent.admissionDate || "-"}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2 text-slate-900">Address</h4>
                <div className="grid grid-cols-3 gap-4 text-sm text-slate-700">
                  <div>Region: {selectedStudent.region || "-"}</div>
                  <div>City: {selectedStudent.city || "-"}</div>
                  <div>Kebele: {selectedStudent.kebele || "-"}</div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2 text-slate-900">Guardians</h4>
                {selectedStudent.guardians?.map((g) => (
                  <div
                    key={g.id}
                    className="border border-slate-200 bg-slate-50/60 rounded-lg p-3 mb-2 text-slate-800"
                  >
                    <div className="grid grid-cols-3 gap-4 text-sm text-slate-700">
                      <div>Name: {g.fullName}</div>
                      <div>Relationship: {g.relationship}</div>
                      <div>Phone: {g.phone}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <h4 className="font-medium mb-2 text-slate-900">
                  Academic Background
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm text-slate-700">
                  <div>
                    Previous School: {selectedStudent.previousSchool || "-"}
                  </div>
                  <div>
                    Previous Grade: {selectedStudent.previousGrade || "-"}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2 text-slate-900">
                  Financial Information
                </h4>
                <div className="grid grid-cols-3 gap-4 text-sm text-slate-700">
                  <div>Fee Category: {selectedStudent.feeCategory || "-"}</div>
                  <div>Tuition Fee: {selectedStudent.tuitionFee || "-"}</div>
                  <div>
                    Payment Status: {selectedStudent.paymentStatus || "-"}
                  </div>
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
            onClick={closeCreateModal}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-registration-title"
            className="absolute left-1/2 top-1/2 max-h-[90vh] w-11/12 max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-6 text-slate-900 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <h3 id="student-registration-title" className="text-lg font-medium text-slate-900">
                Register New Student
              </h3>
              <button
                type="button"
                onClick={closeCreateModal}
                className="p-2 text-slate-500"
                aria-label="Close student registration"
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
              {createError && (
                <div role="alert" className="mb-4 rounded border border-red-200 bg-red-50 p-4">
                  <div className="font-medium text-red-700">Error</div>
                  <div className="mt-1 text-sm text-red-600">{createError}</div>
                </div>
              )}
              <StudentForm
                onSubmit={handleCreate}
                submitLabel="Create Student"
              />
            </div>
          </div>
        </div>
      )}

      {bulkImportOpen && (
        <BulkImport
          onClose={closeBulkImportModal}
          onImported={() => void fetchStudents()}
        />
      )}

      {editOpen && selectedStudent && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setEditOpen(false)}
          />
          <div className="absolute left-1/2 top-1/2 w-11/12 max-w-3xl -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-2xl shadow-lg text-slate-900 max-h-[80vh] overflow-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-slate-900">
                Edit Student
              </h3>
              <button
                onClick={() => setEditOpen(false)}
                className="p-2 text-slate-500"
                aria-label="Close"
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
                initial={selectedStudent}
                onSubmit={handleUpdate}
                submitLabel={savingEdit ? "Saving..." : "Update Student"}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
