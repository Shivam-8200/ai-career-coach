import { jsPDF } from "jspdf";
import { resourcesFor } from "./resources";

// page 1: flow diagram, next pages: to-do list with tick boxes
export function downloadRoadmapPdf(roadmap, done = {}) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const clean = (t) => String(t).replace(/[–—]/g, "-").replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "").trim();
  const text = (t, size, bold) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size);
    return pdf.splitTextToSize(clean(t), 170);
  };
  let y = 22;
  const room = (need) => {
    if (y + need > 280) {
      pdf.addPage();
      y = 22;
    }
  };

  const title = text(roadmap.title, 18, true);
  pdf.text(title, 105, y, { align: "center" });
  y += title.length * 8 + 4;

  roadmap.stages.forEach((s, i) => {
    room(30);
    if (i > 0 && y > 22) {
      pdf.line(105, y, 105, y + 8);
      pdf.triangle(103, y + 6, 107, y + 6, 105, y + 9, "F");
      y += 10;
    }
    pdf.roundedRect(45, y, 120, 17, 3, 3);
    pdf.text(text(`${i + 1}. ${s.title}`, 11, true)[0] || "", 105, y + 7, { align: "center" });
    pdf.text(text(s.duration, 9)[0] || "", 105, y + 13, { align: "center" });
    y += 18;
  });

  pdf.addPage();
  y = 22;
  roadmap.stages.forEach((s, i) => {
    const goal = text(s.goal, 10);
    room(20 + goal.length * 5);
    pdf.text(text(`${i + 1}. ${s.title} (${s.duration})`, 13, true), 20, y);
    y += 7;
    const lines = text(s.goal, 10);
    pdf.text(lines, 20, y);
    y += lines.length * 5 + 3;

    const para = (label, value) => {
      if (!value) return;
      const rows = text(`${label}: ${value}`, 10);
      room(rows.length * 5);
      pdf.text(rows, 20, y);
      y += rows.length * 5 + 1;
    };
    para("Why it matters", s.why);
    (s.skills || []).forEach((skill) => {
      para(`Skill - ${skill.name}`, skill.learn);
      room(6);
      let x = 24;
      pdf.setTextColor(30, 80, 200);
      resourcesFor(skill.name).forEach(([label, url]) => {
        pdf.textWithLink(label, x, y, { url });
        x += pdf.getTextWidth(label) + 6;
      });
      pdf.setTextColor(0);
      y += 6;
    });
    para("Optional", (s.optional || []).join(", "));
    y += 2;
    s.tasks.forEach((task, j) => {
      pdf.setFont("helvetica", "normal").setFontSize(10.5);
      const rows = pdf.splitTextToSize(clean(task), 160);
      room(rows.length * 5 + 2);
      pdf.rect(20, y - 3.2, 3.6, 3.6);
      if (done[`${i}-${j}`]) pdf.text("x", 20.9, y - 0.3);
      pdf.text(rows, 27, y);
      y += rows.length * 5 + 2;
    });
    para("Mini project", s.project);
    para("Move on when", s.ready);
    y += 6;
  });

  pdf.save("Career-Roadmap.pdf");
}
