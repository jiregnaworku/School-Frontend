import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5050";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle expired/invalid tokens consistently
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes("/auth/login");
    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export interface LoginRequest {
  staffId: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: {
    id: string;
    staffId: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
  };
}

export const authAPI = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post("/auth/login", credentials);
    return response.data;
  },
};

export interface Guardian {
  id: string;
  fullName: string;
  relationship: string;
  phone: string;
  altPhone?: string;
  email?: string;
  nationalId?: string;
  occupation?: string;
  employer?: string;
}

export interface DocumentItem {
  id: string;
  name: string;
  fileName?: string;
}

export interface StudentFormData {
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
  guardians: Guardian[];
  _id?: string;
  branch?: string;
  educationLevel?: string;
  programType?: string;
  section?: string;
  region?: string;
  city?: string;
  subCity?: string;
  woreda?: string;
  kebele?: string;
  country?: string;
  houseNumber?: string;
  landmark?: string;
  grade?: string;
  academicYear?: string;
  admissionDate?: string;
  admissionType?: string;
  enrollmentStatus?: string;
  previousSchool?: string;
  previousGrade?: string;
  previousYear?: string;
  averageScore?: string;
  reportCardFileName?: string;
  transferCertFileName?: string;
  documents: DocumentItem[];
  feeCategory?: string;
  registrationFee?: string;
  tuitionFee?: string;
  paymentStatus?: string;
}

export type UploadSingleResponse = {
  url: string;
  publicId: string;
  resourceType: string;
  bytes: number;
  format?: string;
  originalName: string;
  mimeType: string;
};

export const uploadsAPI = {
  uploadSingle: async (
    file: File,
    folder?: string
  ): Promise<UploadSingleResponse> => {
    const form = new FormData();
    form.append("file", file);
    if (folder) form.append("folder", folder);

    const response = await api.post("/uploads/single", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
};

export const studentsAPI = {
  create: async (studentData: StudentFormData) => {
    const response = await api.post("/students", studentData);
    return response.data;
  },
  update: async (id: string, studentData: Partial<StudentFormData>) => {
    const response = await api.patch(`/students/${id}`, studentData);
    return response.data;
  },
  updatePayment: async (
    id: string,
    payload: {
      feeCategory?: string;
      registrationFee?: string;
      tuitionFee?: string;
      paymentStatus?: string;
    }
  ) => {
    const response = await api.patch(`/students/${id}/payment`, payload);
    return response.data;
  },
  remove: async (id: string) => {
    const response = await api.delete(`/students/${id}`);
    return response.data;
  },
  getAll: async () => {
    const response = await api.get("/students");
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/students/${id}`);
    return response.data;
  },
};

export interface TeacherData {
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
}

export const teachersAPI = {
  create: async (teacherData: TeacherData) => {
    const response = await api.post("/teachers", teacherData);
    return response.data;
  },
  getAll: async () => {
    const response = await api.get("/teachers");
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/teachers/${id}`);
    return response.data;
  },
};

export const dashboardAPI = {
  getStats: async () => {
    const response = await api.get("/dashboard/stats");
    return response.data;
  },
  getRegistrarDashboard: async (params: {
    academicYear?: string;
    period?: "month" | "term" | "year";
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<RegistrarDashboardData> => {
    const response = await api.get("/dashboard/registrar", { params });
    return response.data;
  },
  getRegistrarAcademicYears: async (): Promise<RegistrarAcademicYearsData> => {
    const response = await api.get("/dashboard/registrar/academic-years");
    return response.data;
  },
};

export interface RegistrarAcademicYearsData {
  academicYear: string | null;
  academicYears: string[];
}

export interface RegistrarDashboardData {
  academicYear: string | null;
  currentAcademicYear: string | null;
  academicYears: string[];
  totalStudents: number;
  newAdmissions: number;
  pendingRegistrations: number;
  classSectionCount: number;
  unassignedStudents: number;
  recentRegistrationCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  registrationTrend: { label: string; count: number }[];
  gradeDistribution: { grade: string; count: number }[];
  recentRegistrations: {
    id: string;
    studentId: string;
    fullName: string;
    photoUrl?: string | null;
    grade?: string | null;
    section?: string | null;
    registeredAt: string;
    status: string;
  }[];
}

export interface StudentIdCardSchool {
  brandName: string;
  name?: string | null;
  address?: string | null;
  phone?: string | null;
  logoUrl?: string | null;
  tagline?: string | null;
}

export interface StudentIdCardListItem {
  studentId: string;
  fullName: string;
  photoUrl?: string | null;
  grade?: string | null;
  section?: string | null;
  academicYear?: string | null;
  enrollmentStatus?: string | null;
  generationCount: number;
  reprintCount: number;
  lastGeneratedAtUtc?: string | null;
  needsRegeneration: boolean;
}

export interface StudentIdCardPageData {
  students: StudentIdCardListItem[];
  grades: string[];
  sections: string[];
  school: StudentIdCardSchool;
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface StudentIdCardPreview {
  studentId: string;
  fullName: string;
  photoUrl?: string | null;
  grade?: string | null;
  section?: string | null;
  academicYear?: string | null;
  enrollmentStatus?: string | null;
  residentialAddress?: string | null;
  emergencyContactName?: string | null;
  emergencyContactRelationship?: string | null;
  emergencyContactPhone?: string | null;
  verificationUrl: string;
  school: StudentIdCardSchool;
}

export interface PublicStudentVerification {
  school: StudentIdCardSchool;
  studentId: string;
  fullName: string;
  photoUrl?: string | null;
  grade?: string | null;
  section?: string | null;
  status: string;
}

export const studentIdCardsAPI = {
  getStudents: async (params: {
    academicYear?: string;
    search?: string;
    grade?: string;
    section?: string;
    page?: number;
    pageSize?: number;
  }): Promise<StudentIdCardPageData> => {
    const response = await api.get("/registrar/id-cards/students", { params });
    return response.data;
  },
  preview: async (payload: {
    studentIds: string[];
    includeResidentialAddress: boolean;
    includeEmergencyContact: boolean;
  }): Promise<StudentIdCardPreview[]> => {
    const response = await api.post("/registrar/id-cards/preview", payload);
    return response.data;
  },
  recordGeneration: async (
    studentIds: string[],
    action: "download" | "print"
  ): Promise<{ recorded: number; action: string }> => {
    const response = await api.post("/registrar/id-cards/print-records", {
      studentIds,
      action,
    });
    return response.data;
  },
  verifyPublicStudent: async (token: string): Promise<PublicStudentVerification> => {
    const response = await api.get(`/public/verify/student/${encodeURIComponent(token)}`);
    return response.data;
  },
};

export default api;
