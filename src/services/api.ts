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

export type ManagedUserRole =
  | "admin"
  | "director"
  | "registrar"
  | "teacher"
  | "accountant";

export interface AdminUser {
  id: number;
  staffId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: ManagedUserRole;
  phone: string | null;
  isActive: boolean;
}

export interface CreateUserData {
  staffId: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: ManagedUserRole;
  phone?: string;
}

export type UpdateUserData = Omit<CreateUserData, "password"> & {
  isActive: boolean;
  newPassword?: string;
};

export const adminUsersAPI = {
  getAll: async (): Promise<AdminUser[]> => {
    const response = await api.get("/users");
    return response.data;
  },
  create: async (data: CreateUserData): Promise<AdminUser> => {
    const response = await api.post("/users", data);
    return response.data;
  },
  update: async (id: number, data: UpdateUserData): Promise<AdminUser> => {
    const response = await api.put(`/users/${id}`, data);
    return response.data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
};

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

export type StudentPaymentMethod = "Cash" | "Bank Transfer" | "Mobile Money" | "Other";

export interface StudentPayment {
  id: number;
  studentDbId: number;
  studentId: string;
  studentName: string;
  academicYear?: string | null;
  branch?: string | null;
  grade?: string | null;
  section?: string | null;
  receiptNumber: string;
  amount: number;
  monthsCovered: number;
  paymentMethod: StudentPaymentMethod;
  reference?: string | null;
  paidAtUtc: string;
}

export interface CreateStudentPaymentData {
  amount: number;
  monthsCovered: number;
  paymentMethod: StudentPaymentMethod;
  reference?: string;
}

export interface PayrollEmployee {
  staffId: string;
  fullName: string;
  role: string;
  department?: string | null;
  employmentType?: string | null;
  isActive: boolean;
  monthlySalary: number | null;
  taxableAllowance: number | null;
  nonTaxableAllowance: number | null;
  recurringDeductionsRecorded: boolean | null;
  recurringDeductions: PayrollRecurringDeduction[] | null;
  isPensionEligible: boolean | null;
  bankName: string | null;
  hasBankAccountNumber: boolean;
}

export interface PayrollRecurringDeduction {
  id?: number;
  name: string;
  amount: number;
}

export interface PayrollSalaryUpdate {
  monthlySalary: number;
  taxableAllowance: number;
  nonTaxableAllowance: number;
  recurringDeductionsRecorded: boolean;
  recurringDeductions: Omit<PayrollRecurringDeduction, "id">[];
  isPensionEligible: boolean;
  isActive: boolean;
  bankName?: string | null;
  bankAccountNumber?: string;
  clearBankAccountNumber: boolean;
}

export interface PayrollEntry {
  id: number;
  staffId: string;
  employeeName: string;
  role: string;
  department?: string | null;
  employmentType?: string | null;
  baseSalary: number;
  overtimeAmount: number;
  deductionsAmount: number;
  netPay: number;
  taxableAllowances: number | null;
  nonTaxableAllowances: number | null;
  recurringDeductions: number | null;
  bonusAmount: number | null;
  absenceDeduction: number | null;
  salaryAdvance: number | null;
  otherDeductions: number | null;
  grossPay: number | null;
  taxableIncome: number | null;
  incomeTax: number | null;
  employeePension: number | null;
  employerPension: number | null;
  isPensionEligible: boolean | null;
}

export interface PayrollRun {
  id: number;
  period: string;
  status: "Draft" | "Approved" | "Paid";
  createdAtUtc: string;
  approvedAtUtc: string | null;
  paidAtUtc: string | null;
  paidBankReference: string | null;
  returnedAtUtc: string | null;
  returnComment: string | null;
  taxSettingsEffectiveAtUtc: string | null;
  pensionSettingsEffectiveAtUtc: string | null;
  employeePensionRatePercent: number | null;
  employerPensionRatePercent: number | null;
  totalBaseSalary: number;
  totalOvertime: number;
  totalDeductions: number;
  totalGrossPay: number | null;
  totalIncomeTax: number | null;
  totalEmployeePension: number | null;
  totalEmployerPension: number | null;
  totalNetPay: number;
  entries: PayrollEntry[];
}

export interface PayrollRunSummary {
  id: number;
  period: string;
  status: PayrollRun["status"];
  createdAtUtc: string;
  approvedAtUtc: string | null;
  paidAtUtc: string | null;
  returnComment: string | null;
  totalNetPay: number | null;
}

export interface PayrollTaxBracket {
  lowerBound: number;
  upperBound: number | null;
  ratePercent: number;
}

export interface PayrollTaxBracketSet {
  effectiveAtUtc: string;
  brackets: PayrollTaxBracket[];
}

export interface PayrollPensionRate {
  id: number;
  effectiveAtUtc: string;
  employeeRatePercent: number;
  employerRatePercent: number;
}

export interface PayrollSettings {
  taxBracketSets: PayrollTaxBracketSet[];
  pensionRates: PayrollPensionRate[];
}

export interface PayrollPayslip {
  period: string;
  status: "Approved" | "Paid";
  createdAtUtc: string;
  approvedAtUtc: string | null;
  paidAtUtc: string | null;
  entry: PayrollEntry;
}

export interface PayrollMonthlyReport {
  period: string;
  status: PayrollRun["status"];
  createdAtUtc: string;
  approvedAtUtc: string | null;
  paidAtUtc: string | null;
  taxSettingsEffectiveAtUtc: string | null;
  pensionSettingsEffectiveAtUtc: string | null;
  employeeCount: number;
  totalBaseSalary: number;
  totalGrossPay: number | null;
  totalIncomeTax: number | null;
  totalEmployeePension: number | null;
  totalEmployerPension: number | null;
  totalDeductions: number;
  totalNetPay: number;
}

export interface PayrollTaxReport {
  period: string;
  status: PayrollRun["status"];
  taxSettingsEffectiveAtUtc: string | null;
  totalTaxableIncome: number | null;
  totalIncomeTax: number | null;
  entries: {
    staffId: string;
    employeeName: string;
    taxableIncome: number | null;
    incomeTax: number | null;
  }[];
}

export interface PayrollPensionReport {
  period: string;
  status: PayrollRun["status"];
  pensionSettingsEffectiveAtUtc: string | null;
  employeeRatePercent: number | null;
  employerRatePercent: number | null;
  totalEmployeePension: number | null;
  totalEmployerPension: number | null;
  entries: {
    staffId: string;
    employeeName: string;
    isPensionEligible: boolean | null;
    basicSalary: number | null;
    employeePension: number | null;
    employerPension: number | null;
  }[];
}

export type ExpenseCategory =
  | "Rent"
  | "Utilities"
  | "Books"
  | "Supplies"
  | "Maintenance"
  | "Other";
export type ExpensePaymentMethod =
  | "Cash"
  | "Petty Cash"
  | "Bank Transfer"
  | "Mobile Money"
  | "Cheque"
  | "Other";
export type PettyCashFundingMethod = "Cash" | "Bank Transfer" | "Other";

export interface ExpensePayment {
  id: number;
  category: ExpenseCategory;
  description: string;
  amount: number;
  paymentMethod: ExpensePaymentMethod;
  reference?: string | null;
  paidAtUtc: string;
}

export interface CreateExpensePaymentData {
  category: ExpenseCategory;
  description: string;
  amount: number;
  paymentMethod: ExpensePaymentMethod;
  reference?: string;
}

export interface PettyCashTransaction {
  id: number;
  type: "Expense" | "PettyCashFunding";
  description: string;
  amount: number;
  paymentMethod: string;
  reference?: string | null;
  occurredAtUtc: string;
}

export interface PettyCashSummary {
  balance: number;
  transactions: PettyCashTransaction[];
}

export interface AddPettyCashFundingData {
  amount: number;
  description: string;
  paymentMethod: PettyCashFundingMethod;
  reference?: string;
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

export const studentPaymentsAPI = {
  getAll: async (): Promise<StudentPayment[]> => {
    const response = await api.get("/payments");
    return response.data;
  },
  getHistory: async (studentId: string): Promise<StudentPayment[]> => {
    const response = await api.get(`/students/${studentId}/payments`);
    return response.data;
  },
  getById: async (studentId: string, paymentId: number): Promise<StudentPayment> => {
    const response = await api.get(`/students/${studentId}/payments/${paymentId}`);
    return response.data;
  },
  create: async (studentId: string, data: CreateStudentPaymentData): Promise<StudentPayment> => {
    const response = await api.post(`/students/${studentId}/payments`, data);
    return response.data;
  },
};

export const payrollAPI = {
  getEmployees: async (): Promise<PayrollEmployee[]> => {
    const response = await api.get("/payroll/employees");
    return response.data;
  },
  setSalary: async (staffId: string, data: PayrollSalaryUpdate): Promise<PayrollEmployee> => {
    const response = await api.put(
      `/payroll/employees/${encodeURIComponent(staffId)}/salary`,
      data
    );
    return response.data;
  },
  getRun: async (period: string): Promise<PayrollRun> => {
    const response = await api.get("/payroll/runs", { params: { period } });
    return response.data;
  },
  createRun: async (period: string): Promise<PayrollRun> => {
    const response = await api.post("/payroll/runs", { period });
    return response.data;
  },
  updateEntry: async (
    runId: number,
    entryId: number,
    amounts: {
      overtimeAmount: number;
      bonusAmount: number;
      absenceDeduction: number;
      salaryAdvance: number;
      otherDeductions: number;
    }
  ): Promise<PayrollRun> => {
    const response = await api.put(
      `/payroll/runs/${runId}/entries/${entryId}`,
      amounts
    );
    return response.data;
  },
  markRunPaid: async (
    runId: number,
    data: { paidAtUtc: string; bankReference: string }
  ): Promise<PayrollRun> => {
    const response = await api.post(`/payroll/runs/${runId}/mark-paid`, data);
    return response.data;
  },
  getSettings: async (): Promise<PayrollSettings> => {
    const response = await api.get("/payroll/settings");
    return response.data;
  },
  setTaxBrackets: async (data: {
    effectiveAtUtc: string;
    brackets: PayrollTaxBracket[];
  }): Promise<PayrollSettings> => {
    const response = await api.put("/payroll/settings/tax-brackets", data);
    return response.data;
  },
  setPensionRate: async (data: {
    effectiveAtUtc: string;
    employeeRatePercent: number;
    employerRatePercent: number;
  }): Promise<PayrollSettings> => {
    const response = await api.put("/payroll/settings/pension-rates", data);
    return response.data;
  },
  getDirectorRuns: async (): Promise<PayrollRunSummary[]> => {
    const response = await api.get("/payroll/director/runs");
    return response.data;
  },
  getDirectorRun: async (runId: number): Promise<PayrollRun> => {
    const response = await api.get(`/payroll/director/runs/${runId}`);
    return response.data;
  },
  approveRun: async (runId: number): Promise<PayrollRun> => {
    const response = await api.post(`/payroll/director/runs/${runId}/approve`);
    return response.data;
  },
  returnRun: async (runId: number, comment: string): Promise<PayrollRun> => {
    const response = await api.post(`/payroll/director/runs/${runId}/return`, { comment });
    return response.data;
  },
  getMyPayslips: async (): Promise<PayrollPayslip[]> => {
    const response = await api.get("/payroll/my-payslips");
    return response.data;
  },
  getMonthlyReport: async (runId: number): Promise<PayrollMonthlyReport> => {
    const response = await api.get(`/payroll/reports/${runId}/monthly`);
    return response.data;
  },
  getTaxReport: async (runId: number): Promise<PayrollTaxReport> => {
    const response = await api.get(`/payroll/reports/${runId}/tax`);
    return response.data;
  },
  getPensionReport: async (runId: number): Promise<PayrollPensionReport> => {
    const response = await api.get(`/payroll/reports/${runId}/pension`);
    return response.data;
  },
  downloadBankTransferList: async (runId: number): Promise<Blob> => {
    const response = await api.get(`/payroll/reports/${runId}/bank-transfers.xlsx`, {
      responseType: "blob",
    });
    return response.data;
  },
};

export const accountantLedgerAPI = {
  getExpenses: async (): Promise<ExpensePayment[]> => {
    const response = await api.get("/accountant/expenses");
    return response.data;
  },
  createExpense: async (data: CreateExpensePaymentData): Promise<ExpensePayment> => {
    const response = await api.post("/accountant/expenses", data);
    return response.data;
  },
  getPettyCash: async (): Promise<PettyCashSummary> => {
    const response = await api.get("/accountant/petty-cash");
    return response.data;
  },
  addPettyCashFunding: async (
    data: AddPettyCashFundingData
  ): Promise<PettyCashSummary> => {
    const response = await api.post("/accountant/petty-cash/funding", data);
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

export interface DashboardStats {
  studentsCount: number;
  teachersCount: number;
  attendanceRate: number;
  paidCount: number;
  partialCount: number;
  unpaidCount: number;
  pendingEnrollmentCount: number;
  totalTuition: number;
  totalCollected: number;
}

export const dashboardAPI = {
  getStats: async (): Promise<DashboardStats> => {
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
