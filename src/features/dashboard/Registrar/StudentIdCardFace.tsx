import type { StudentIdCardPreview } from "../../../services/api";

type Props = {
  card: StudentIdCardPreview & { qrDataUrl: string };
  side: "front" | "back";
  includeResidentialAddress: boolean;
  includeEmergencyContact: boolean;
  print?: boolean;
};

function SchoolMark({ logoUrl, brandName }: { logoUrl?: string | null; brandName: string }) {
  return logoUrl ? (
    <img src={logoUrl} alt={`${brandName} logo`} className="h-full w-full object-contain" />
  ) : (
    <svg viewBox="0 0 64 48" className="h-full w-full" aria-label={`${brandName} logo`} role="img">
      <path d="M4 13 32 2l28 11-28 12L4 13Z" fill="currentColor" />
      <path d="M12 18v12c11 9 29 9 40 0V18L32 27 12 18Z" fill="currentColor" />
      <path d="M59 15v20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <circle cx="59" cy="38" r="3" fill="currentColor" />
    </svg>
  );
}

function cardStatus(value?: string | null) {
  const normalized = value?.trim().toLowerCase();
  if (normalized === "active" || normalized === "enrolled") return "Active Student";
  if (["graduated", "transferred", "withdrawn", "expelled", "completed"].includes(normalized || "")) {
    return "No Longer Enrolled";
  }
  return "Inactive Student";
}

function Photo({ card }: { card: Props["card"] }) {
  return card.photoUrl ? (
    <img src={card.photoUrl} alt={`${card.fullName} student photo`} className="h-full w-full object-cover" />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-[#e6effc] text-5xl font-bold text-[#173b65]" aria-label="No student photo available">
      {card.fullName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "S"}
    </div>
  );
}

export default function StudentIdCardFace({
  card,
  side,
  includeResidentialAddress,
  includeEmergencyContact,
  print = false,
}: Props) {
  const schoolName = card.school.name || card.school.brandName;
  const printSize = print ? "h-[54mm] w-[85.6mm] rounded-none" : "w-full rounded-2xl";
  const baseClass = `relative isolate aspect-[85.6/54] overflow-hidden border border-slate-200 bg-white text-[#101b36] shadow-sm ${printSize}`;

  if (side === "back") {
    return (
      <article className={`${baseClass} id-card-face`} style={{ containerType: "inline-size" }}>
        <div className="absolute inset-x-0 top-0 h-[23%] bg-[#0b2f61]" />
        <div className="absolute inset-x-0 top-[21%] h-[3.5%] bg-[#1678df]" style={{ clipPath: "polygon(0 10%, 28% 80%, 58% 100%, 100% 10%, 100% 100%, 0 100%)" }} />
        <header className="absolute left-[4%] right-[4%] top-[4%] z-10 flex h-[14%] items-center justify-between text-white">
          <div className="flex min-w-0 items-center gap-[2%]">
            <span className="h-[82%] w-[15%] shrink-0 text-white"><SchoolMark logoUrl={card.school.logoUrl} brandName={card.school.brandName} /></span>
            <div className="min-w-0">
              <p className="truncate text-[clamp(10px,2.1cqw,20px)] font-bold">{card.school.brandName}</p>
              <p className="truncate text-[clamp(7px,1.3cqw,12px)] text-blue-100">{schoolName}</p>
            </div>
          </div>
          <span className="text-right text-[clamp(8px,1.4cqw,14px)] font-semibold">STUDENT<br />VERIFICATION</span>
        </header>

        <div className="absolute bottom-[13%] left-[4%] top-[30%] w-[57%] overflow-hidden">
          <p className="truncate text-[clamp(9px,1.65cqw,16px)] font-bold text-[#173b65]">{card.fullName}</p>
          <p className="mt-[1%] truncate text-[clamp(7px,1.25cqw,12px)] text-slate-600">{card.studentId} · {card.grade || "Grade not recorded"}{card.section ? ` / ${card.section}` : ""}</p>

          <div className="mt-[4%] flex items-start gap-[3%]">
            <svg viewBox="0 0 24 24" className="mt-[1%] h-[8%] w-[8%] shrink-0 text-[#173b65]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" />
            </svg>
            <div className="min-w-0">
              <p className="text-[clamp(7px,1.15cqw,11px)] font-bold uppercase tracking-wide text-slate-500">Residential address</p>
              <p className="mt-[1%] line-clamp-2 break-words text-[clamp(7px,1.15cqw,11px)] leading-tight">
                {!includeResidentialAddress ? "Not included on this card" : card.residentialAddress || "Address not recorded"}
              </p>
            </div>
          </div>

          <div className="mt-[4%] flex items-start gap-[3%]">
            <svg viewBox="0 0 24 24" className="mt-[1%] h-[8%] w-[8%] shrink-0 text-[#173b65]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2.1Z" />
            </svg>
            <div className="min-w-0">
              <p className="text-[clamp(7px,1.15cqw,11px)] font-bold uppercase tracking-wide text-slate-500">Emergency contact</p>
              {!includeEmergencyContact ? (
                <p className="mt-[1%] text-[clamp(7px,1.15cqw,11px)]">Not included on this card</p>
              ) : (
                <>
                  <p className="mt-[1%] truncate text-[clamp(7px,1.15cqw,11px)] font-semibold">{card.emergencyContactName || "Contact not recorded"}</p>
                  <p className="truncate text-[clamp(6px,1.05cqw,10px)] text-slate-600">
                    {[card.emergencyContactRelationship, card.emergencyContactPhone].filter(Boolean).join(" · ") || "Contact details not recorded"}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="absolute bottom-[13%] right-[4%] top-[31%] flex w-[34%] flex-col items-center justify-center border-l border-[#d6a53a] pl-[3%]">
          {card.qrDataUrl ? <img src={card.qrDataUrl} alt="QR code for public student verification" className="aspect-square w-[78%] rounded-md border border-slate-200 bg-white p-[2%]" /> : <div className="aspect-square w-[78%] rounded-md bg-slate-100" />}
          <p className="mt-[3%] text-center text-[clamp(6px,1.05cqw,10px)] font-semibold text-[#173b65]">Scan to verify student</p>
          <span className="mt-[2%] rounded-full border border-[#d6a53a] px-[4%] py-[1%] text-center text-[clamp(5px,.9cqw,9px)] font-bold text-[#173b65]">{cardStatus(card.enrollmentStatus)}</span>
        </div>

        <footer className="absolute inset-x-0 bottom-0 flex h-[10%] items-center justify-center bg-[#0b2f61] px-[4%] text-center text-[clamp(6px,1cqw,10px)] font-medium text-white">
          Keep this card secure · Return to {schoolName} if found
        </footer>
        <div className="absolute inset-0 rounded-[inherit] border-[1.5px] border-[#d6a53a]/70 pointer-events-none" />
      </article>
    );
  }

  return (
    <article className={`${baseClass} id-card-face`} style={{ containerType: "inline-size" }}>
      <div className="absolute inset-x-0 top-0 h-[29%] bg-[#0b2f61]" style={{ clipPath: "polygon(0 0, 100% 0, 100% 76%, 76% 93%, 48% 100%, 20% 91%, 0 79%)" }} />
      <div className="absolute inset-x-0 top-[26%] h-[4%] bg-[#1678df]" style={{ clipPath: "polygon(0 8%, 20% 75%, 48% 100%, 76% 82%, 100% 0, 100% 45%, 76% 100%, 48% 100%, 20% 89%, 0 42%)" }} />
      <header className="absolute left-[5%] right-[4%] top-[6%] z-10 flex h-[17%] items-center text-white">
        <span className="h-full w-[13%] shrink-0"><SchoolMark logoUrl={card.school.logoUrl} brandName={card.school.brandName} /></span>
        <div className="ml-[3%] min-w-0 flex-1">
          <p className="truncate text-[clamp(13px,3cqw,28px)] font-extrabold leading-none">{card.school.brandName}</p>
          <p className="mt-[2%] truncate text-[clamp(6px,1.2cqw,12px)] text-blue-100">{card.school.tagline || "Smart School Management"}</p>
        </div>
        <div className="mx-[3%] h-[85%] w-px bg-white/70" />
        <p className="w-[30%] text-[clamp(8px,1.6cqw,16px)] font-semibold leading-tight">Student<br />Identification Card</p>
      </header>

      <div className="absolute bottom-[21%] left-[4%] top-[31%] w-[30%] overflow-hidden rounded-[6%] border-[3px] border-[#174982] bg-white">
        <Photo card={card} />
      </div>

      <div className="absolute bottom-[20%] left-[38%] right-[4%] top-[32%] flex flex-col justify-between">
        {[
          ["Student ID", card.studentId],
          ["Name", card.fullName],
          ["Grade", card.grade || "Not recorded"],
          ["Section", card.section || "Not recorded"],
        ].map(([label, value]) => (
          <div key={label} className="grid min-w-0 grid-cols-[36%_64%] items-center gap-[2%]">
            <span className="truncate text-[clamp(8px,1.65cqw,16px)] text-[#17233f]">{label}:</span>
            <span className="truncate text-[clamp(8px,1.75cqw,17px)] font-bold text-[#10172c]">{value}</span>
          </div>
        ))}
      </div>

      <footer className="absolute inset-x-0 bottom-0 flex h-[21%] items-center bg-[#0b2f61] px-[5%] text-white" style={{ clipPath: "polygon(0 18%, 20% 0, 49% 0, 75% 16%, 100% 10%, 100% 100%, 0 100%)" }}>
        <div className="flex w-[12%] items-center justify-center">
          <svg viewBox="0 0 48 42" className="w-[72%] text-white" fill="none" stroke="currentColor" strokeWidth="2.7" aria-hidden="true">
            <path d="M24 9C18 3 10 3 3 5v29c8-2 15-1 21 5 6-6 13-7 21-5V5c-7-2-15-2-21 4Z" />
            <path d="M24 9v30" />
          </svg>
        </div>
        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-[clamp(7px,1.35cqw,13px)] font-bold">{schoolName}</p>
          <p className="truncate text-[clamp(5px,1cqw,10px)] text-blue-100">
            {[card.school.address, card.school.phone].filter(Boolean).join(" · ") || "School address and phone not configured"}
          </p>
          {card.school.tagline && <p className="truncate text-[clamp(5px,.95cqw,9px)] italic text-blue-100">{card.school.tagline}</p>}
        </div>
        <div className="ml-[3%] flex h-[70%] w-[12%] items-center justify-center rounded-full border-2 border-white/80 text-center text-[clamp(5px,.9cqw,9px)] font-bold text-white">
          School<br />OS
        </div>
      </footer>
    </article>
  );
}
