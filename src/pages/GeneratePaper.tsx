import { useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppSidebar } from "@/components/AppSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { extractZipContents, ExtractedFile } from "@/lib/zipHandler";
import { downloadPdf, downloadDocx, downloadTxt } from "@/lib/downloadHelpers";
import { Upload, CheckCircle, Loader2, FileText, AlertTriangle, Star } from "lucide-react";
import { Tables } from "@/integrations/supabase/types";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "react-router-dom";

type Paper = Tables<"papers">;

const TEMPLATES = ["IEEE", "Springer", "Elsevier", "ACM", "Generic Academic"];
const CITATION_STYLES = ["IEEE", "APA", "MLA", "Harvard", "Chicago"];
const FONTS = ["Times New Roman", "Arial", "Garamond", "Georgia", "Calibri"];
const SECTIONS_LIST = [
  "Abstract", "Literature Review", "Methodology", "Implementation",
  "Results & Discussion", "Conclusion", "Future Work", "References",
];

const HUMANIZATION_PRESETS = [
  {
    value: "light",
    label: "Light Rewrite",
    desc: "Minimal edits — fixes grammar and obvious AI words only. Fastest.",
  },
  {
    value: "standard",
    label: "Standard",
    desc: "Balanced paraphrasing + humanization. Recommended for most papers.",
  },
  {
    value: "strict",
    label: "Strict Anti-Detection",
    desc: "Aggressive rewriting targeting <5% AI detection. Slower but thorough.",
  },
  {
    value: "deep",
    label: "Deep Rewrite",
    desc: "Two-pass paraphrase + two-pass humanization. Slowest, lowest detection (<3%).",
  },
] as const;

const GENERATION_STEPS = [
  { label: "Analyzing Source Code", icon: "🔍" },
  { label: "Generating Literature Review", icon: "📚" },
  { label: "Writing Paper Draft", icon: "✍️" },
  { label: "Reducing Plagiarism (Pass 1 of 2)", icon: "🔄" },
  { label: "Humanizing Content (Pass 2 of 2)", icon: "🧠" },
  { label: "Saving to Database", icon: "💾" },
];

const GeneratePaper = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [zipFile, setZipFile] = useState<File | null>(null);
  const [extractedContent, setExtractedContent] = useState("");
  const [extractedFiles, setExtractedFiles] = useState<ExtractedFile[]>([]);
  const [template, setTemplate] = useState("IEEE");
  const [citationStyle, setCitationStyle] = useState("IEEE");
  const [fontFamily, setFontFamily] = useState("Times New Roman");
  const [fontSize, setFontSize] = useState(12);
  const [lineSpacing, setLineSpacing] = useState("1.5");
  const [sections, setSections] = useState<string[]>([...SECTIONS_LIST]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [generatedPaper, setGeneratedPaper] = useState<Paper | null>(null);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackStrengths, setFeedbackStrengths] = useState("");
  const [feedbackImprovements, setFeedbackImprovements] = useState("");

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user!.id).single();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const [humanizationPreset, setHumanizationPreset] = useState<"light" | "standard" | "strict" | "deep">("standard");

  // AI is now powered by built-in Lovable AI - no API key needed

  const handleFileSelect = useCallback(async (file: File) => {
    setZipFile(file);
    try {
      const { content, files } = await extractZipContents(file);
      setExtractedContent(content);
      setExtractedFiles(files);
      toast({ title: `Found ${files.length} code files` });
    } catch {
      toast({ title: "Failed to read ZIP file", variant: "destructive" });
    }
  }, [toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith(".zip")) handleFileSelect(file);
  }, [handleFileSelect]);

  const handleGenerate = async () => {
    if (!extractedContent || !user) return;

    setIsGenerating(true);
    setGeneratedPaper(null);

    try {
      for (let i = 0; i < GENERATION_STEPS.length; i++) {
        setCurrentStep(i);
        if (i < GENERATION_STEPS.length - 1) {
          // Simulate step progress for UX - actual work is done server-side
          await new Promise((r) => setTimeout(r, 500));
        }
      }

      const { data, error } = await supabase.functions.invoke("generate-paper", {
        body: {
          codeContent: extractedContent,
          zipFileName: zipFile?.name || "unknown.zip",
          formatSettings: {
            template,
            citationStyle,
            fontFamily,
            fontSize,
            lineSpacing,
            sections,
          },
          userId: user.id,
          humanizationPreset,
        },
      });

      if (error) throw error;
      setCurrentStep(GENERATION_STEPS.length);
      setGeneratedPaper(data.paper);
      toast({ title: "Paper generated successfully!" });
    } catch (err: any) {
      toast({ title: "Generation failed", description: err.message, variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFeedback = async () => {
    if (!generatedPaper || !user || feedbackRating === 0) return;
    try {
      const { error: feedbackError } = await supabase.from("feedback").insert({
        paper_id: generatedPaper.id,
        user_id: user.id,
        quality_rating: feedbackRating,
        strengths: feedbackStrengths || null,
        improvements: feedbackImprovements || null,
      });
      if (feedbackError) throw feedbackError;

      if (feedbackRating >= 4) {
        const { error: patternError } = await supabase.functions.invoke("save-training-pattern", {
          body: {
            paperId: generatedPaper.id,
            feedbackRating,
            domain: generatedPaper.technical_domain,
            template: generatedPaper.template_used,
          },
        });
        if (patternError) {
          console.error("Failed to save training pattern:", patternError.message);
        }
      }

      toast({ title: "Feedback submitted!" });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred";
      toast({ title: "Failed to submit feedback", description: message, variant: "destructive" });
    }
  };

  const toggleSection = (s: string) => {
    setSections((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  };

  return (
    <AppSidebar>
      <div className="p-6 lg:p-8">
        <h1 className="font-heading text-3xl font-bold mb-6">Generate Paper</h1>


        <div className="grid lg:grid-cols-3 gap-6">
          {/* LEFT: Upload & Settings */}
          <div className="space-y-6">
            {/* Upload */}
            <Card className="bg-card border-border">
              <CardHeader><CardTitle className="text-lg">Upload Source Code</CardTitle></CardHeader>
              <CardContent>
                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => document.getElementById("zip-input")?.click()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                    zipFile ? "border-success/50 bg-success/5" : "border-border hover:border-primary/50"
                  }`}
                >
                  {zipFile ? (
                    <div className="flex items-center justify-center gap-2">
                      <CheckCircle className="h-5 w-5 text-success" />
                      <span className="text-sm font-medium">{zipFile.name}</span>
                    </div>
                  ) : (
                    <>
                      <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Drop your ZIP file here or click to browse</p>
                      <p className="text-xs text-muted-foreground mt-1">.zip files only, max 50MB</p>
                    </>
                  )}
                  <input
                    id="zip-input"
                    type="file"
                    accept=".zip"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                  />
                </div>
                {extractedFiles.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium mb-2">Files Detected ({extractedFiles.length})</p>
                    <div className="max-h-32 overflow-auto space-y-1">
                      {extractedFiles.map((f) => (
                        <p key={f.name} className="text-xs text-muted-foreground truncate">{f.name}</p>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Settings */}
            <Card className="bg-card border-border">
              <CardHeader><CardTitle className="text-lg">Paper Settings</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Template</label>
                  <Select value={template} onValueChange={setTemplate}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TEMPLATES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Citation Style</label>
                  <Select value={citationStyle} onValueChange={setCitationStyle}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CITATION_STYLES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Font Family</label>
                  <Select value={fontFamily} onValueChange={setFontFamily}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {FONTS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Font Size</label>
                  <div className="flex gap-2">
                    {[10, 11, 12].map((s) => (
                      <Button key={s} variant={fontSize === s ? "default" : "outline"} size="sm" onClick={() => setFontSize(s)}>
                        {s}pt
                      </Button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Line Spacing</label>
                  <div className="flex gap-2">
                    {["Single", "1.5", "Double"].map((s) => (
                      <Button key={s} variant={lineSpacing === s ? "default" : "outline"} size="sm" onClick={() => setLineSpacing(s)}>
                        {s}
                      </Button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Humanization Preset</label>
                  <div className="space-y-2">
                    {HUMANIZATION_PRESETS.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setHumanizationPreset(p.value)}
                        className={`w-full text-left rounded-lg border p-3 transition-colors ${
                          humanizationPreset === p.value
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <div className="text-sm font-medium">{p.label}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{p.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Sections</label>
                  <div className="space-y-2">
                    {SECTIONS_LIST.map((s) => (
                      <div key={s} className="flex items-center gap-2">
                        <Checkbox checked={sections.includes(s)} onCheckedChange={() => toggleSection(s)} />
                        <span className="text-sm">{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Button
                  className="w-full mt-4"
                  size="lg"
                  disabled={!zipFile || isGenerating}
                  onClick={handleGenerate}
                >
                  {isGenerating ? (
                    <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Generating...</>
                  ) : (
                    "Generate Paper"
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* CENTER: Progress & Preview */}
          <div className="lg:col-span-1">
            {!isGenerating && !generatedPaper && (
              <Card className="bg-card border-border h-full flex items-center justify-center">
                <CardContent className="text-center py-12">
                  <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Upload a ZIP file and configure settings to generate your paper</p>
                </CardContent>
              </Card>
            )}

            {isGenerating && (
              <Card className="bg-card border-border">
                <CardContent className="pt-6 space-y-4">
                  <h3 className="font-heading text-lg font-semibold">Generating Paper...</h3>
                  {GENERATION_STEPS.map((step, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm ${
                        i < currentStep ? "bg-success/20 text-success" :
                        i === currentStep ? "bg-primary/20 text-primary animate-pulse-glow" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {i < currentStep ? "✓" : step.icon}
                      </div>
                      <span className={`text-sm ${i === currentStep ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                  <div className="w-full bg-muted rounded-full h-2 mt-4">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-500"
                      style={{ width: `${((currentStep + 1) / GENERATION_STEPS.length) * 100}%` }}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {generatedPaper && (
              <div className="space-y-4">
                <Card className="bg-white text-black p-8 rounded-lg shadow-2xl max-h-[600px] overflow-auto">
                  <h1 className="text-xl font-bold text-center mb-4 font-serif">{generatedPaper.title}</h1>
                  {generatedPaper.abstract && (
                    <div className="mb-4">
                      <h2 className="text-base font-bold font-serif mb-1">Abstract</h2>
                      <p className="text-sm leading-relaxed">{generatedPaper.abstract}</p>
                    </div>
                  )}
                  {generatedPaper.keywords && (
                    <p className="text-xs italic mb-4"><strong>Keywords:</strong> {generatedPaper.keywords.join(", ")}</p>
                  )}
                  {[
                    ["1. Introduction", generatedPaper.introduction],
                    ["2. Literature Review", generatedPaper.literature_review],
                    ["3. Methodology", generatedPaper.methodology],
                    ["4. Implementation", generatedPaper.implementation],
                    ["5. Results", generatedPaper.results],
                    ["6. Conclusion", generatedPaper.conclusion],
                    ["7. Future Work", generatedPaper.future_work],
                    ["References", generatedPaper.references_list],
                  ].map(([heading, content]) => content && (
                    <div key={heading as string} className="mb-4">
                      <h2 className="text-base font-bold font-serif mb-1">{heading}</h2>
                      <p className="text-sm leading-relaxed whitespace-pre-line">{content}</p>
                    </div>
                  ))}
                </Card>

                {/* Scores */}
                <div className="flex flex-wrap gap-2">
                  <Badge className="score-good">Plagiarism: ~{generatedPaper.plagiarism_score?.toFixed(1)}%</Badge>
                  <Badge className="score-good">AI Detection: ~{generatedPaper.ai_detection_score?.toFixed(1)}%</Badge>
                  <Badge variant="outline">Words: {generatedPaper.word_count}</Badge>
                  <Badge variant="outline">Template: {generatedPaper.template_used}</Badge>
                </div>

                {/* Downloads */}
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => { try { downloadPdf(generatedPaper); } catch (err) { toast({ title: "Download failed", description: err instanceof Error ? err.message : "An unexpected error occurred", variant: "destructive" }); } }}>Download PDF</Button>
                  <Button size="sm" variant="outline" onClick={() => downloadDocx(generatedPaper)}>Download DOCX</Button>
                  <Button size="sm" variant="outline" onClick={() => downloadTxt(generatedPaper)}>Download TXT</Button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Paper Info & Feedback */}
          <div>
            {generatedPaper && (
              <Card className="bg-card border-border">
                <CardHeader><CardTitle className="text-lg">Paper Info</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium">{generatedPaper.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{generatedPaper.technical_domain}</p>
                  </div>
                  {generatedPaper.languages_detected && (
                    <div className="flex flex-wrap gap-1">
                      {generatedPaper.languages_detected.map((l) => (
                        <Badge key={l} variant="outline" className="text-xs">{l}</Badge>
                      ))}
                    </div>
                  )}
                  <div className="border-t border-border pt-4">
                    <p className="text-sm font-medium mb-2">Rate this paper</p>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((r) => (
                        <button key={r} onClick={() => setFeedbackRating(r)}>
                          <Star className={`h-6 w-6 ${r <= feedbackRating ? "fill-primary text-primary" : "text-muted-foreground"}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <Textarea placeholder="What was good? (optional)" value={feedbackStrengths} onChange={(e) => setFeedbackStrengths(e.target.value)} />
                  <Textarea placeholder="What could be improved? (optional)" value={feedbackImprovements} onChange={(e) => setFeedbackImprovements(e.target.value)} />
                  <Button className="w-full" onClick={handleFeedback} disabled={feedbackRating === 0}>
                    Submit Feedback
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppSidebar>
  );
};

export default GeneratePaper;