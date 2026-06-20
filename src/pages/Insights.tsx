import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppSidebar } from "@/components/AppSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { format } from "date-fns";
import { Brain, FileText, Star, TrendingUp } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { motion } from "framer-motion";
import { PageTransition, StaggerGrid, StaggerItem, HoverCard, staggerContainer, staggerItem } from "@/components/MotionWrappers";

const Insights = () => {
  const { user } = useAuth();

  const { data: papers = [] } = useQuery({
    queryKey: ["papers", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("papers").select("*").order("created_at", { ascending: true });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const { data: patterns = [] } = useQuery({
    queryKey: ["training_patterns"],
    queryFn: async () => {
      const { data, error } = await supabase.from("training_patterns").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const { data: feedback = [] } = useQuery({
    queryKey: ["feedback", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("feedback").select("*").order("created_at", { ascending: true });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const qualityData = feedback.map((f) => ({
    date: f.created_at ? format(new Date(f.created_at), "MMM d") : "",
    rating: f.quality_rating || 0,
  }));

  const domainCounts: Record<string, number> = {};
  papers.forEach((p) => {
    const d = p.technical_domain || "Unknown";
    domainCounts[d] = (domainCounts[d] || 0) + 1;
  });
  const domainData = Object.entries(domainCounts).map(([domain, count]) => ({ domain, count }));

  const plagiarismData = papers.map((p) => ({
    date: p.created_at ? format(new Date(p.created_at), "MMM d") : "",
    score: p.plagiarism_score || 0,
  }));

  const avgQuality = feedback.length
    ? (feedback.reduce((s, f) => s + (f.quality_rating || 0), 0) / feedback.length).toFixed(1)
    : "—";

  const topDomain = domainData.sort((a, b) => b.count - a.count)[0]?.domain || "—";

  return (
    <AppSidebar>
      <PageTransition className="p-6 lg:p-8 space-y-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="font-heading text-3xl font-bold">AI Learning Dashboard</h1>
          <p className="text-muted-foreground mt-1">How the system improves with every paper generated</p>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          initial="initial"
          animate="animate"
          variants={staggerContainer}
        >
          {[
            { icon: FileText, label: "Training Papers", value: papers.length },
            { icon: Star, label: "Avg Quality", value: avgQuality },
            { icon: TrendingUp, label: "Top Domain", value: topDomain },
            { icon: Brain, label: "Patterns Learned", value: patterns.length },
          ].map((s, i) => (
            <motion.div key={s.label} variants={staggerItem} transition={{ delay: i * 0.1 }}>
              <HoverCard>
                <Card className="bg-card border-border">
                  <CardContent className="pt-6 flex items-center gap-3">
                    <motion.div whileHover={{ rotate: 15, scale: 1.2 }} transition={{ type: "spring" }}>
                      <s.icon className="h-8 w-8 text-primary" />
                    </motion.div>
                    <div>
                      <p className="text-xl font-bold">{s.value}</p>
                      <p className="text-xs text-muted-foreground">{s.label}</p>
                    </div>
                  </CardContent>
                </Card>
              </HoverCard>
            </motion.div>
          ))}
        </motion.div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          {[
            {
              title: "Paper Quality Over Time",
              content: (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={qualityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(215 14% 21%)" />
                    <XAxis dataKey="date" stroke="hsl(215 13% 57%)" fontSize={12} />
                    <YAxis domain={[0, 5]} stroke="hsl(215 13% 57%)" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: "hsl(216 22% 11%)", border: "1px solid hsl(215 14% 21%)" }} />
                    <Line type="monotone" dataKey="rating" stroke="hsl(40 90% 47%)" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ),
            },
            {
              title: "Papers by Domain",
              content: (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={domainData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(215 14% 21%)" />
                    <XAxis dataKey="domain" stroke="hsl(215 13% 57%)" fontSize={11} />
                    <YAxis stroke="hsl(215 13% 57%)" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: "hsl(216 22% 11%)", border: "1px solid hsl(215 14% 21%)" }} />
                    <Bar dataKey="count" fill="hsl(211 100% 67%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ),
            },
          ].map((chart, i) => (
            <motion.div
              key={chart.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
            >
              <Card className="bg-card border-border">
                <CardHeader><CardTitle className="text-base">{chart.title}</CardTitle></CardHeader>
                <CardContent>{chart.content}</CardContent>
              </Card>
            </motion.div>
          ))}

          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-card border-border">
              <CardHeader><CardTitle className="text-base">Plagiarism Scores Trend</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={plagiarismData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(215 14% 21%)" />
                    <XAxis dataKey="date" stroke="hsl(215 13% 57%)" fontSize={12} />
                    <YAxis stroke="hsl(215 13% 57%)" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: "hsl(216 22% 11%)", border: "1px solid hsl(215 14% 21%)" }} />
                    <ReferenceLine y={15} stroke="hsl(40 90% 47%)" strokeDasharray="5 5" label={{ value: "Target 15%", fill: "hsl(40 90% 47%)", fontSize: 11 }} />
                    <Line type="monotone" dataKey="score" stroke="hsl(130 55% 47%)" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Patterns Table */}
        {patterns.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card className="bg-card border-border">
              <CardHeader><CardTitle className="text-base">Learning Patterns</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Domain</TableHead>
                      <TableHead>Template</TableHead>
                      <TableHead>Avg Quality</TableHead>
                      <TableHead>Times Used</TableHead>
                      <TableHead>Date Added</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {patterns.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>{p.domain}</TableCell>
                        <TableCell>{p.template}</TableCell>
                        <TableCell>{p.avg_quality_score?.toFixed(1)}</TableCell>
                        <TableCell>{p.times_used}</TableCell>
                        <TableCell>{p.created_at ? format(new Date(p.created_at), "MMM d, yyyy") : "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Card className="bg-card border-border">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground leading-relaxed">
                <strong className="text-foreground">How the system learns:</strong> When you rate a paper 4 or 5 stars,
                the AI analyzes what made it successful and stores those writing patterns. Future papers in the same
                domain automatically benefit from these insights.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </PageTransition>
    </AppSidebar>
  );
};

export default Insights;
