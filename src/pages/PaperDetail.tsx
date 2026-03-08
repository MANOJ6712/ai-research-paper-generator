import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppSidebar } from "@/components/AppSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { downloadPdf, downloadDocx, downloadTxt } from "@/lib/downloadHelpers";
import { ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { PageTransition, HoverCard } from "@/components/MotionWrappers";

const PaperDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const { data: paper, isLoading } = useQuery({
    queryKey: ["paper", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("papers").select("*").eq("id", id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id && !!user,
  });

  if (isLoading) {
    return (
      <AppSidebar>
        <div className="p-8 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </AppSidebar>
    );
  }

  if (!paper) {
    return (
      <AppSidebar>
        <div className="p-8 text-center text-muted-foreground">Paper not found.</div>
      </AppSidebar>
    );
  }

  return (
    <AppSidebar>
      <PageTransition className="p-6 lg:p-8">
        <Button variant="ghost" asChild className="mb-4">
          <Link to="/papers"><ArrowLeft className="h-4 w-4 mr-2" /> Back to Papers</Link>
        </Button>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Paper preview */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="bg-white text-black p-8 lg:p-12 rounded-lg shadow-2xl">
              <h1 className="text-2xl font-bold text-center mb-6 font-serif">{paper.title}</h1>
              {[
                ["Abstract", paper.abstract],
                [null, paper.keywords ? `**Keywords:** ${paper.keywords.join(", ")}` : null],
                ["1. Introduction", paper.introduction],
                ["2. Literature Review", paper.literature_review],
                ["3. Methodology", paper.methodology],
                ["4. Implementation", paper.implementation],
                ["5. Results and Discussion", paper.results],
                ["6. Conclusion", paper.conclusion],
                ["7. Future Work", paper.future_work],
                ["References", paper.references_list],
              ].map(([heading, content], i) => content && (
                <motion.div
                  key={i}
                  className="mb-5"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                >
                  {heading && <h2 className="text-lg font-bold font-serif mb-2">{heading}</h2>}
                  <p className="text-sm leading-relaxed whitespace-pre-line">{content}</p>
                </motion.div>
              ))}
            </Card>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <HoverCard>
              <Card className="bg-card border-border">
                <CardHeader><CardTitle className="text-lg">Paper Details</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Domain</p>
                    <p className="text-sm font-medium">{paper.technical_domain || "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Created</p>
                    <p className="text-sm">{paper.created_at ? format(new Date(paper.created_at), "PPP") : "—"}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge className="score-good">Plagiarism: {paper.plagiarism_score?.toFixed(1)}%</Badge>
                    <Badge className="score-good">AI: {paper.ai_detection_score?.toFixed(1)}%</Badge>
                    <Badge variant="outline">Words: {paper.word_count}</Badge>
                    <Badge variant="outline">{paper.template_used}</Badge>
                  </div>
                  {paper.languages_detected && (
                    <div className="flex flex-wrap gap-1">
                      {paper.languages_detected.map((l) => (
                        <Badge key={l} variant="secondary" className="text-xs">{l}</Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </HoverCard>

            <HoverCard>
              <Card className="bg-card border-border">
                <CardHeader><CardTitle className="text-lg">Download</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button className="w-full" onClick={() => downloadPdf(paper)}>Download PDF</Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button variant="outline" className="w-full" onClick={() => downloadDocx(paper)}>Download DOCX</Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button variant="outline" className="w-full" onClick={() => downloadTxt(paper)}>Download TXT</Button>
                  </motion.div>
                </CardContent>
              </Card>
            </HoverCard>
          </motion.div>
        </div>
      </PageTransition>
    </AppSidebar>
  );
};

export default PaperDetail;
