import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppSidebar } from "@/components/AppSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Trash2, Star } from "lucide-react";
import { downloadPdf } from "@/lib/downloadHelpers";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { PageTransition, StaggerGrid, StaggerItem, HoverCard } from "@/components/MotionWrappers";
import { usePapers } from "@/hooks/use-papers";
import { PaperCard } from "@/components/PaperCard";
import { EmptyPapersState } from "@/components/EmptyPapersState";

const MyPapers = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [showFavorites, setShowFavorites] = useState(false);

  const { data: papers = [], isLoading } = usePapers();

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("papers").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["papers"] });
      toast({ title: "Paper deleted" });
    },
  });

  const toggleFavorite = useMutation({
    mutationFn: async ({ id, isFav }: { id: string; isFav: boolean }) => {
      const { error } = await supabase.from("papers").update({ is_favorite: !isFav }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["papers"] }),
  });

  let filtered = papers.filter((p) => {
    const q = search.toLowerCase();
    const matchesSearch = !q || (p.title?.toLowerCase().includes(q)) || (p.technical_domain?.toLowerCase().includes(q));
    const matchesFav = !showFavorites || p.is_favorite;
    return matchesSearch && matchesFav;
  });

  if (sortBy === "oldest") filtered = [...filtered].reverse();
  if (sortBy === "lowest-plagiarism") filtered = [...filtered].sort((a, b) => (a.plagiarism_score || 0) - (b.plagiarism_score || 0));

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
          <EmptyPapersState showGenerateButton />
        ) : (
          <StaggerGrid className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {filtered.map((paper) => (
                <StaggerItem key={paper.id} layout>
                  <HoverCard>
                    <PaperCard
                      paper={paper}
                      showScoreClass
                      actions={
                        <>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => downloadPdf(paper)}>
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
                        </>
                      }
                    />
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
