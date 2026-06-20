import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { Eye, Star } from "lucide-react";
import { format } from "date-fns";
import { ScoreBadges, getScoreClass } from "@/components/ScoreBadges";
import { Tables } from "@/integrations/supabase/types";

type Paper = Tables<"papers">;

interface PaperCardProps {
  paper: Paper;
  showScoreClass?: boolean;
  actions?: React.ReactNode;
}

export function PaperCard({ paper, showScoreClass = false, actions }: PaperCardProps) {
  return (
    <Card className="bg-card border-border hover:border-primary/30 transition-colors">
      <CardContent className="pt-6">
        <h3 className="font-semibold text-sm line-clamp-2 mb-2">{paper.title || "Untitled"}</h3>
        <p className="text-xs text-muted-foreground mb-3">
          {paper.technical_domain || "Unknown domain"} • {paper.created_at ? format(new Date(paper.created_at), "MMM d, yyyy") : ""}
        </p>
        <div className="flex flex-wrap gap-2 mb-3">
          <ScoreBadges
            plagiarismScore={paper.plagiarism_score}
            aiScore={paper.ai_detection_score}
            showScoreClass={showScoreClass}
          />
        </div>
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-xs">{paper.template_used}</Badge>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
              <Link to={`/papers/${paper.id}`}><Eye className="h-4 w-4" /></Link>
            </Button>
            {actions}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
