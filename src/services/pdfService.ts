import jsPDF from "jspdf";
import { Paper } from "../types";

export const downloadPaperAsPDF = (paper: Paper, includeAnswers: boolean = false, fontFamily: string = "helvetica") => {
  const doc = new jsPDF();
  let y = 25;
  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();

  const addText = (text: string, size: number, style: "normal" | "bold" = "normal", color: [number, number, number] = [0, 0, 0]) => {
    doc.setFontSize(size);
    doc.setFont(fontFamily, style);
    doc.setTextColor(color[0], color[1], color[2]);
    const splitText = doc.splitTextToSize(text, pageWidth - margin * 2);
    
    if (y + (splitText.length * 7) > 275) {
      doc.addPage();
      y = 25;
    }
    
    doc.text(splitText, margin, y);
    y += (splitText.length * 7) + 5;
  };

  // Border and Styling
  doc.setDrawColor(200, 200, 200);
  doc.rect(margin - 5, 10, pageWidth - (margin - 5) * 2, 277);

  // Header Section
  addText(paper.board.toUpperCase(), 10, "bold", [100, 100, 100]);
  y -= 2;
  addText(paper.title, 26, "bold");
  addText(`${paper.level} examination in ${paper.subject.toUpperCase()}`, 14, "normal", [80, 80, 80]);
  
  if (paper.paperName) {
    addText(paper.paperName, 12, "bold", [50, 50, 50]);
  }

  y += 10;
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;

  // Instructions Box
  doc.setFillColor(245, 245, 245);
  doc.rect(margin, y, pageWidth - margin * 2, 45, "F");
  const oldY = y;
  y += 10;
  addText("Instructions to Candidates:", 10, "bold");
  addText(`• Total time available: ${paper.durationMinutes} minutes`, 9);
  addText(`• Total marks for this paper: ${paper.totalMarks}`, 9);
  addText("• Use black or blue ink only.", 9);
  addText("• Answer ALL questions in the spaces provided.", 9);
  y = oldY + 55;

  paper.questions.forEach((q, i) => {
    // Question header with marks on right
    doc.setFont(fontFamily, "bold");
    doc.setFontSize(12);
    const qLabel = `Question ${i + 1}`;
    const marksLabel = `(${q.marks} marks)`;
    doc.text(qLabel, margin, y);
    const marksWidth = doc.getTextWidth(marksLabel);
    doc.text(marksLabel, pageWidth - margin - marksWidth, y);
    y += 10;

    addText(q.text, 11, "normal");
    
    // Add lines for answer - provide ample space
    // GCSE/A-level papers usually give roughly 1.5 lines per mark for short answers, 2-3 for extended
    const lineCount = q.type === "extended" ? 25 : Math.max(4, q.marks * 3);
    
    doc.setDrawColor(220, 220, 220);
    for (let j = 0; j < lineCount; j++) {
      if (y + 10 > 275) {
        doc.addPage();
        doc.setDrawColor(200, 200, 200);
        doc.rect(margin - 5, 10, pageWidth - (margin - 5) * 2, 277);
        y = 25;
      }
      doc.line(margin + 5, y + 5, pageWidth - margin - 5, y + 5);
      y += 8;
    }
    y += 15;
  });

  if (includeAnswers) {
    doc.addPage();
    doc.setDrawColor(200, 200, 200);
    doc.rect(margin - 5, 10, pageWidth - (margin - 5) * 2, 277);
    y = 25;
    addText("MARK SCHEME & MODEL ANSWERS", 20, "bold");
    y += 10;
    
    paper.questions.forEach((q, i) => {
      addText(`Q${i + 1} Mark Scheme:`, 11, "bold", [0, 97, 164]);
      addText(q.markScheme || "Not available", 10);
      y += 2;
      addText(`Model Answer:`, 10, "bold", [83, 95, 112]);
      addText(q.modelAnswer || "Not available", 10);
      y += 10;
      doc.line(margin, y, pageWidth - margin, y);
      y += 10;
    });
  }

  doc.save(`${paper.board}_${paper.subject}_Practice_Paper.pdf`);
};
