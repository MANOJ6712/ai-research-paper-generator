import { Document, Paragraph, TextRun, HeadingLevel, Packer, AlignmentType, ImageRun } from "docx";
import { Tables } from "@/integrations/supabase/types";
import { PAPER_SECTIONS } from "@/lib/constants";
import type { PaperImage } from "@/lib/types";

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
  const parts = [`TITLE: ${paper.title || "Untitled"}`];
  for (const sec of PAPER_SECTIONS) {
    const content = paper[sec.key as keyof Paper] as string | null;
    parts.push(`\n${sec.numberedHeading.toUpperCase()}\n${content || ""}`);
    if (sec.key === "abstract") {
      parts.push(`\nKEYWORDS: ${paper.keywords?.join(", ") || ""}`);
    }
  }
  const blob = new Blob([parts.join("\n")], { type: "text/plain" });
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
  const children: Paragraph[] = [
    new Paragraph({
      children: [new TextRun({ text: paper.title || "Untitled", bold: true, size: 32, font: "Times New Roman" })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    }),
  ];

  for (const sec of PAPER_SECTIONS) {
    const content = paper[sec.key as keyof Paper] as string | null;
    children.push(...createSection(sec.numberedHeading, content));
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

  let body = `<h1>${paper.title || "Untitled"}</h1>`;

  for (const sec of PAPER_SECTIONS) {
    const content = paper[sec.key as keyof Paper] as string | null;
    body += `<h2>${sec.numberedHeading}</h2>${formatText(content)}`;

    const sectionImages = getImagesForSection(images, sec.key);
    for (const img of sectionImages) {
      body += `<div class="figure"><img src="${img.image_url}" style="max-width:100%;height:auto;" />`;
      if (img.caption) body += `<p class="caption">${img.caption}</p>`;
      body += `</div>`;
    }

    if (sec.key === "abstract") {
      body += `<p class="keywords"><strong>Keywords:</strong> ${paper.keywords?.join(", ") || ""}</p>`;
    }
  }

  printWindow.document.write(`
    <html><head><title>${paper.title || "Paper"}</title>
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
  return text.split("\n").filter(Boolean).map(p => `<p>${p}</p>`).join("");
}
