import JSZip from "jszip";

const CODE_EXTENSIONS = [
  ".py", ".js", ".ts", ".jsx", ".tsx", ".java", ".cpp", ".c", ".cs",
  ".php", ".rb", ".go", ".rs", ".swift", ".kt", ".scala", ".html",
  ".css", ".scss", ".json", ".md", ".txt", ".yaml", ".yml", ".xml",
  ".sql", ".sh", ".bat", ".ps1", ".r", ".m", ".h", ".hpp",
];

const SPECIAL_FILES = ["requirements.txt", "package.json", "Cargo.toml", "go.mod", "Gemfile"];

export interface ExtractedFile {
  name: string;
  size: number;
}

export async function extractZipContents(file: File): Promise<{
  content: string;
  files: ExtractedFile[];
}> {
  const zip = await JSZip.loadAsync(file);
  const files: ExtractedFile[] = [];
  let content = "";
  const MAX_CHARS = 50000;

  for (const [path, zipEntry] of Object.entries(zip.files)) {
    if (zipEntry.dir) continue;

    const fileName = path.split("/").pop() || path;
    const ext = fileName.includes(".") ? "." + fileName.split(".").pop()?.toLowerCase() : "";
    const isCode = CODE_EXTENSIONS.includes(ext) || SPECIAL_FILES.includes(fileName.toLowerCase());

    if (!isCode) continue;

    try {
      const text = await zipEntry.async("text");
      files.push({ name: path, size: text.length });

      if (content.length < MAX_CHARS) {
        content += `=== ${path} ===\n${text}\n\n`;
      }
    } catch (err) {
      console.warn(`Skipping file "${path}" (could not read as text):`, err);
    }
  }

  if (content.length > MAX_CHARS) {
    content = content.substring(0, MAX_CHARS);
  }

  return { content, files };
}