import { Document, Paragraph, TextRun, HeadingLevel, Packer, AlignmentType } from "docx";
import { Tables } from "@/integrations/supabase/types";

type Paper = Tables<"papers">;

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadTxt(paper: Paper) {
  const sections = [
    `TITLE: ${paper.title || "Untitled"}`,
    `\nABSTRACT\n${paper.abstract || ""}`,
    `\nKEYWORDS: ${paper.keywords?.join(", ") || ""}`,
    `\n1. INTRODUCTION\n${paper.introduction || ""}`,
    `\n2. LITERATURE REVIEW\n${paper.literature_review || ""}`,
    `\n3. METHODOLOGY\n${paper.methodology || ""}`,
    `\n4. IMPLEMENTATION\n${paper.implementation || ""}`,
    `\n5. RESULTS AND DISCUSSION\n${paper.results || ""}`,
    `\n6. CONCLUSION\n${paper.conclusion || ""}`,
    `\n7. FUTURE WORK\n${paper.future_work || ""}`,
    `\nREFERENCES\n${paper.references_list || ""}`,
  ];
  const blob = new Blob([sections.join("\n")], { type: "text/plain" });
  downloadBlob(blob, `${paper.title || "paper"}.txt`);
}

export async function downloadDocx(paper: Paper) {
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          children: [new TextRun({ text: paper.title || "Untitled", bold: true, size: 32, font: "Times New Roman" })],
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
        }),
        ...createSection("Abstract", paper.abstract),
        new Paragraph({
          children: [new TextRun({ text: `Keywords: ${paper.keywords?.join(", ") || ""}`, italics: true, size: 22, font: "Times New Roman" })],
          spacing: { after: 300 },
        }),
        ...createSection("1. Introduction", paper.introduction),
        ...createSection("2. Literature Review", paper.literature_review),
        ...createSection("3. Methodology", paper.methodology),
        ...createSection("4. Implementation", paper.implementation),
        ...createSection("5. Results and Discussion", paper.results),
        ...createSection("6. Conclusion", paper.conclusion),
        ...createSection("7. Future Work", paper.future_work),
        ...createSection("References", paper.references_list),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, `${paper.title || "paper"}.docx`);
}

function createSection(heading: string, content: string | null): Paragraph[] {
  return [
    new Paragraph({
      children: [new TextRun({ text: heading, bold: true, size: 26, font: "Times New Roman" })],
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 400, after: 200 },
    }),
    ...((content || "").split("\n").filter(Boolean).map(
      (p) => new Paragraph({
        children: [new TextRun({ text: p, size: 24, font: "Times New Roman" })],
        spacing: { after: 200 },
      })
    )),
  ];
}

export function downloadPdf(paper: Paper) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  const font = paper.font_family || "Times New Roman";
  const size = paper.font_size || 12;

  printWindow.document.write(`
    <html><head><title>${paper.title || "Paper"}</title>
    <style>
      body { font-family: "${font}", serif; font-size: ${size}pt; line-height: 1.6; max-width: 800px; margin: 40px auto; padding: 40px; color: #000; }
      h1 { text-align: center; font-size: ${size + 6}pt; margin-bottom: 20px; }
      h2 { font-size: ${size + 2}pt; margin-top: 24px; }
      .keywords { font-style: italic; margin-bottom: 20px; }
      p { text-align: justify; margin-bottom: 12px; }
    </style></head><body>
    <h1>${paper.title || "Untitled"}</h1>
    <h2>Abstract</h2>${formatText(paper.abstract)}
    <p class="keywords"><strong>Keywords:</strong> ${paper.keywords?.join(", ") || ""}</p>
    <h2>1. Introduction</h2>${formatText(paper.introduction)}
    <h2>2. Literature Review</h2>${formatText(paper.literature_review)}
    <h2>3. Methodology</h2>${formatText(paper.methodology)}
    <h2>4. Implementation</h2>${formatText(paper.implementation)}
    <h2>5. Results and Discussion</h2>${formatText(paper.results)}
    <h2>6. Conclusion</h2>${formatText(paper.conclusion)}
    <h2>7. Future Work</h2>${formatText(paper.future_work)}
    <h2>References</h2>${formatText(paper.references_list)}
    </body></html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 500);
}

function formatText(text: string | null): string {
  if (!text) return "<p></p>";
  return text.split("\n").filter(Boolean).map(p => `<p>${p}</p>`).join("");
}