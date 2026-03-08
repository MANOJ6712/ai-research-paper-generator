import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppSidebar } from "@/components/AppSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { FileText, TrendingDown, Brain, CalendarDays, Star, Eye, Zap } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { PageTransition, StaggerGrid, StaggerItem, HoverCard, staggerContainer, staggerItem } from "@/components/MotionWrappers";

const Dashboard = () => {
  const { user } = useAuth();

  const { data: papers = [] } = useQuery({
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

  const totalPapers = papers.length;
  const avgPlagiarism = papers.length
    ? (papers.reduce((s, p) => s + (p.plagiarism_score || 0), 0) / papers.length).toFixed(1)
    : "0";
  const avgAi = papers.length
    ? (papers.reduce((s, p) => s + (p.ai_detection_score || 0), 0) / papers.length).toFixed(1)
    : "0";
  const thisMonth = papers.filter(
    (p) => p.created_at && new Date(p.created_at).getMonth() === new Date().getMonth()
  ).length;

  const recentPapers = papers.slice(0, 6);

  const statCards = [
    { icon: FileText, label: "Total Papers", value: totalPapers, color: "text-primary" },
    { icon: TrendingDown, label: "Avg Plagiarism", value: `${avgPlagiarism}%`, color: "text-success" },
    { icon: Brain, label: "Avg AI Score", value: `${avgAi}%`, color: "text-secondary" },
    { icon: CalendarDays, label: "This Month", value: thisMonth, color: "text-warning" },
  ];

  return (
    <AppSidebar>
      <PageTransition className="p-6 lg:p-8 space-y-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="font-heading text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your research papers</p>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          initial="initial"
          animate="animate"
          variants={staggerContainer}
        >
          {statCards.map((s, i) => (
            <motion.div key={s.label} variants={staggerItem} transition={{ delay: i * 0.1 }}>
              <HoverCard>
                <Card className="bg-card border-border">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <motion.div whileHover={{ rotate: 15, scale: 1.2 }} transition={{ type: "spring" }}>
                        <s.icon className={`h-8 w-8 ${s.color}`} />
                      </motion.div>
                      <div>
                        <p className="text-2xl font-bold">{s.value}</p>
                        <p className="text-sm text-muted-foreground">{s.label}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </HoverCard>
            </motion.div>
          ))}
        </motion.div>

        {/* Generate CTA */}
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button asChild size="lg" className="text-lg px-8 py-6 w-full sm:w-auto">
            <Link to="/generate">
              <Zap className="mr-2 h-5 w-5" /> Generate New Paper
            </Link>
          </Button>
        </motion.div>

        {/* Recent Papers */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-xl font-semibold">Recent Papers</h2>
            <Link to="/papers" className="text-sm text-primary hover:underline">View All →</Link>
          </div>

          {recentPapers.length === 0 ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <Card className="bg-card border-border">
                <CardContent className="py-12 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No papers yet. Generate your first paper!</p>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <StaggerGrid className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentPapers.map((paper) => (
                <StaggerItem key={paper.id}>
                  <HoverCard>
                    <Card className="bg-card border-border hover:border-primary/30 transition-colors">
                      <CardContent className="pt-6">
                        <h3 className="font-semibold text-sm line-clamp-2 mb-2">{paper.title || "Untitled"}</h3>
                        <p className="text-xs text-muted-foreground mb-3">
                          {paper.technical_domain || "Unknown domain"} • {paper.created_at ? format(new Date(paper.created_at), "MMM d, yyyy") : ""}
                        </p>
                        <div className="flex flex-wrap gap-2 mb-3">
                          <Badge variant="secondary" className="score-good text-xs">
                            Plagiarism: {paper.plagiarism_score?.toFixed(1)}%
                          </Badge>
                          <Badge variant="secondary" className="score-good text-xs">
                            AI: {paper.ai_detection_score?.toFixed(1)}%
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-xs">{paper.template_used}</Badge>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                              <Link to={`/papers/${paper.id}`}><Eye className="h-4 w-4" /></Link>
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                              <Star className={`h-4 w-4 ${paper.is_favorite ? "fill-primary text-primary" : ""}`} />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </HoverCard>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </div>
      </PageTransition>
    </AppSidebar>
  );
};

export default Dashboard;
