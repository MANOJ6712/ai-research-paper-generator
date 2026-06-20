import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { downloadTxt } from "./downloadHelpers";
import type { Tables } from "@/integrations/supabase/types";

type Paper = Tables<"papers">;

function makePaper(overrides: Partial<Paper> = {}): Paper {
  return {
    id: "paper-1",
    user_id: "user-1",
    title: "Test Paper",
    abstract: "An abstract.",
    keywords: ["AI", "ML"],
    introduction: "Intro paragraph.",
    literature_review: "Lit review.",
    methodology: "Method section.",
    implementation: "Impl section.",
    results: "Results section.",
    conclusion: "Conclusion section.",
    future_work: "Future work.",
    references_list: "[1] Ref one.",
    created_at: "2024-01-01",
    ai_detection_score: null,
    ai_disclosure: null,
    citation_style: null,
    font_family: null,
    font_size: null,
    is_favorite: null,
    languages_detected: null,
    pdf_url: null,
    plagiarism_score: null,
    source_zip_name: null,
    technical_domain: null,
    template_used: null,
    word_count: null,
    ...overrides,
  };
}

describe("downloadTxt", () => {
  let createObjectURLSpy: ReturnType<typeof vi.fn>;
  let revokeObjectURLSpy: ReturnType<typeof vi.fn>;
  let appendChildSpy: ReturnType<typeof vi.fn>;
  let removeChildSpy: ReturnType<typeof vi.fn>;
  let clickSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    createObjectURLSpy = vi.fn().mockReturnValue("blob:mock-url");
    revokeObjectURLSpy = vi.fn();
    appendChildSpy = vi.fn();
    removeChildSpy = vi.fn();
    clickSpy = vi.fn();

    globalThis.URL.createObjectURL = createObjectURLSpy;
    globalThis.URL.revokeObjectURL = revokeObjectURLSpy;
    vi.spyOn(document.body, "appendChild").mockImplementation(appendChildSpy);
    vi.spyOn(document.body, "removeChild").mockImplementation(removeChildSpy);
    vi.spyOn(document, "createElement").mockReturnValue({
      href: "",
      download: "",
      click: clickSpy,
    } as unknown as HTMLElement);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("creates a blob and triggers a download", () => {
    const paper = makePaper();
    downloadTxt(paper);

    expect(createObjectURLSpy).toHaveBeenCalledOnce();
    const blob = createObjectURLSpy.mock.calls[0][0] as Blob;
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe("text/plain");
    expect(clickSpy).toHaveBeenCalledOnce();
    expect(revokeObjectURLSpy).toHaveBeenCalledWith("blob:mock-url");
  });

  it("uses paper title as filename", () => {
    const paper = makePaper({ title: "My Research" });
    downloadTxt(paper);

    const anchor = (document.createElement as ReturnType<typeof vi.fn>).mock.results[0].value;
    expect(anchor.download).toBe("My Research.txt");
  });

  it("falls back to 'paper' when title is null", () => {
    const paper = makePaper({ title: null });
    downloadTxt(paper);

    const anchor = (document.createElement as ReturnType<typeof vi.fn>).mock.results[0].value;
    expect(anchor.download).toBe("paper.txt");
  });

  it("includes all sections in generated text content", async () => {
    const paper = makePaper();
    downloadTxt(paper);

    const blob = createObjectURLSpy.mock.calls[0][0] as Blob;
    const reader = new FileReader();
    const text = await new Promise<string>((resolve) => {
      reader.onload = () => resolve(reader.result as string);
      reader.readAsText(blob);
    });
    expect(text).toContain("TITLE: Test Paper");
    expect(text).toContain("ABSTRACT");
    expect(text).toContain("An abstract.");
    expect(text).toContain("KEYWORDS: AI, ML");
    expect(text).toContain("1. INTRODUCTION");
    expect(text).toContain("Intro paragraph.");
    expect(text).toContain("2. LITERATURE REVIEW");
    expect(text).toContain("3. METHODOLOGY");
    expect(text).toContain("4. IMPLEMENTATION");
    expect(text).toContain("5. RESULTS AND DISCUSSION");
    expect(text).toContain("6. CONCLUSION");
    expect(text).toContain("7. FUTURE WORK");
    expect(text).toContain("REFERENCES");
  });

  it("handles paper with empty optional fields", async () => {
    const paper = makePaper({
      abstract: null,
      keywords: null,
      introduction: null,
      literature_review: null,
      methodology: null,
      implementation: null,
      results: null,
      conclusion: null,
      future_work: null,
      references_list: null,
    });
    downloadTxt(paper);

    const blob = createObjectURLSpy.mock.calls[0][0] as Blob;
    const reader = new FileReader();
    const text = await new Promise<string>((resolve) => {
      reader.onload = () => resolve(reader.result as string);
      reader.readAsText(blob);
    });
    expect(text).toContain("TITLE: Test Paper");
    expect(text).toContain("KEYWORDS: ");
  });
});
