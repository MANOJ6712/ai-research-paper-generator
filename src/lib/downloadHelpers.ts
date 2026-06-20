import { Document, Paragraph, TextRun, HeadingLevel, Packer, AlignmentType, ImageRun } from "docx";
import { Tables } from "@/integrations/supabase/types";

type Paper = Tables<"papers">;

interface PaperImage {
  id: string;
  image_url: string;
  caption: string | null;
  section: string;
  position: number;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    return escapeHtml(url);
  } catch {
    return "";
  }
}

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

async function fetchImageAsBuffer(url: string): Promise<{ buffer: ArrayBuffer; type: string } | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    const contentType = res.headers.get("content-type") || "image/png";
    const type = contentType.includes("jpeg") || contentType.includes("jpg") ? "jpg" : "png";
    return { buffer, type };
  } catch {
    return null;
  }
}

function getImagesForSection(images: PaperImage[], section: string): PaperImage[] {
  return images.filter((img) => img.section === section).sort((a, b) => a.position - b.position);
}

async function createImageParagraphs(images: PaperImage[], section: string): Promise<Paragraph[]> {
  const sectionImages = getImagesForSection(images, section);
  const paragraphs: Paragraph[] = [];

  for (const img of sectionImages) {
    const imgData = await fetchImageAsBuffer(img.image_url);
    if (!imgData) continue;

    paragraphs.push(
      new Paragraph({
        children: [
          new ImageRun({
            type: imgData.type as "jpg" | "png",
            data: imgData.buffer,
            transformation: { width: 500, height: 350 },
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 100 },
      })
    );

    if (img.caption) {
      paragraphs.push(
        new Paragraph({
          children: [new TextRun({ text: img.caption, italics: true, size: 20, font: "Times New Roman" })],
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
        })
      );
    }
  }

  return paragraphs;
}

export async function downloadDocx(paper: Paper, images: PaperImage[] = []) {
  const sectionData: Array<{ heading: string; content: string | null; key: string }> = [
    { heading: "Abstract", content: paper.abstract, key: "abstract" },
    { heading: "1. Introduction", content: paper.introduction, key: "introduction" },
    { heading: "2. Literature Review", content: paper.literature_review, key: "literature_review" },
    { heading: "3. Methodology", content: paper.methodology, key: "methodology" },
    { heading: "4. Implementation", content: paper.implementation, key: "implementation" },
    { heading: "5. Results and Discussion", content: paper.results, key: "results" },
    { heading: "6. Conclusion", content: paper.conclusion, key: "conclusion" },
    { heading: "7. Future Work", content: paper.future_work, key: "future_work" },
    { heading: "References", content: paper.references_list, key: "references_list" },
  ];

  const children: Paragraph[] = [
    new Paragraph({
      children: [new TextRun({ text: paper.title || "Untitled", bold: true, size: 32, font: "Times New Roman" })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    }),
  ];

  for (const sec of sectionData) {
    children.push(...createSection(sec.heading, sec.content));
    const imgParagraphs = await createImageParagraphs(images, sec.key);
    children.push(...imgParagraphs);

    if (sec.key === "abstract") {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: `Keywords: ${paper.keywords?.join(", ") || ""}`, italics: true, size: 22, font: "Times New Roman" })],
          spacing: { after: 300 },
        })
      );
    }
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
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

export function downloadPdf(paper: Paper, images: PaperImage[] = []) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  const font = paper.font_family || "Times New Roman";
  const size = paper.font_size || 12;

  const sectionData = [
    { heading: "Abstract", content: paper.abstract, key: "abstract" },
    { heading: "1. Introduction", content: paper.introduction, key: "introduction" },
    { heading: "2. Literature Review", content: paper.literature_review, key: "literature_review" },
    { heading: "3. Methodology", content: paper.methodology, key: "methodology" },
    { heading: "4. Implementation", content: paper.implementation, key: "implementation" },
    { heading: "5. Results and Discussion", content: paper.results, key: "results" },
    { heading: "6. Conclusion", content: paper.conclusion, key: "conclusion" },
    { heading: "7. Future Work", content: paper.future_work, key: "future_work" },
    { heading: "References", content: paper.references_list, key: "references_list" },
  ];

  let body = `<h1>${escapeHtml(paper.title || "Untitled")}</h1>`;

  for (const sec of sectionData) {
    body += `<h2>${escapeHtml(sec.heading)}</h2>${formatText(sec.content)}`;

    // Add images for this section
    const sectionImages = getImagesForSection(images, sec.key);
    for (const img of sectionImages) {
      const safeUrl = sanitizeUrl(img.image_url);
      if (!safeUrl) continue;
      body += `<div class="figure"><img src="${safeUrl}" style="max-width:100%;height:auto;" />`;
      if (img.caption) body += `<p class="caption">${escapeHtml(img.caption)}</p>`;
      body += `</div>`;
    }

    if (sec.key === "abstract") {
      body += `<p class="keywords"><strong>Keywords:</strong> ${escapeHtml(paper.keywords?.join(", ") || "")}</p>`;
    }
  }

  printWindow.document.write(`
    <html><head><title>${escapeHtml(paper.title || "Paper")}</title>
    <style>
      body { font-family: "${font}", serif; font-size: ${size}pt; line-height: 1.6; max-width: 800px; margin: 40px auto; padding: 40px; color: #000; }
      h1 { text-align: center; font-size: ${size + 6}pt; margin-bottom: 20px; }
      h2 { font-size: ${size + 2}pt; margin-top: 24px; }
      .keywords { font-style: italic; margin-bottom: 20px; }
      p { text-align: justify; margin-bottom: 12px; }
      .figure { text-align: center; margin: 16px 0; }
      .figure img { max-width: 100%; border: 1px solid #ddd; }
      .caption { font-style: italic; font-size: ${size - 1}pt; margin-top: 4px; }
    </style></head><body>${body}</body></html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 500);
}

function formatText(text: string | null): string {
  if (!text) return "<p></p>";
  return text.split("\n").filter(Boolean).map(p => `<p>${escapeHtml(p)}</p>`).join("");
}
