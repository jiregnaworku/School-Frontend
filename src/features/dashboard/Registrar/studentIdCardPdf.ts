import type { StudentIdCardPreview } from "../../../services/api";

export type PrintableStudentCard = StudentIdCardPreview & { qrDataUrl: string };

const cardWidthMm = 85.6;
const cardHeightMm = 54;
const rasterWidth = Math.round(cardWidthMm / 25.4 * 300);
const rasterHeight = Math.round(cardHeightMm / 25.4 * 300);

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function imageAsDataUrl(url: string, label: string) {
  if (url.startsWith("data:")) return url;
  const response = await fetch(url, { mode: "cors", credentials: "omit" });
  if (!response.ok) throw new Error(`Could not load ${label} for the PDF.`);

  const blob = await response.blob();
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string"
      ? resolve(reader.result)
      : reject(new Error(`Could not read ${label} for the PDF.`));
    reader.onerror = () => reject(new Error(`Could not read ${label} for the PDF.`));
    reader.readAsDataURL(blob);
  });
}

function wrapText(value: string, maxCharacters: number, maxLines: number) {
  const words = value.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxCharacters && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    const last = lines.length - 1;
    lines[last] = `${lines[last].slice(0, Math.max(0, maxCharacters - 1))}…`;
  }
  return lines;
}

function svgLines(text: string | null | undefined, x: number, y: number, width: number, fontSize: number, maxLines = 2) {
  if (!text) return "";
  const wrapped = wrapText(text, Math.max(8, Math.floor(width / (fontSize * 0.53))), maxLines);
  return `<text x="${x}" y="${y}" fill="#17233f" font-family="Arial, Helvetica, sans-serif" font-size="${fontSize}">${wrapped
    .map((line, index) => `<tspan x="${x}" dy="${index === 0 ? 0 : fontSize + 3}">${escapeXml(line)}</tspan>`)
    .join("")}</text>`;
}

function statusText(status?: string | null) {
  const value = status?.trim().toLowerCase();
  if (value === "active" || value === "enrolled") return "Active Student";
  if (["graduated", "transferred", "withdrawn", "expelled", "completed"].includes(value || "")) {
    return "No Longer Enrolled";
  }
  return "Inactive Student";
}

function frontSvg(card: PrintableStudentCard, photoData: string | null, logoData: string | null) {
  const schoolName = card.school.name || card.school.brandName;
  const schoolContact = [card.school.address, card.school.phone].filter(Boolean).join(" · ");
  const logo = logoData
    ? `<image href="${logoData}" x="36" y="34" width="104" height="70" preserveAspectRatio="xMidYMid meet"/>`
    : `<path d="M38 52 86 31l48 21-48 21-48-21Zm14 10v23c20 17 48 17 68 0V62L86 80 52 62Zm69-6v35" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>`;
  const photo = photoData
    ? `<image href="${photoData}" x="40" y="173" width="230" height="282" preserveAspectRatio="xMidYMid slice"/>`
    : `<rect x="40" y="173" width="230" height="282" fill="#e6effc"/><text x="155" y="329" text-anchor="middle" fill="#173b65" font-family="Arial, Helvetica, sans-serif" font-size="46" font-weight="700">${escapeXml(card.fullName.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "S")}</text>`;

  const values = [
    ["Student ID", card.studentId],
    ["Name", card.fullName],
    ["Grade", card.grade || "Not recorded"],
    ["Section", card.section || "Not recorded"],
  ];
  const fieldMarkup = values.map(([label, value], index) => {
    const y = 207 + index * 48;
    const estimatedWidth = value.length * 12;
    const fitAttributes = estimatedWidth > 305 ? 'textLength="305" lengthAdjust="spacingAndGlyphs"' : "";
    const valueSize = estimatedWidth > 305 ? 17 : 23;
    return `<text x="300" y="${y}" fill="#17233f" font-family="Arial, Helvetica, sans-serif" font-size="22">${escapeXml(label)}:</text><text x="505" y="${y}" fill="#10172c" font-family="Arial, Helvetica, sans-serif" font-size="${valueSize}" font-weight="700" ${fitAttributes}>${escapeXml(value)}</text>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${rasterWidth}" height="${rasterHeight}" viewBox="0 0 856 540">
    <defs><clipPath id="card"><rect x="2" y="2" width="852" height="536" rx="26"/></clipPath><clipPath id="portrait"><rect x="40" y="173" width="230" height="282" rx="23"/></clipPath></defs>
    <g clip-path="url(#card)">
      <rect width="856" height="540" fill="#f8faff"/>
      <path d="M0 0H856V115C640 165 255 163 0 126Z" fill="#0b2f61"/>
      <path d="M0 131C210 159 596 178 856 124" fill="none" stroke="#1678df" stroke-width="9"/>
      ${logo}
      <text x="158" y="74" fill="#fff" font-family="Arial, Helvetica, sans-serif" font-size="43" font-weight="700">${escapeXml(card.school.brandName)}</text>
      <text x="160" y="103" fill="#dbeafe" font-family="Arial, Helvetica, sans-serif" font-size="17">${escapeXml(card.school.tagline || "Smart School Management")}</text>
      <path d="M512 35V124" stroke="#fff" stroke-width="2"/>
      <text x="536" y="70" fill="#fff" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="600">Student</text>
      <text x="536" y="98" fill="#fff" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="600">Identification Card</text>
      <rect x="36" y="169" width="238" height="290" rx="25" fill="#fff" stroke="#174982" stroke-width="4"/>
      <g clip-path="url(#portrait)">${photo}</g>
      ${fieldMarkup}
      <path d="M0 463C135 448 202 420 340 431c132 10 227 57 516 12V540H0Z" fill="#0b2f61"/>
      <path d="M0 456C148 443 205 417 341 427c136 10 227 57 515 11" fill="none" stroke="#1678df" stroke-width="5"/>
      <path d="M50 485h44v30H50Zm22-3v37m-21-26c12-8 22-4 22 0 0-4 10-8 22 0" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
      <text x="124" y="498" fill="#fff" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700">${escapeXml(schoolName)}</text>
      ${schoolContact ? `<text x="124" y="518" fill="#dbeafe" font-family="Arial, Helvetica, sans-serif" font-size="11">${escapeXml(schoolContact)}</text>` : ""}
      ${card.school.tagline ? `<text x="124" y="534" fill="#dbeafe" font-family="Arial, Helvetica, sans-serif" font-size="10" font-style="italic">${escapeXml(card.school.tagline)}</text>` : ""}
      <circle cx="776" cy="485" r="44" fill="none" stroke="#fff" stroke-width="3"/>
      <circle cx="776" cy="485" r="38" fill="none" stroke="#d6a53a" stroke-width="2"/>
      <path d="m751 476 25-11 25 11-25 11-25-11Zm9 9v12c10 8 22 8 32 0v-12l-16 7-16-7Z" fill="#fff"/>
      <text x="776" y="509" text-anchor="middle" fill="#fff" font-family="Arial, Helvetica, sans-serif" font-size="11" font-weight="700">${escapeXml(card.school.brandName)}</text>
    </g>
  </svg>`;
}

function backSvg(card: PrintableStudentCard, qrData: string, logoData: string | null, includeResidentialAddress: boolean, includeEmergencyContact: boolean) {
  const schoolName = card.school.name || card.school.brandName;
  const address = includeResidentialAddress ? card.residentialAddress || "Address not recorded" : "Not included on this card";
  const emergencyName = includeEmergencyContact ? card.emergencyContactName || "Contact not recorded" : "Not included on this card";
  const emergencyDetails = includeEmergencyContact
    ? [card.emergencyContactRelationship, card.emergencyContactPhone].filter(Boolean).join(" · ") || "Contact details not recorded"
    : "";
  const logo = logoData
    ? `<image href="${logoData}" x="38" y="27" width="50" height="42" preserveAspectRatio="xMidYMid meet"/>`
    : `<path d="M38 45 63 33l25 12-25 12-25-12Zm7 7v12c11 9 25 9 36 0V52L63 61 45 52Z" fill="#fff"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${rasterWidth}" height="${rasterHeight}" viewBox="0 0 856 540">
    <defs><clipPath id="card"><rect x="2" y="2" width="852" height="536" rx="26"/></clipPath></defs>
    <g clip-path="url(#card)">
      <rect width="856" height="540" fill="#f8faff"/>
      <path d="M0 0H856V110C670 137 175 137 0 112Z" fill="#0b2f61"/>
      <path d="M0 116C216 141 620 145 856 110" fill="none" stroke="#1678df" stroke-width="8"/>
      ${logo}
      <text x="101" y="54" fill="#fff" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="700">${escapeXml(card.school.brandName)}</text>
      <text x="101" y="79" fill="#dbeafe" font-family="Arial, Helvetica, sans-serif" font-size="14">${escapeXml(schoolName)}</text>
      <text x="813" y="56" text-anchor="end" fill="#fff" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700">STUDENT VERIFICATION</text>
      <text x="36" y="164" fill="#173b65" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700">${escapeXml(card.fullName)}</text>
      <text x="36" y="188" fill="#64748b" font-family="Arial, Helvetica, sans-serif" font-size="13">${escapeXml(card.studentId)} · ${escapeXml(card.grade || "Grade not recorded")}${card.section ? ` / ${escapeXml(card.section)}` : ""}</text>
      <path d="M486 151V448" stroke="#d6a53a" stroke-width="2"/>
      <path d="M48 220v-7a13 13 0 0 1 26 0v7m-31 0h36v34H43z" fill="none" stroke="#173b65" stroke-width="3" stroke-linejoin="round"/>
      <text x="97" y="222" fill="#64748b" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700">RESIDENTIAL ADDRESS</text>
      ${svgLines(address, 97, 245, 354, 13, 3)}
      <path d="M47 319c0-20 29-20 29 0 0 12-14 25-14 25s-15-13-15-25Zm7 0a7 7 0 1 0 14 0 7 7 0 0 0-14 0" fill="none" stroke="#173b65" stroke-width="3"/>
      <text x="97" y="321" fill="#64748b" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700">EMERGENCY CONTACT</text>
      <text x="97" y="347" fill="#17233f" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700">${escapeXml(emergencyName)}</text>
      <text x="97" y="369" fill="#17233f" font-family="Arial, Helvetica, sans-serif" font-size="13">${escapeXml(emergencyDetails)}</text>
      <image href="${qrData}" x="555" y="166" width="218" height="218" preserveAspectRatio="xMidYMid meet"/>
      <text x="664" y="407" text-anchor="middle" fill="#173b65" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700">Scan to verify student</text>
      <rect x="554" y="424" width="220" height="31" rx="15" fill="#fff" stroke="#d6a53a" stroke-width="2"/>
      <text x="664" y="445" text-anchor="middle" fill="#173b65" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="700">${escapeXml(statusText(card.enrollmentStatus))}</text>
      <path d="M0 482H856V540H0Z" fill="#0b2f61"/>
      <text x="428" y="516" text-anchor="middle" fill="#fff" font-family="Arial, Helvetica, sans-serif" font-size="13">Keep this card secure · Return to ${escapeXml(schoolName)} if found</text>
      <rect x="2" y="2" width="852" height="536" rx="26" fill="none" stroke="#d6a53a" stroke-width="2"/>
    </g>
  </svg>`;
}

async function svgToPng(svg: string) {
  const imageUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = new Image();
    image.src = imageUrl;
    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = rasterWidth;
    canvas.height = rasterHeight;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("The browser could not prepare the print-ready card image.");
    context.drawImage(image, 0, 0, rasterWidth, rasterHeight);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

export async function createStudentIdCardPdf(
  cards: PrintableStudentCard[],
  includeResidentialAddress: boolean,
  includeEmergencyContact: boolean
) {
  if (cards.length === 0) throw new Error("Select at least one student before generating a PDF.");

  const { default: jsPDF } = await import("jspdf");
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: [cardWidthMm, cardHeightMm],
    compress: true,
  });

  for (const [index, card] of cards.entries()) {
    const [photo, logo] = await Promise.all([
      card.photoUrl ? imageAsDataUrl(card.photoUrl, `photo for ${card.fullName}`) : Promise.resolve(null),
      card.school.logoUrl ? imageAsDataUrl(card.school.logoUrl, "configured school logo") : Promise.resolve(null),
    ]);
    if (index > 0) pdf.addPage([cardWidthMm, cardHeightMm], "landscape");
    pdf.addImage(await svgToPng(frontSvg(card, photo, logo)), "PNG", 0, 0, cardWidthMm, cardHeightMm);
    pdf.addPage([cardWidthMm, cardHeightMm], "landscape");
    pdf.addImage(
      await svgToPng(backSvg(card, card.qrDataUrl, logo, includeResidentialAddress, includeEmergencyContact)),
      "PNG",
      0,
      0,
      cardWidthMm,
      cardHeightMm
    );
  }

  return pdf;
}
