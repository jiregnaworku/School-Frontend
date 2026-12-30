import { createContext, useContext } from "react";

export type RegistrarContextValue = {
  academicYear: string;
  academicYears: string[];
  academicYearsError: string | null;
  setAcademicYear: (year: string) => void;
  setAcademicYears: (years: string[]) => void;
  setAcademicYearsError: (error: string | null) => void;
};

export const RegistrarContext = createContext<RegistrarContextValue | null>(null);

export function useRegistrar() {
  const context = useContext(RegistrarContext);
  if (!context) {
    throw new Error("useRegistrar must be used inside RegistrarProvider.");
  }
  return context;
}
