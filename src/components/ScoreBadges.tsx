import { Badge } from "@/components/ui/badge";

export function getScoreClass(score: number | null): string {
  if (!score) return "score-good";
  if (score < 20) return "score-good";
  if (score < 30) return "score-warning";
  return "score-bad";
}

interface ScoreBadgesProps {
  plagiarismScore: number | null;
  aiScore: number | null;
  showScoreClass?: boolean;
  prefix?: string;
}

export function ScoreBadges({ plagiarismScore, aiScore, showScoreClass = false, prefix = "" }: ScoreBadgesProps) {
  const plagiarismClass = showScoreClass ? getScoreClass(plagiarismScore) : "score-good";
  const aiClass = showScoreClass ? getScoreClass(aiScore) : "score-good";

  return (
    <>
      <Badge className={`${plagiarismClass} text-xs`}>
        {prefix}Plagiarism: {plagiarismScore?.toFixed(1)}%
      </Badge>
      <Badge className={`${aiClass} text-xs`}>
        {prefix}AI: {aiScore?.toFixed(1)}%
      </Badge>
    </>
  );
}
