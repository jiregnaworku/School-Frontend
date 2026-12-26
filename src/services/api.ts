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
  photoUrl?: string;
  photoPublicId?: string;
  guardians: Guardian[];
  _id?: string;
  region?: string;
  city?: string;
  kebele?: string;
  grade?: string;
  academicYear?: string;
  admissionType?: string;
  admissionDate?: string;
  previousSchool?: string;
  previousGrade?: string;
  documents: DocumentItem[];
  feeCategory?: string;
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
};

export default api;
