import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppSidebar } from "@/components/AppSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { Eye, Download, Trash2, Star, FileText } from "lucide-react";
import { downloadPdf } from "@/lib/downloadHelpers";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { PageTransition, StaggerGrid, StaggerItem, HoverCard } from "@/components/MotionWrappers";

const MyPapers = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [showFavorites, setShowFavorites] = useState(false);

  const { data: papers = [], isLoading } = useQuery({
    queryKey: ["papers", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("papers")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("papers").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["papers"] });
      toast({ title: "Paper deleted" });
    },
    onError: (err: Error) => {
      toast({ title: "Failed to delete paper", description: err.message, variant: "destructive" });
    },
  });

  const toggleFavorite = useMutation({
    mutationFn: async ({ id, isFav }: { id: string; isFav: boolean }) => {
      const { error } = await supabase.from("papers").update({ is_favorite: !isFav }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["papers"] }),
    onError: (err: Error) => {
      toast({ title: "Failed to update favorite", description: err.message, variant: "destructive" });
    },
  });

  let filtered = papers.filter((p) => {
    const q = search.toLowerCase();
    const matchesSearch = !q || (p.title?.toLowerCase().includes(q)) || (p.technical_domain?.toLowerCase().includes(q));
    const matchesFav = !showFavorites || p.is_favorite;
    return matchesSearch && matchesFav;
  });

  if (sortBy === "oldest") filtered = [...filtered].reverse();
  if (sortBy === "lowest-plagiarism") filtered = [...filtered].sort((a, b) => (a.plagiarism_score || 0) - (b.plagiarism_score || 0));

  const getScoreClass = (score: number | null) => {
    if (!score) return "score-good";
    if (score < 20) return "score-good";
    if (score < 30) return "score-warning";
    return "score-bad";
  };

  return (
    <AppSidebar>
      <PageTransition className="p-6 lg:p-8 space-y-6">
        <motion.h1
          className="font-heading text-3xl font-bold"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          My Papers
        </motion.h1>

        <motion.div
          className="flex flex-col sm:flex-row gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Input
            placeholder="Search papers by title or domain..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1"
          />
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
              <SelectItem value="lowest-plagiarism">Lowest Plagiarism</SelectItem>
            </SelectContent>
          </Select>
          <Button variant={showFavorites ? "default" : "outline"} onClick={() => setShowFavorites(!showFavorites)}>
            <Star className="h-4 w-4 mr-1" /> Favorites
          </Button>
        </motion.div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="bg-card border-border animate-pulse">
                <CardContent className="pt-6 space-y-3">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                  <div className="h-8 bg-muted rounded w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="bg-card border-border">
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No papers yet. Generate your first paper!</p>
                <Button asChild className="mt-4"><Link to="/generate">Generate Paper</Link></Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <StaggerGrid className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {filtered.map((paper) => (
                <StaggerItem key={paper.id} layout>
                  <HoverCard>
                    <Card className="bg-card border-border hover:border-primary/30 transition-colors">
                      <CardContent className="pt-6">
                        <h3 className="font-semibold text-sm line-clamp-2 mb-2">{paper.title || "Untitled"}</h3>
                        <div className="flex items-center gap-2 mb-3">
                          {paper.technical_domain && <Badge variant="outline" className="text-xs">{paper.technical_domain}</Badge>}
                          <span className="text-xs text-muted-foreground">
                            {paper.created_at ? format(new Date(paper.created_at), "MMM d, yyyy") : ""}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2 mb-3">
                          <Badge className={`${getScoreClass(paper.plagiarism_score)} text-xs`}>
                            Plagiarism: {paper.plagiarism_score?.toFixed(1)}%
                          </Badge>
                          <Badge className={`${getScoreClass(paper.ai_detection_score)} text-xs`}>
                            AI: {paper.ai_detection_score?.toFixed(1)}%
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-xs">{paper.template_used}</Badge>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                              <Link to={`/papers/${paper.id}`}><Eye className="h-4 w-4" /></Link>
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { try { downloadPdf(paper); } catch (err) { toast({ title: "Download failed", description: err instanceof Error ? err.message : "An unexpected error occurred", variant: "destructive" }); } }}>
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost" size="icon" className="h-7 w-7"
                              onClick={() => toggleFavorite.mutate({ id: paper.id, isFav: !!paper.is_favorite })}
                            >
                              <Star className={`h-4 w-4 ${paper.is_favorite ? "fill-primary text-primary" : ""}`} />
                            </Button>
                            <Button
                              variant="ghost" size="icon" className="h-7 w-7 hover:text-destructive"
                              onClick={() => deleteMutation.mutate(paper.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </HoverCard>
                </StaggerItem>
              ))}
            </AnimatePresence>
          </StaggerGrid>
        )}
      </PageTransition>
    </AppSidebar>
  );
};

export default MyPapers;
