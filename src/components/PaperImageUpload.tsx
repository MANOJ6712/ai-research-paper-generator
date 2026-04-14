import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ImagePlus, Loader2, X, Trash2 } from "lucide-react";

interface PaperImage {
  id: string;
  image_url: string;
  caption: string | null;
  section: string;
  position: number;
}

interface PaperImageUploadProps {
  paperId: string;
  section: string;
  images: PaperImage[];
  onImageAdded: () => void;
}

export function PaperImageUpload({ paperId, section, images, onImageAdded }: PaperImageUploadProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [caption, setCaption] = useState("");

  const sectionImages = images.filter((img) => img.section === section);

  const handleUpload = async (file: File) => {
    if (!user) return;
    setUploading(true);

    try {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${paperId}/${section}-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("paper-images")
        .upload(path, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("paper-images")
        .getPublicUrl(path);

      const { error: dbError } = await supabase.from("paper_images").insert({
        paper_id: paperId,
        user_id: user.id,
        image_url: publicUrl,
        caption: caption || null,
        section,
        position: sectionImages.length,
      });

      if (dbError) throw dbError;

      setCaption("");
      setShowUpload(false);
      onImageAdded();
      toast({ title: "Image added" });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (imageId: string) => {
    try {
      await supabase.from("paper_images").delete().eq("id", imageId);
      onImageAdded();
      toast({ title: "Image removed" });
    } catch {
      toast({ title: "Failed to remove image", variant: "destructive" });
    }
  };

  return (
    <div className="my-3">
      {sectionImages.map((img) => (
        <div key={img.id} className="relative group mb-3">
          <img
            src={img.image_url}
            alt={img.caption || "Paper figure"}
            className="max-w-full rounded border border-border"
          />
          {img.caption && (
            <p className="text-xs text-center italic text-muted-foreground mt-1">{img.caption}</p>
          )}
          <button
            onClick={() => handleDelete(img.id)}
            className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      ))}

      {showUpload ? (
        <div className="border border-dashed border-border rounded-lg p-3 space-y-2 bg-muted/30">
          <Input
            placeholder="Caption (optional)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="text-xs h-8"
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="text-xs"
              disabled={uploading}
              onClick={() => document.getElementById(`img-input-${section}`)?.click()}
            >
              {uploading ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <ImagePlus className="h-3 w-3 mr-1" />}
              Choose Image
            </Button>
            <Button size="sm" variant="ghost" className="text-xs" onClick={() => setShowUpload(false)}>
              <X className="h-3 w-3" />
            </Button>
          </div>
          <input
            id={`img-input-${section}`}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
          />
        </div>
      ) : (
        <button
          onClick={() => setShowUpload(true)}
          className="w-full py-1.5 border border-dashed border-border rounded text-xs text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors flex items-center justify-center gap-1"
        >
          <ImagePlus className="h-3 w-3" /> Add Image
        </button>
      )}
    </div>
  );
}
