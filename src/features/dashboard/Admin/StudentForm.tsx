import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { uploadsAPI } from "../../../services/api";
import { useAuth } from "../../../services/auth.guard";

export type Guardian = {
  id: string;
  fullName: string;
  relationship: string;
  phone: string;
  altPhone?: string;
  email?: string;
  nationalId?: string;
  occupation?: string;
  employer?: string;
};

export type DocumentItem = {
  id: string;
  name: string;
  fileName?: string;
};

export type StudentFormData = {
  parentContact: ReactNode;
  admissionNo: string;
  _id?: string;
  studentId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  fullName: string;
  dob: string;
  age?: number;
  gender: string;
  nationality?: string;
  placeOfBirth?: string;
  motherTongue?: string;
  religion?: string;
  photoFileName?: string;
  photoUrl?: string;
  photoPublicId?: string;
  faydaId?: string;

  academicYear?: string;
  branch?: string;
  educationLevel?: string;
  programType?: string;
  grade?: string;
  section?: string;
  admissionType?: string;
  enrollmentStatus?: string;
  admissionDate?: string;
  previousSchool?: string;
  transferCertFileName?: string;

  guardians: Guardian[];

  country?: string;
  region?: string;
  city?: string;
  subCity?: string;
  woreda?: string;
  kebele?: string;
  houseNumber?: string;
  landmark?: string;

  previousGrade?: string;
  previousYear?: string;
  averageScore?: string;
  reportCardFileName?: string;

  documents: DocumentItem[];

  feeCategory?: string;
  registrationFee?: string;
  tuitionFee?: string;
  paymentStatus?: string;
};

type Props = {
  initial?: Partial<StudentFormData>;
  onSubmit: (data: StudentFormData) => Promise<void> | void;
  submitLabel?: string;
};

function newId(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

export default function StudentForm({
  initial = {},
  onSubmit,
  submitLabel = "Register Student",
}: Props) {
  const { user } = useAuth();
  const isRegistrar = user?.role === "registrar";
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const empty: StudentFormData = {
    studentId: initial.studentId || `STU${Date.now()}`,
    firstName: initial.firstName || "",
    middleName: initial.middleName || "",
    lastName: initial.lastName || "",
    fullName: initial.fullName || "",
    dob: initial.dob || "",
    age: initial.age,
    gender: initial.gender || "",
    nationality: initial.nationality || "Ethiopia",
    placeOfBirth: initial.placeOfBirth || "",
    motherTongue: initial.motherTongue || "",
    religion: initial.religion || "",
    photoFileName: initial.photoFileName,
    photoUrl: initial.photoUrl,
    photoPublicId: initial.photoPublicId,
    faydaId: initial.faydaId,

    academicYear: initial.academicYear || "",
    branch: initial.branch || "",
    educationLevel: initial.educationLevel || "",
    programType: initial.programType || "",
    grade: initial.grade || "",
    section: initial.section || "",
    admissionType: initial.admissionType || "New",
    enrollmentStatus: initial.enrollmentStatus || "Pending",
    admissionDate: initial.admissionDate || "",
    previousSchool: initial.previousSchool || "",
    transferCertFileName: initial.transferCertFileName,

    guardians: initial.guardians || [
      { id: newId("g"), fullName: "", relationship: "", phone: "" },
    ],

    country: initial.country || "Ethiopia",
    region: initial.region || "",
    city: initial.city || "",
    subCity: initial.subCity || "",
    woreda: initial.woreda || "",
    kebele: initial.kebele || "",
    houseNumber: initial.houseNumber || "",
    landmark: initial.landmark || "",

    previousGrade: initial.previousGrade || "",
    previousYear: initial.previousYear || "",
    averageScore: initial.averageScore || "",
    reportCardFileName: initial.reportCardFileName,

    documents: initial.documents || [],

    feeCategory: initial.feeCategory || "",
    registrationFee: initial.registrationFee || "",
    tuitionFee: initial.tuitionFee || "",
    paymentStatus: initial.paymentStatus || "",
    parentContact: undefined,
    admissionNo: "",
  };

  const [form, setForm] = useState<StudentFormData>(empty);

  useEffect(() => {
    const full = [form.firstName, form.middleName, form.lastName]
      .filter(Boolean)
      .join(" ");
    if (full !== form.fullName) {
      setForm((p) => ({ ...p, fullName: full }));
    }
  }, [form.firstName, form.middleName, form.lastName, form.fullName]);

  useEffect(() => {
    if (form.dob) {
      const dob = new Date(form.dob);
      const diff = Date.now() - dob.getTime();
      const age = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
      if (age !== form.age) setForm((p) => ({ ...p, age }));
    }
  }, [form.age, form.dob]);

  const update = <K extends keyof StudentFormData>(
    key: K,
    value: StudentFormData[K]
  ) => {
    setForm((p) => ({ ...p, [key]: value }));
  };

  const updateField = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const name = e.target.name as keyof StudentFormData;
    update(name, e.target.value as unknown as StudentFormData[typeof name]);
  };

  // Guardian helpers
  const addGuardian = () =>
    setForm((p) => ({
      ...p,
      guardians: [
        ...p.guardians,
        { id: newId("g"), fullName: "", relationship: "", phone: "" },
      ],
    }));

  const updateGuardian = (id: string, key: keyof Guardian, value: string) => {
    setForm((p) => ({
      ...p,
      guardians: p.guardians.map((g) =>
        g.id === id ? { ...g, [key]: value } : g
      ),
    }));
  };

  const removeGuardian = (id: string) =>
    setForm((p) => ({
      ...p,
      guardians: p.guardians.filter((g) => g.id !== id),
    }));

  const handleFileInput = (
    e: ChangeEvent<HTMLInputElement>,
    key?: keyof StudentFormData,
    docName?: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileName = file.name;
    if (key) {
      update(key, fileName as unknown as StudentFormData[typeof key]);
    } else {
      setForm((p) => ({
        ...p,
        documents: [
          { id: newId("d"), name: docName || fileName, fileName },
          ...p.documents,
        ],
      }));
    }
  };

  const handlePhotoSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoError(null);
    update("photoFileName", file.name);

    try {
      setPhotoUploading(true);
      const res = await uploadsAPI.uploadSingle(file, "students/photos");
      update("photoUrl", res.url);
      update("photoPublicId", res.publicId);
    } catch (err: unknown) {
      const asAxiosLike = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const msg =
        asAxiosLike?.response?.data?.message ||
        asAxiosLike?.message ||
        "Failed to upload photo";
      setPhotoError(msg);
      update("photoUrl", undefined);
      update("photoPublicId", undefined);
    } finally {
      setPhotoUploading(false);
    }
  };

  const steps = [
    "Student Basic Information",
    "Enrollment Details",
    "Parent / Guardian",
    "Address & Location",
    "Academic Background",
    "Documents Upload",
    ...(!isRegistrar ? ["Fees & Financial"] : []),
  ];

  const next = () => setStep((s) => Math.min(steps.length - 1, s + 1));
  const prev = () => setStep((s) => Math.max(0, s - 1));

  const handleSubmit = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(form);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 bg-gray-50 p-6 rounded-lg"
    >
      <div className="flex items-center gap-4 text-sm">
        {steps.map((s, i) => (
          <div
            key={s}
            className={`${
              i === step ? "text-indigo-600 font-semibold" : "text-gray-600"
            } px-2`}
          >
            {i + 1}. {s}
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200">
          <h3 className="font-semibold text-lg text-gray-800">
            Student Basic Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Student ID
              </label>
              <input
                name="studentId"
                value={form.studentId}
                readOnly
                className="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                First Name
              </label>
              <input
                name="firstName"
                value={form.firstName}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Middle Name
              </label>
              <input
                name="middleName"
                value={form.middleName}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-gray-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Last Name
              </label>
              <input
                name="lastName"
                value={form.lastName}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-gray-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Date of Birth
              </label>
              <input
                name="dob"
                type="date"
                value={form.dob}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-gray-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Gender
              </label>
              <select
                name="gender"
                value={form.gender}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-gray-900"
              >
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Nationality
              </label>
              <input
                name="nationality"
                value={form.nationality}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-gray-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Photo (passport)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoSelected}
                className="mt-2 block w-full text-sm text-gray-600"
              />

              <div className="mt-2 flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center">
                  {form.photoUrl ? (
                    <img
                      src={form.photoUrl}
                      alt="Student"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-gray-500">No photo</span>
                  )}
                </div>

                <div className="text-xs text-gray-600">
                  {photoUploading ? (
                    <div className="text-indigo-600">Uploading...</div>
                  ) : form.photoUrl ? (
                    <div className="text-green-600">Uploaded</div>
                  ) : (
                    <div>Choose an image to upload</div>
                  )}
                  {photoError && (
                    <div className="mt-1 text-red-600">{photoError}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200">
          <h3 className="font-semibold text-lg text-gray-800">
            Enrollment Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Academic Year
              </label>
              <input
                name="academicYear"
                value={form.academicYear}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Grade / Class
              </label>
              <input
                name="grade"
                value={form.grade}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Admission Type
              </label>
              <select
                name="admissionType"
                value={form.admissionType}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-gray-900"
              >
                <option>New</option>
                <option>Transfer</option>
                <option>Re-admission</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Admission Date
              </label>
              <input
                name="admissionDate"
                type="date"
                value={form.admissionDate}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-gray-900"
              />
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200">
          <h3 className="font-semibold text-lg text-gray-800">
            Parent / Guardian Information
          </h3>
          <div className="mt-4 space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={addGuardian}
                className="bg-indigo-600 text-white px-3 py-1 rounded-md hover:bg-indigo-700"
              >
                Add Guardian
              </button>
            </div>

            {form.guardians.map((g) => (
              <div key={g.id} className="p-4 border rounded-md bg-gray-50">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Full Name
                    </label>
                    <input
                      value={g.fullName}
                      onChange={(e) =>
                        updateGuardian(g.id, "fullName", e.target.value)
                      }
                      className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Relationship
                    </label>
                    <input
                      value={g.relationship}
                      onChange={(e) =>
                        updateGuardian(g.id, "relationship", e.target.value)
                      }
                      className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Phone
                    </label>
                    <input
                      value={g.phone}
                      onChange={(e) =>
                        updateGuardian(g.id, "phone", e.target.value)
                      }
                      className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    />
                  </div>
                </div>
                <div className="mt-2 text-right">
                  <button
                    type="button"
                    onClick={() => removeGuardian(g.id)}
                    className="text-sm text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200">
          <h3 className="font-semibold text-lg text-gray-800">
            Address & Location
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Region
              </label>
              <input
                name="region"
                value={form.region}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                City
              </label>
              <input
                name="city"
                value={form.city}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Kebele
              </label>
              <input
                name="kebele"
                value={form.kebele}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200">
          <h3 className="font-semibold text-lg text-gray-800">
            Academic Background
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Previous School
              </label>
              <input
                name="previousSchool"
                value={form.previousSchool}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Last Grade Completed
              </label>
              <input
                name="previousGrade"
                value={form.previousGrade}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Report Card
              </label>
              <input
                type="file"
                onChange={(e) => handleFileInput(e, "reportCardFileName")}
                className="mt-2 block w-full text-sm text-gray-600"
              />
            </div>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200">
          <h3 className="font-semibold text-lg text-gray-800">
            Documents Upload
          </h3>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Upload Document
              </label>
              <input
                type="file"
                onChange={(e) => handleFileInput(e)}
                className="mt-2 block w-full text-sm text-gray-600"
              />
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700">Uploaded</h4>
              <ul className="mt-2 text-sm text-gray-700">
                {form.documents.map((d) => (
                  <li key={d.id} className="py-1">
                    {d.name} {d.fileName ? `- ${d.fileName}` : ""}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {!isRegistrar && step === 6 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200">
          <h3 className="font-semibold text-lg text-gray-800">
            Fees & Financial Info
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Fee Category
              </label>
              <input
                name="feeCategory"
                value={form.feeCategory}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Tuition Fee
              </label>
              <input
                name="tuitionFee"
                value={form.tuitionFee}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Payment Status
              </label>
              <select
                name="paymentStatus"
                value={form.paymentStatus}
                onChange={updateField}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              >
                <option value="">Select</option>
                <option>Paid</option>
                <option>Partial</option>
                <option>Unpaid</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          {step > 0 && (
            <button
              type="button"
              onClick={prev}
              className="px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-900 hover:bg-gray-50"
            >
              Back
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          {step < steps.length - 1 && (
            <button
              type="button"
              onClick={next}
              className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            >
              Next
            </button>
          )}
          {step === steps.length - 1 && (
            <button
              type="submit"
              disabled={loading}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition disabled:opacity-60"
            >
              {loading ? "Saving..." : submitLabel}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
