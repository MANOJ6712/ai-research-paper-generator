import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

interface EmptyPapersStateProps {
  showGenerateButton?: boolean;
}

export function EmptyPapersState({ showGenerateButton = false }: EmptyPapersStateProps) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
      <Card className="bg-card border-border">
        <CardContent className="py-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No papers yet. Generate your first paper!</p>
          {showGenerateButton && (
            <Button asChild className="mt-4"><Link to="/generate">Generate Paper</Link></Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
