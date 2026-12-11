import PDFDocument from "pdfkit";
import { contentHash } from "./esign";

export type SignedAgreement = {
  number: string;
  snapshot: string;
  signerName: string;
  signerTitle: string | null;
  signerEmail: string | null;
  signedAt: string;
  ip: string | null;
  userAgent: string | null;
};

const ink = "#191b1e";
const muted = "#535b63";
const rule = "#dfe3e6";
const margin = 58;

export function signedAgreementPdf(agreement: SignedAgreement): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const pdf = new PDFDocument({
      size: "LETTER", margin, bufferPages: true,
      info: { Title: `Signed service agreement ${agreement.number}`, Author: "Cinder", CreationDate: new Date(agreement.signedAt) },
    });
    const chunks: Buffer[] = [];
    pdf.on("data", chunk => chunks.push(chunk));
    pdf.on("error", reject);
    pdf.on("end", () => resolve(Buffer.concat(chunks)));

    const width = pdf.page.width - 2 * margin;
    function sectionTitle(label: string, title: string) {
      pdf.fillColor(ink).font("Helvetica-Bold").fontSize(10).text("CINDER");
      pdf.moveDown(1.8).fillColor(muted).font("Helvetica").fontSize(10)
        .text(`${label}   /   ${agreement.number}`);
      pdf.moveDown(0.4).fillColor(ink).font("Helvetica-Bold").fontSize(26).text(title);
      const y = pdf.y + 12;
      pdf.save().strokeColor(rule).moveTo(margin, y).lineTo(margin + width, y).stroke().restore();
      pdf.y = y + 17;
    }

    sectionTitle("Agreement", "Signed service agreement");
    for (const line of agreement.snapshot.split(/\r?\n/)) {
      const heading = /^#{1,4}\s+/.test(line);
      const text = line.replace(/^#{1,4}\s+/, "").replace(/\*\*(.*?)\*\*/g, "$1");
      if (!text.trim()) { pdf.y += 7; continue; }
      if (heading) {
        pdf.font("Helvetica-Bold").fontSize(13);
        const height = pdf.heightOfString(text, { width, lineGap: 3 });
        if (pdf.y + height + 28 > pdf.page.height - margin) pdf.addPage();
        pdf.moveDown(0.25).text(text, { width, lineGap: 3 }).moveDown(0.15);
      } else {
        pdf.font("Helvetica").fontSize(11).text(text, { width, lineGap: 4 });
      }
    }

    pdf.addPage();
    sectionTitle("Electronic signature record", "Signature certificate");
    pdf.fillColor(ink).font("Helvetica-Oblique").fontSize(24)
      .text(agreement.signerName, { width, lineGap: 3 });
    pdf.moveDown(1);

    const entries: [string, string | null][] = [
      ["Signer", agreement.signerName],
      ["Title", agreement.signerTitle],
      ["Email", agreement.signerEmail],
      ["Signed at (UTC)", agreement.signedAt],
      ["IP address", agreement.ip],
      ["Browser", agreement.userAgent],
      ["SHA-256 fingerprint", contentHash(agreement.snapshot)],
    ];
    for (const [label, value] of entries) {
      if (!value) continue;
      pdf.fillColor(muted).font("Helvetica-Bold").fontSize(10).text(label, { width });
      pdf.moveDown(0.25).fillColor(ink).font(label === "SHA-256 fingerprint" ? "Courier" : "Helvetica")
        .fontSize(11).text(value, { width, lineGap: 3 }).moveDown(0.9);
    }

    const pages = pdf.bufferedPageRange();
    for (let page = 0; page < pages.count; page++) {
      pdf.switchToPage(pages.start + page);
      const y = pdf.page.height - 39;
      pdf.save().strokeColor(rule).moveTo(margin, y - 6).lineTo(margin + width, y - 6).stroke().restore();
      const bottom = pdf.page.margins.bottom;
      pdf.page.margins.bottom = 0;
      pdf.fillColor(muted).font("Helvetica").fontSize(9)
        .text(`${agreement.number}   ·   ${page + 1} / ${pages.count}`, margin, y, { width, lineBreak: false });
      pdf.page.margins.bottom = bottom;
    }
    pdf.file(Buffer.from(agreement.snapshot, "utf8"), {
      name: "signed-agreement.txt",
      description: "Exact agreement text recorded at signing",
      type: "text/plain",
    });
    pdf.end();
  });
}
