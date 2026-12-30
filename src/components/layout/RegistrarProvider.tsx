import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { RegistrarContext } from "./RegistrarContext";
import { dashboardAPI } from "../../services/api";

export default function RegistrarProvider({ children }: { children: ReactNode }) {
  const [academicYear, setAcademicYearState] = useState(
    () => localStorage.getItem("registrarAcademicYear") || ""
  );
  const [academicYears, setAcademicYears] = useState<string[]>([]);
  const [academicYearsError, setAcademicYearsError] = useState<string | null>(null);

  const setAcademicYear = useCallback((year: string) => {
    setAcademicYearState(year);
    localStorage.setItem("registrarAcademicYear", year);
  }, []);

  useEffect(() => {
    let active = true;
    dashboardAPI.getRegistrarAcademicYears()
      .then(({ academicYear: currentYear, academicYears: years }) => {
        if (!active) return;
        setAcademicYears(years);
        setAcademicYearsError(null);
        if (!localStorage.getItem("registrarAcademicYear") && currentYear) {
          setAcademicYear(currentYear);
        }
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        const message = requestError instanceof Error
          ? requestError.message
          : "Unable to load academic years.";
        setAcademicYearsError(message);
      });
    return () => { active = false; };
  }, [setAcademicYear]);

  const value = useMemo(
    () => ({
      academicYear,
      academicYears,
      academicYearsError,
      setAcademicYear,
      setAcademicYears,
      setAcademicYearsError,
    }),
    [academicYear, academicYears, academicYearsError, setAcademicYear]
  );

  return (
    <RegistrarContext.Provider value={value}>
      {children}
    </RegistrarContext.Provider>
  );
}
