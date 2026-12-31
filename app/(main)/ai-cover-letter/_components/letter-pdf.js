import { jsPDF } from "jspdf";

// One-click download with real, selectable text (same method as the resume PDF)
export function downloadLetterPdf(root, fileName = "Cover-Letter.pdf") {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const M = 22;
  let y = M + 4;

  // built-in PDF fonts can't draw emojis or other special symbols
  const clean = (t) =>
    t.replace(/[^\x20-\x7E\u00A0-\u00FF\n•–—‘’“”]/g, "").replace(/[ \t]+/g, " ").trim();

  pdf.setFont("helvetica", "normal").setFontSize(11);
  for (const el of root.querySelectorAll("h1, h2, h3, p, li")) {
    if (el.tagName === "P" && el.closest("li")) continue;
    const text = clean(el.textContent);
    if (!text) continue;

    const bullet = el.tagName === "LI";
    pdf.setFont("helvetica", el.tagName.startsWith("H") ? "bold" : "normal");
    pdf.splitTextToSize(text, 210 - M * 2 - (bullet ? 5 : 0)).forEach((line, i) => {
      if (y > 297 - M) {
        pdf.addPage();
        y = M + 4;
      }
      if (bullet && i === 0) pdf.text("•", M, y);
      pdf.text(line, bullet ? M + 5 : M, y);
      y += 5.6;
    });
    y += bullet ? 1 : 4;
  }

  pdf.save(fileName);
}
