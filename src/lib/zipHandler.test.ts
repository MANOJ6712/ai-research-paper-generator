import { describe, it, expect } from "vitest";
import JSZip from "jszip";
import { extractZipContents, type ExtractedFile } from "./zipHandler";

function createZipFile(entries: Record<string, string>): Promise<File> {
  const zip = new JSZip();
  for (const [path, content] of Object.entries(entries)) {
    zip.file(path, content);
  }
  return zip.generateAsync({ type: "blob" }).then((blob) => new File([blob], "test.zip"));
}

describe("extractZipContents", () => {
  it("extracts code files from a zip", async () => {
    const file = await createZipFile({
      "src/main.py": "print('hello')",
      "src/app.js": "console.log('hi')",
    });

    const result = await extractZipContents(file);

    expect(result.files).toHaveLength(2);
    expect(result.files.map((f: ExtractedFile) => f.name).sort()).toEqual([
      "src/app.js",
      "src/main.py",
    ]);
    expect(result.content).toContain("=== src/main.py ===");
    expect(result.content).toContain("print('hello')");
    expect(result.content).toContain("=== src/app.js ===");
    expect(result.content).toContain("console.log('hi')");
  });

  it("ignores non-code files", async () => {
    const file = await createZipFile({
      "image.png": "binary-data",
      "video.mp4": "binary-data",
      "src/main.ts": "const x = 1;",
    });

    const result = await extractZipContents(file);

    expect(result.files).toHaveLength(1);
    expect(result.files[0].name).toBe("src/main.ts");
  });

  it("recognizes special files like requirements.txt", async () => {
    const file = await createZipFile({
      "requirements.txt": "flask==2.0",
      "package.json": '{"name":"test"}',
    });

    const result = await extractZipContents(file);

    expect(result.files).toHaveLength(2);
    expect(result.files.map((f: ExtractedFile) => f.name).sort()).toEqual([
      "package.json",
      "requirements.txt",
    ]);
  });

  it("skips directory entries", async () => {
    const zip = new JSZip();
    zip.folder("src");
    zip.file("src/index.ts", "export default {}");
    const blob = await zip.generateAsync({ type: "blob" });
    const file = new File([blob], "test.zip");

    const result = await extractZipContents(file);

    expect(result.files).toHaveLength(1);
    expect(result.files[0].name).toBe("src/index.ts");
  });

  it("truncates content at MAX_CHARS (50000)", async () => {
    const longContent = "x".repeat(60000);
    const file = await createZipFile({ "big.py": longContent });

    const result = await extractZipContents(file);

    expect(result.content.length).toBeLessThanOrEqual(50000);
  });

  it("returns empty for a zip with no code files", async () => {
    const file = await createZipFile({
      "photo.jpg": "binary",
      "readme.pdf": "binary",
    });

    const result = await extractZipContents(file);

    expect(result.files).toHaveLength(0);
    expect(result.content).toBe("");
  });

  it("records correct file sizes", async () => {
    const file = await createZipFile({
      "short.py": "x",
      "long.py": "y".repeat(100),
    });

    const result = await extractZipContents(file);

    const short = result.files.find((f: ExtractedFile) => f.name === "short.py");
    const long = result.files.find((f: ExtractedFile) => f.name === "long.py");
    expect(short?.size).toBe(1);
    expect(long?.size).toBe(100);
  });

  it("handles all supported code extensions", async () => {
    const extensions = [".py", ".js", ".ts", ".jsx", ".tsx", ".java", ".go", ".rs", ".html", ".css", ".json", ".md", ".txt", ".yaml", ".yml", ".sql", ".sh"];
    const entries: Record<string, string> = {};
    for (const ext of extensions) {
      entries[`file${ext}`] = "content";
    }
    const file = await createZipFile(entries);

    const result = await extractZipContents(file);

    expect(result.files.length).toBe(extensions.length);
  });
});
