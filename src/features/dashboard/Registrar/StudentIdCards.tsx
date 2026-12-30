import { useEffect, useMemo, useRef, useState } from "react";
import { useRegistrar } from "../../../components/layout/RegistrarContext";
import {
  studentIdCardsAPI,
  type StudentIdCardPageData,
  type StudentIdCardPreview,
} from "../../../services/api";
import StudentIdCardFace from "./StudentIdCardFace";
import type { PrintableStudentCard } from "./studentIdCardPdf";

function messageFromError(error: unknown, fallback: string) {
  const apiError = error as {
    response?: { data?: { message?: string }; status?: number };
    message?: string;
  };
  return apiError.response?.data?.message ||
    (apiError.response?.status === 404
      ? "The running backend does not expose the ID card API yet. Rebuild and restart School-Backend."
      : apiError.message || fallback);
}

export default function StudentIdCards() {
  const { academicYear, academicYears, setAcademicYear } = useRegistrar();
  const [data, setData] = useState<StudentIdCardPageData | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [grade, setGrade] = useState("");
  const [section, setSection] = useState("");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewedIds, setPreviewedIds] = useState<string[]>([]);
  const [includeAddress, setIncludeAddress] = useState(true);
  const [includeEmergencyContact, setIncludeEmergencyContact] = useState(true);
  const [previews, setPreviews] = useState<PrintableStudentCard[]>([]);
  const [showCardOptions, setShowCardOptions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const previewSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    studentIdCardsAPI.getStudents({
      academicYear: academicYear || undefined,
      search: debouncedSearch || undefined,
      grade: grade || undefined,
      section: section || undefined,
      page,
      pageSize: 50,
    })
      .then((result) => {
        if (active) setData(result);
      })
      .catch((requestError: unknown) => {
        if (active) setError(messageFromError(requestError, "Unable to load students for ID cards."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [academicYear, debouncedSearch, grade, section, page]);

  useEffect(() => {
    let active = true;
    if (previewedIds.length === 0) {
      setPreviews([]);
      setPreviewError(null);
      setPreviewLoading(false);
      return () => { active = false; };
    }

    setPreviewLoading(true);
    setPreviewError(null);
    studentIdCardsAPI.preview({
      studentIds: previewedIds,
      includeResidentialAddress: includeAddress,
      includeEmergencyContact,
    })
      .then(async (cards) => {
        const { default: QRCode } = await import("qrcode");
        const cardsWithQr = await Promise.all(cards.map(async (card: StudentIdCardPreview) => ({
          ...card,
          qrDataUrl: await QRCode.toDataURL(card.verificationUrl, {
            errorCorrectionLevel: "H",
            margin: 1,
            width: 360,
            color: { dark: "#0b2f61", light: "#ffffff" },
          }),
        })));
        if (active) setPreviews(cardsWithQr);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setPreviews([]);
          setPreviewError(messageFromError(requestError, "Unable to prepare card previews."));
        }
      })
      .finally(() => {
        if (active) setPreviewLoading(false);
      });
    return () => { active = false; };
  }, [previewedIds, includeAddress, includeEmergencyContact]);

  const visibleIds = useMemo(
    () => data?.students.map((student) => student.studentId) || [],
    [data]
  );
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
  const pageCount = Math.max(1, data?.totalPages ?? 1);
  const previewMatchesSelection = previewedIds.length === selectedIds.length &&
    previewedIds.every((id, index) => id === selectedIds[index]);
  const printSheets = useMemo(() => {
    const sheets: PrintableStudentCard[][] = [];
    for (let sheetStart = 0; sheetStart < previews.length; sheetStart += 3) {
      sheets.push(previews.slice(sheetStart, sheetStart + 3));
    }
    return sheets;
  }, [previews]);

  const toggleStudent = (studentId: string) => {
    setSelectedIds((current) => {
      if (current.includes(studentId)) return current.filter((id) => id !== studentId);
      if (current.length >= 50) return current;
      return [...current, studentId];
    });
    setNotice(null);
  };

  const requestPreview = () => {
    setPreviewedIds([...selectedIds]);
    window.requestAnimationFrame(() => {
      previewSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const toggleVisibleStudents = () => {
    if (allVisibleSelected) {
      setSelectedIds((current) => current.filter((id) => !visibleIds.includes(id)));
      return;
    }
    setSelectedIds((current) => {
      const next = [...current];
      for (const id of visibleIds) {
        if (!next.includes(id) && next.length < 50) next.push(id);
      }
      return next;
    });
    setNotice(null);
  };

  const reload = async () => {
    const result = await studentIdCardsAPI.getStudents({
      academicYear: academicYear || undefined,
      search: debouncedSearch || undefined,
      grade: grade || undefined,
      section: section || undefined,
      page,
      pageSize: 50,
    });
    setData(result);
  };

  const printCards = async () => {
    if (previews.length === 0 || !previewMatchesSelection || generating) return;
    setGenerating(true);
    setError(null);
    setNotice(null);
    try {
      await studentIdCardsAPI.recordGeneration(previewedIds, "print");
      setNotice(`Print prepared for ${previewedIds.length} card(s). Each A4 sheet places up to three students' front/back pairs together.`);
      window.print();
      void reload().catch((refreshError: unknown) => {
        setError(`Cards were sent to print, but the history list could not refresh: ${messageFromError(refreshError, "Unable to refresh card history.")}`);
      });
    } catch (printError: unknown) {
      setError(messageFromError(printError, "Unable to prepare card printing."));
    } finally {
      setGenerating(false);
    }
  };

  const updateYear = (year: string) => {
    setAcademicYear(year);
    setGrade("");
    setSection("");
    setPage(1);
  };

  return (
    <div className="space-y-6 text-[#172033]">
      <style>{`
        @keyframes id-card-preview-progress {
          from { transform: translateX(-100%); }
          to { transform: translateX(300%); }
        }
        @page { size: A4 portrait; margin: 0; }
        @media print {
          html, body, #root { width: 210mm !important; height: 297mm !important; margin: 0 !important; padding: 0 !important; }
          .dashboard-shell { position: static !important; inset: auto !important; }
          html, body, #root, .registrar-fixed-shell, .registrar-fixed-content, .registrar-scroll-content { overflow: visible !important; }
          .registrar-fixed-shell, .registrar-fixed-content, .registrar-scroll-content { height: auto !important; }
          body * { visibility: hidden !important; }
          #schoolos-id-print-pages, #schoolos-id-print-pages * { visibility: visible !important; }
          #schoolos-id-print-pages { display: block !important; position: absolute !important; left: 0 !important; top: 0 !important; width: 210mm !important; }
          .id-card-print-sheet { box-sizing: border-box !important; display: grid !important; grid-template-rows: repeat(3, 54mm) !important; align-content: space-between !important; justify-items: center !important; width: 210mm !important; height: 297mm !important; padding: 18mm 15mm !important; break-after: page; page-break-after: always; }
          .id-card-print-sheet:last-child { break-after: auto; page-break-after: auto; }
          .id-card-print-row { display: flex !important; justify-content: center !important; gap: 8mm !important; }
          .id-card-print-item { box-sizing: border-box !important; width: 85.6mm !important; height: 54mm !important; outline: 0.2mm solid #94a3b8 !important; break-inside: avoid; }
          .id-card-face { width: 85.6mm !important; height: 54mm !important; aspect-ratio: auto !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; }
        }
      `}</style>

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h1 className="text-2xl font-bold text-[#172033]">Student ID Cards</h1>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="text-xs font-medium text-slate-600">
            Academic year
            <select value={academicYear} onChange={(event) => updateYear(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800">
              <option value="">All years</option>
              {academicYears.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">
            Search students
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Name or student ID" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800" />
          </label>
          <label className="text-xs font-medium text-slate-600">
            Grade
            <select value={grade} onChange={(event) => { setGrade(event.target.value); setSection(""); setPage(1); }} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800">
              <option value="">All grades</option>
              {data?.grades.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">
            Section
            <select value={section} onChange={(event) => { setSection(event.target.value); setPage(1); }} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800">
              <option value="">All sections</option>
              {data?.sections.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <div className="flex items-end justify-between gap-3">
            <p className="pb-2 text-sm text-slate-500">{data?.totalCount ?? 0} matching records</p>
            <button type="button" onClick={toggleVisibleStudents} disabled={!visibleIds.length || loading || (selectedIds.length >= 50 && !allVisibleSelected)} className="mb-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
              {allVisibleSelected ? "Clear page" : "Select page"}
            </button>
          </div>
        </div>
      </section>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{notice}</p>}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <h2 className="font-semibold">Student records</h2>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-[#173b65]">{selectedIds.length} / 50 selected</span>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={requestPreview}
                className="rounded-lg bg-[#2563EB] px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Preview
              </button>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="w-12 px-4 py-3"><span className="sr-only">Select</span></th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Grade / section</th>
                <th className="px-4 py-3">Year / status</th>
                <th className="px-4 py-3">Card history</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">Loading student records…</td></tr>
              ) : !data?.students.length ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">No students match these filters.</td></tr>
              ) : data.students.map((student) => {
                const checked = selectedIds.includes(student.studentId);
                return (
                  <tr key={student.studentId} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <input type="checkbox" checked={checked} disabled={!checked && selectedIds.length >= 50} onChange={() => toggleStudent(student.studentId)} aria-label={`Select ${student.fullName}`} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 disabled:opacity-40" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {student.photoUrl ? <img src={student.photoUrl} alt="" className="h-10 w-10 rounded-full object-cover" /> : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">{student.fullName.charAt(0).toUpperCase()}</span>}
                        <div>
                          <p className="font-medium text-slate-800">{student.fullName}</p>
                          <p className="text-xs text-slate-500">{student.studentId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{student.grade || "Unassigned"}{student.section ? ` · ${student.section}` : ""}</td>
                    <td className="px-4 py-3">
                      <p className="text-slate-700">{student.academicYear || "Year not recorded"}</p>
                      <p className="text-xs text-slate-500">{student.enrollmentStatus || "Pending"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-700">{student.generationCount ? `${student.generationCount} generated · ${student.reprintCount} reprints` : "Not generated"}</p>
                      {student.needsRegeneration && student.generationCount > 0 && <p className="mt-1 text-xs font-medium text-amber-700">Student details changed — regenerate</p>}
                      {student.lastGeneratedAtUtc && <p className="mt-1 text-xs text-slate-500">Last: {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(student.lastGeneratedAtUtc))}</p>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
          <span>Page {data?.page ?? 1} of {pageCount}</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1 || loading} className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 disabled:opacity-40">Previous</button>
            <button type="button" onClick={() => setPage((current) => current + 1)} disabled={loading || page >= pageCount} className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 disabled:opacity-40">Next</button>
          </div>
        </div>
      </section>

      <section ref={previewSectionRef} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Card preview</h2>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setShowCardOptions((visible) => !visible)} aria-expanded={showCardOptions} aria-controls="id-card-options" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Card options
            </button>
            <button type="button" onClick={() => void printCards()} disabled={!previews.length || !previewMatchesSelection || previewLoading || generating} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
              Print
            </button>
          </div>
        </div>
        {showCardOptions && (
          <div id="id-card-options" className="mt-4 flex flex-wrap gap-x-6 gap-y-2 rounded-lg bg-slate-50 px-3 py-2.5" role="group" aria-label="Card options">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={includeAddress} onChange={(event) => setIncludeAddress(event.target.checked)} className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
              Include residential address
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={includeEmergencyContact} onChange={(event) => setIncludeEmergencyContact(event.target.checked)} className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
              Include emergency contact
            </label>
          </div>
        )}
        {previewError && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{previewError}</p>}
        {previewLoading ? (
          <div className="relative mt-5">
            <div className="grid gap-5 xl:grid-cols-2" aria-hidden="true">
              {["front", "back"].map((side) => (
                <div key={side} className="mx-auto aspect-[85.6/54] w-full max-w-[85.6mm] animate-pulse rounded-xl border border-slate-200 bg-slate-200/70" />
              ))}
            </div>
            <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/75 backdrop-blur-sm" role="status" aria-live="polite">
              <div className="w-full max-w-xs rounded-xl bg-white/90 p-5 text-center shadow-md">
                <span className="mx-auto block h-7 w-7 animate-spin rounded-full border-[3px] border-blue-100 border-t-blue-600" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-slate-800">Generating card previews…</p>
                <p className="mt-1 text-xs text-slate-500">Preparing {previewedIds.length} selected card{previewedIds.length === 1 ? "" : "s"}</p>
                <div role="progressbar" aria-label="Generating student card previews" className="mt-4 h-1.5 overflow-hidden rounded-full bg-blue-100">
                  <div className="h-full w-1/3 rounded-full bg-blue-600" style={{ animation: "id-card-preview-progress 1.3s ease-in-out infinite" }} />
                </div>
              </div>
            </div>
          </div>
        ) : previews.length > 0 && previewMatchesSelection ? (
          <div className="mt-5 space-y-6">
            {previews.map((card) => (
              <div key={card.studentId} className="grid gap-5 border-b border-slate-100 pb-6 last:border-0 last:pb-0 xl:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Front</p>
                  <div className="mx-auto w-full max-w-[85.6mm]">
                    <StudentIdCardFace card={card} side="front" includeResidentialAddress={includeAddress} includeEmergencyContact={includeEmergencyContact} />
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Back</p>
                  <div className="mx-auto w-full max-w-[85.6mm]">
                    <StudentIdCardFace card={card} side="back" includeResidentialAddress={includeAddress} includeEmergencyContact={includeEmergencyContact} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      <div id="schoolos-id-print-pages" className="hidden" aria-hidden="true">
        {printSheets.map((cards, sheetIndex) => (
          <div className="id-card-print-sheet" key={`sheet-${sheetIndex}`}>
            {cards.map((card, index) => (
              <div className="id-card-print-row" key={card.studentId} style={{ gridRow: index + 1 }}>
                <div className="id-card-print-item">
                  <StudentIdCardFace card={card} side="front" includeResidentialAddress={includeAddress} includeEmergencyContact={includeEmergencyContact} print />
                </div>
                <div className="id-card-print-item">
                  <StudentIdCardFace card={card} side="back" includeResidentialAddress={includeAddress} includeEmergencyContact={includeEmergencyContact} print />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
