import { useState, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { ImagePlus, Loader2, X, Trash2, Crop, Check, Maximize2 } from "lucide-react";
import ReactCrop, { type Crop as CropType, type PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface PaperImage {
  id: string;
  image_url: string;
  caption: string | null;
  section: string;
  position: number;
  display_width: number;
}

interface PaperImageUploadProps {
  paperId: string;
  section: string;
  images: PaperImage[];
  onImageAdded: () => void;
}

function getCroppedBlob(image: HTMLImageElement, crop: PixelCrop): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  canvas.width = crop.width * scaleX;
  canvas.height = crop.height * scaleY;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    canvas.width,
    canvas.height
  );
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Crop failed"))), "image/png");
  });
}

function ImageWithResize({ img, onDelete, onImageAdded }: { img: PaperImage; onDelete: (id: string) => void; onImageAdded: () => void }) {
  const [width, setWidth] = useState(img.display_width ?? 100);
  const [showResize, setShowResize] = useState(false);
  const { toast } = useToast();

  const saveWidth = async (val: number) => {
    setWidth(val);
    const { error } = await supabase.from("paper_images").update({ display_width: val }).eq("id", img.id);
    if (error) toast({ title: "Failed to save size", variant: "destructive" });
    else onImageAdded();
  };

  return (
    <div className="relative group mb-3">
      <div style={{ width: `${width}%` }} className="mx-auto transition-all">
        <img
          src={img.image_url}
          alt={img.caption || "Paper figure"}
          className="w-full rounded border border-border"
        />
      </div>
      {img.caption && (
        <p className="text-xs text-center italic text-muted-foreground mt-1">{img.caption}</p>
      )}
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => setShowResize(!showResize)}
          className="bg-muted text-foreground rounded-full p-1"
          title="Resize image"
        >
          <Maximize2 className="h-3 w-3" />
        </button>
        <button
          onClick={() => onDelete(img.id)}
          className="bg-destructive text-destructive-foreground rounded-full p-1"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
      {showResize && (
        <div className="flex items-center gap-2 mt-2 px-4">
          <span className="text-xs text-muted-foreground w-8">{width}%</span>
          <Slider
            value={[width]}
            onValueChange={([v]) => setWidth(v)}
            onValueCommit={([v]) => saveWidth(v)}
            min={20}
            max={100}
            step={5}
            className="flex-1"
          />
        </div>
      )}
    </div>
  );
}

export function PaperImageUpload({ paperId, section, images, onImageAdded }: PaperImageUploadProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [caption, setCaption] = useState("");

  // Crop state
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [imgSrc, setImgSrc] = useState("");
  const [crop, setCrop] = useState<CropType>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const sectionImages = images.filter((img) => img.section === section);

  const onFileSelected = (file: File) => {
    setOriginalFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setImgSrc(reader.result as string);
      setCrop(undefined);
      setCompletedCrop(undefined);
      setCropDialogOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = useCallback(async (blob: Blob, ext: string) => {
    if (!user) return;
    setUploading(true);
    try {
      const path = `${user.id}/${paperId}/${section}-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("paper-images")
        .upload(path, blob);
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
  }, [user, paperId, section, caption, sectionImages.length, onImageAdded, toast]);

  const handleCropConfirm = async () => {
    if (!originalFile) return;
    if (completedCrop && imgRef.current) {
      try {
        const croppedBlob = await getCroppedBlob(imgRef.current, completedCrop);
        setCropDialogOpen(false);
        await handleUpload(croppedBlob, "png");
      } catch {
        toast({ title: "Crop failed", variant: "destructive" });
      }
    } else {
      // No crop selected, upload original
      setCropDialogOpen(false);
      const ext = originalFile.name.split(".").pop() || "png";
      await handleUpload(originalFile, ext);
    }
  };

  const handleSkipCrop = async () => {
    if (!originalFile) return;
    setCropDialogOpen(false);
    const ext = originalFile.name.split(".").pop() || "png";
    await handleUpload(originalFile, ext);
  };

  const handleDelete = async (imageId: string) => {
    const { error } = await supabase.from("paper_images").delete().eq("id", imageId);
    if (error) {
      toast({ title: "Failed to remove image", description: error.message, variant: "destructive" });
      return;
    }
    onImageAdded();
    toast({ title: "Image removed" });
  };

  return (
    <div className="my-3">
      {sectionImages.map((img) => (
        <ImageWithResize key={img.id} img={img} onDelete={handleDelete} onImageAdded={onImageAdded} />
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
            onChange={(e) => e.target.files?.[0] && onFileSelected(e.target.files[0])}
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

      {/* Crop Dialog */}
      <Dialog open={cropDialogOpen} onOpenChange={setCropDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crop className="h-4 w-4" /> Crop Image
            </DialogTitle>
          </DialogHeader>
          <div className="flex justify-center max-h-[60vh] overflow-auto">
            {imgSrc && (
              <ReactCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                onComplete={(c) => setCompletedCrop(c)}
              >
                <img
                  ref={imgRef}
                  src={imgSrc}
                  alt="Crop preview"
                  style={{ maxHeight: "55vh", maxWidth: "100%" }}
                />
              </ReactCrop>
            )}
          </div>
          <DialogFooter className="flex gap-2 sm:gap-2">
            <Button variant="outline" size="sm" onClick={handleSkipCrop} disabled={uploading}>
              Skip Crop
            </Button>
            <Button size="sm" onClick={handleCropConfirm} disabled={uploading}>
              {uploading ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Check className="h-3 w-3 mr-1" />}
              {completedCrop ? "Crop & Upload" : "Upload"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
