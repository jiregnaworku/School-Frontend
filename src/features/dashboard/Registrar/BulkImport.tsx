import { useEffect, useState } from "react";
import { studentsAPI } from "../../../services/api";
import type { StudentFormData } from "../../../services/api";

type ImportRow = Record<string, string>;

const requiredColumns = ["studentid", "firstname", "lastname", "dob", "gender"];

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index++) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index++;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ",") {
      row.push(field.trim());
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text[index + 1] === "\n") index++;
      row.push(field.trim());
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }
  if (quoted) throw new Error("CSV contains an unclosed quoted field.");
  row.push(field.trim());
  if (row.some((value) => value !== "")) rows.push(row);
  return rows;
}

function downloadTemplate() {
  const content = "studentId,firstName,middleName,lastName,dob,gender,academicYear,grade,section";
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "schoolos-student-import-template.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}

type BulkImportProps = {
  onClose: () => void;
  onImported: () => void;
};

export default function BulkImport({ onClose, onImported }: BulkImportProps) {
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number; failures: string[] } | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !importing) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [importing, onClose]);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    setResult(null);
    setFileName("");
    setProgress(0);
    if (file.size > 5 * 1024 * 1024) {
      setRows([]);
      setError("CSV file must be 5 MB or smaller.");
      return;
    }
    try {
      const matrix = parseCsv(await file.text());
      if (matrix.length < 2) throw new Error("The CSV needs a header row and at least one student.");
      const headers = matrix[0].map((header) => header.replace(/^\uFEFF/, "").trim().toLowerCase());
      const missing = requiredColumns.filter((column) => !headers.includes(column));
      if (missing.length) throw new Error(`Missing required column(s): ${missing.join(", ")}.`);
      const dataRows = matrix.slice(1);
      if (dataRows.length > 500) throw new Error("Import is limited to 500 students per file.");
      const parsed = dataRows.map((values) => Object.fromEntries(
        headers.map((header, index) => [header, values[index] || ""])
      ));
      setRows(parsed);
      setFileName(file.name);
      setProgress(0);
    } catch (parseError: unknown) {
      setRows([]);
      setFileName("");
      setError(parseError instanceof Error ? parseError.message : "Unable to read CSV file.");
    }
  };

  const importStudents = async () => {
    setImporting(true);
    setError(null);
    setResult(null);
    setProgress(0);
    const importedIds = new Set<string>();
    const failures: string[] = [];
    let imported = 0;

    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      const get = (column: string) => row[column.toLowerCase()]?.trim() || "";
      const studentId = get("studentId");
      const firstName = get("firstName");
      const lastName = get("lastName");
      const dob = get("dob");
      const gender = get("gender");
      const line = index + 2;
      if (!studentId || !firstName || !lastName || !dob || !gender) {
        failures.push(`Line ${line}: student ID, first name, last name, DOB, and gender are required.`);
        setProgress(index + 1);
        continue;
      }
      if (importedIds.has(studentId.toLowerCase())) {
        failures.push(`Line ${line}: duplicate student ID '${studentId}' in this file.`);
        setProgress(index + 1);
        continue;
      }
      importedIds.add(studentId.toLowerCase());
      const student: StudentFormData = {
        studentId,
        firstName,
        middleName: get("middleName") || undefined,
        lastName,
        fullName: [firstName, get("middleName"), lastName].filter(Boolean).join(" "),
        dob,
        gender,
        academicYear: get("academicYear") || undefined,
        grade: get("grade") || undefined,
        section: get("section") || undefined,
        admissionType: "New",
        enrollmentStatus: "Pending",
        admissionDate: new Date().toISOString().slice(0, 10),
        guardians: [],
        documents: [],
      };
      try {
        await studentsAPI.create(student);
        imported++;
      } catch (requestError: unknown) {
        const apiError = requestError as {
          response?: { data?: { message?: string } };
        };
        failures.push(`Line ${line}: ${apiError.response?.data?.message || "server rejected this record."}`);
      }
      setProgress(index + 1);
    }

    setResult({ imported, failures });
    setImporting(false);
    if (imported > 0) onImported();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !importing) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-import-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white text-slate-900 shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 id="bulk-import-title" className="text-xl font-semibold text-slate-900">
              Import students
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload a CSV roster to register multiple students.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            aria-label="Close student import"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeWidth={2} strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="space-y-5 px-6 py-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="student-csv" className="text-sm font-semibold text-slate-800">
                CSV file
              </label>
              <button
                type="button"
                onClick={downloadTemplate}
                className="text-sm font-medium text-blue-700 hover:text-blue-800"
              >
                Download CSV template
              </button>
            </div>
            <input
              id="student-csv"
              type="file"
              accept=".csv,text/csv"
              disabled={importing}
              onChange={(event) => {
                void handleFile(event.target.files?.[0]);
                event.target.value = "";
              }}
              className="mt-2 block w-full rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-medium file:text-blue-700 hover:file:bg-blue-100"
            />
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Required: studentId, firstName, lastName, dob, gender. Optional: middleName, academicYear, grade, section. Maximum 500 rows; 5 MB.
            </p>
          </div>

          {fileName && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="truncate text-sm font-medium text-slate-800">{fileName}</p>
              <p className="mt-1 text-xs text-slate-500">{rows.length} student records ready</p>
            </div>
          )}

          {rows.length > 0 && !result && (
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Preview
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-slate-500">
                    <tr>
                      <th className="px-4 py-2 font-medium">Student ID</th>
                      <th className="px-4 py-2 font-medium">First name</th>
                      <th className="px-4 py-2 font-medium">Last name</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 3).map((row, index) => (
                      <tr key={`${row.studentid}-${index}`} className="border-t border-slate-100">
                        <td className="px-4 py-2 text-slate-700">{row.studentid || "-"}</td>
                        <td className="px-4 py-2 text-slate-700">{row.firstname || "-"}</td>
                        <td className="px-4 py-2 text-slate-700">{row.lastname || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {rows.length > 3 && (
                <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-500">
                  Showing 3 of {rows.length} records
                </p>
              )}
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {importing && (
            <div aria-live="polite">
              <div
                role="progressbar"
                aria-label="Student import progress"
                aria-valuemin={0}
                aria-valuemax={rows.length}
                aria-valuenow={progress}
                className="h-2 overflow-hidden rounded-full bg-slate-100"
              >
                <div
                  className="h-full bg-blue-600 transition-all"
                  style={{ width: `${rows.length ? (progress / rows.length) * 100 : 0}%` }}
                />
              </div>
              <p className="mt-2 text-sm text-slate-500">
                Importing {progress} of {rows.length} students…
              </p>
            </div>
          )}

          {result && (
            <div role="status" className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="font-medium text-slate-900">Import complete</p>
              <p className="mt-1 text-sm text-green-700">
                {result.imported} student{result.imported === 1 ? "" : "s"} imported.
              </p>
              {result.failures.length > 0 && (
                <>
                  <p className="mt-2 text-sm font-medium text-red-700">
                    {result.failures.length} row{result.failures.length === 1 ? "" : "s"} need attention
                  </p>
                  <ul className="mt-2 max-h-40 list-inside list-disc space-y-1 overflow-y-auto text-sm text-red-700">
                    {result.failures.map((failure, index) => (
                      <li key={`${failure}-${index}`}>{failure}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>

        <footer className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {result ? "Close" : "Cancel"}
          </button>
          {!result && (
            <button
              type="button"
              disabled={rows.length === 0 || importing}
              onClick={() => void importStudents()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {importing ? "Importing…" : rows.length ? `Import ${rows.length} students` : "Import students"}
            </button>
          )}
        </footer>
      </section>
    </div>
  );
}
