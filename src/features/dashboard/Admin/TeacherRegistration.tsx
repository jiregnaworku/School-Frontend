import { useState, type FormEvent, type ChangeEvent } from "react";
import { teachersAPI } from "../../../services/api";

export type TeacherData = {
  staffId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  fullName?: string;
  dob?: string;
  gender?: string;
  email?: string;
  phone?: string;
  address?: string;
  nationality?: string;
  qualifications?: string;
  subjects?: string;
  hireDate?: string;
  employmentType?: string;
  department?: string;
  photo?: string;
  documents?: { id: string; name: string; fileName?: string }[];
};

type Props = {
  onCreate?: (data: TeacherData) => void;
};

export default function TeacherRegistration({ onCreate }: Props) {
  const [form, setForm] = useState<TeacherData>({
    staffId: `T${Date.now()}`,
    firstName: "",
    middleName: "",
    lastName: "",
    fullName: "",
    dob: "",
    gender: "",
    email: "",
    phone: "",
    address: "",
    nationality: "",
    qualifications: "",
    subjects: "",
    hireDate: "",
    employmentType: "",
    department: "",
    photo: undefined,
    documents: [],
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const update = (k: keyof TeacherData, v: unknown) =>
    setForm((p) => ({ ...p, [k]: v }));

  const handleFile = (
    e: ChangeEvent<HTMLInputElement>,
    key?: keyof TeacherData
  ) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const name = f.name;
    if (key === "photo") update("photo", name);
  };

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await teachersAPI.create(form);
      setSuccess(true);
      onCreate?.(form);
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to create teacher");
    } finally {
      setSaving(false);
    }
  };

  const inputBase =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm " +
    "placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30";

  const labelBase = "text-sm font-medium text-slate-700";

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">
            Teacher Registration
          </h2>
          <p className="text-sm text-slate-500">
            Enter complete and accurate teacher information
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-2xl bg-white p-8 shadow-lg ring-1 ring-slate-200"
      >
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded">
            <div className="text-red-700 font-medium">Error</div>
            <div className="text-sm text-red-600 mt-1">{error}</div>
          </div>
        )}
        
        {success && (
          <div className="p-4 bg-green-50 border border-green-200 rounded">
            <div className="text-green-700 font-medium">Success!</div>
            <div className="text-sm text-green-600 mt-1">Teacher created successfully.</div>
          </div>
        )}
        {/* Identity Section */}
        <section className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-800 border-b pb-2">
            Personal Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className={labelBase}>Staff ID</label>
              <input
                value={form.staffId}
                readOnly
                className={`${inputBase} bg-slate-100 cursor-not-allowed`}
              />
            </div>

            <div>
              <label className={labelBase}>First Name</label>
              <input
                value={form.firstName}
                onChange={(e) => update("firstName", e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className={labelBase}>Middle Name</label>
              <input
                value={form.middleName}
                onChange={(e) => update("middleName", e.target.value)}
                className={inputBase}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className={labelBase}>Last Name</label>
              <input
                value={form.lastName}
                onChange={(e) => update("lastName", e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className={labelBase}>Email</label>
              <input
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className={labelBase}>Phone</label>
              <input
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                className={inputBase}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelBase}>Date of Birth</label>
              <input
                type="date"
                value={form.dob}
                onChange={(e) => update("dob", e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className={labelBase}>Gender</label>
              <select
                value={form.gender}
                onChange={(e) => update("gender", e.target.value)}
                className={inputBase}
              >
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>
          </div>
        </section>

        {/* Professional Section */}
        <section className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-800 border-b pb-2">
            Professional Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelBase}>Department</label>
              <input
                value={form.department}
                onChange={(e) => update("department", e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className={labelBase}>Subjects (comma separated)</label>
              <input
                value={form.subjects}
                onChange={(e) => update("subjects", e.target.value)}
                className={inputBase}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className={labelBase}>Employment Type</label>
              <select
                value={form.employmentType}
                onChange={(e) => update("employmentType", e.target.value)}
                className={inputBase}
              >
                <option value="">Select</option>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
              </select>
            </div>

            <div>
              <label className={labelBase}>Hire Date</label>
              <input
                type="date"
                value={form.hireDate}
                onChange={(e) => update("hireDate", e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className={labelBase}>Nationality</label>
              <input
                value={form.nationality}
                onChange={(e) => update("nationality", e.target.value)}
                className={inputBase}
              />
            </div>
          </div>

          <div>
            <label className={labelBase}>Qualifications (summary)</label>
            <textarea
              rows={4}
              value={form.qualifications}
              onChange={(e) => update("qualifications", e.target.value)}
              className={inputBase}
            />
          </div>
        </section>

        {/* Address & Photo */}
        <section className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-800 border-b pb-2">
            Additional Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelBase}>Address</label>
              <input
                value={form.address}
                onChange={(e) => update("address", e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className={labelBase}>Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFile(e, "photo")}
                className="mt-2 block w-full text-sm text-slate-600
                  file:mr-4 file:rounded-lg file:border-0
                  file:bg-indigo-50 file:px-4 file:py-2
                  file:text-sm file:font-medium
                  file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center rounded-xl bg-indigo-600 px-6 py-2.5
              text-sm font-semibold text-white shadow-md
              hover:bg-indigo-700 focus:outline-none focus:ring-2
              focus:ring-indigo-500/40 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Create Teacher"}
          </button>
        </div>
      </form>
    </div>
  );
}
