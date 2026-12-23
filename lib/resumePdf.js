import { jsPDF } from "jspdf";

// One-click download with REAL text (selectable, ATS readable, small file)
export function downloadResumePdf(root, fileName = "resume.pdf") {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const M = 16;
  const W = 210 - M * 2;
  const BOTTOM = 297 - M;
  let y = M + 4;

  // built-in PDF fonts can't draw emojis or other special symbols
  const clean = (t) =>
    t.replace(/[^\x20-\x7E\u00A0-\u00FF\n•–—‘’“”]/g, "").replace(/[ \t]+/g, " ").trim();

  const space = (need) => {
    if (y + need > BOTTOM) {
      pdf.addPage();
      y = M + 4;
    }
  };

  const write = (text, { size = 10.5, bold = false, center = false, indent = 0, after = 1.5 } = {}) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size);
    const lh = size * 0.47;
    for (const line of pdf.splitTextToSize(text, W - indent)) {
      space(lh);
      pdf.text(line, center ? 105 : M + indent, y, center ? { align: "center" } : undefined);
      y += lh;
    }
    y += after;
  };

  // contact line, with clickable email and links
  const contact = (el) => {
    const text = clean(el.textContent).replace(/^\|\s*/, "");
    pdf.setFont("helvetica", "normal").setFontSize(10);
    const lines = pdf.splitTextToSize(text, W);
    for (const line of lines) {
      const x = 105 - pdf.getTextWidth(line) / 2;
      pdf.text(line, x, y);
      for (const a of el.querySelectorAll("a[href]")) {
        const label = clean(a.textContent);
        const at = line.indexOf(label);
        if (label && at >= 0) {
          pdf.link(x + pdf.getTextWidth(line.slice(0, at)), y - 3.5, pdf.getTextWidth(label), 4.5, {
            url: a.getAttribute("href"),
          });
        }
      }
      y += 4.7;
    }
    y += 2;
  };

  let isName = true;
  for (const el of root.querySelectorAll("h1, h2, h3, p, li")) {
    if (el.tagName === "P" && el.closest("li")) continue;
    const text = clean(el.textContent);
    if (!text) continue;

    if (isName && /^H[12]$/.test(el.tagName)) {
      write(text, { size: 20, bold: true, center: true, after: 0.5 });
      isName = false;
    } else if (el.closest('[align="center"]')) {
      contact(el);
    } else if (el.tagName === "H1" || el.tagName === "H2") {
      y += 3;
      space(18); // keep a heading with its first lines
      write(text.toUpperCase(), { size: 11.5, bold: true, after: 0 });
      pdf.setDrawColor(90).setLineWidth(0.3).line(M, y - 3.6, 210 - M, y - 3.6);
      y += 1.5;
    } else if (el.tagName === "H3") {
      y += 1;
      space(14);
      write(text, { size: 11, bold: true, after: 0.5 });
    } else if (el.tagName === "LI") {
      space(5);
      pdf.setFontSize(10.5).text("•", M + 1, y);
      write(text, { indent: 5, after: 0.5 });
    } else {
      write(text);
    }
  }

  pdf.save(fileName);
}