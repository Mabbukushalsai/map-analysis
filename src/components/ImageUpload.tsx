import { useCallback, useState } from "react";
import { Upload, Image, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import satelliteDemo from "@/assets/satellite-demo.jpg";

interface ImageUploadProps {
  onImageUpload: (imageData: string) => void;
  uploadedImage: string | null;
  onClear: () => void;
}

export const ImageUpload = ({ onImageUpload, uploadedImage, onClear }: ImageUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onImageUpload(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  }, [onImageUpload]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onImageUpload(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  }, [onImageUpload]);

  const loadDemoImage = useCallback(() => {
    // Load the local demo satellite image
    fetch(satelliteDemo)
      .then(res => res.blob())
      .then(blob => {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            onImageUpload(event.target.result as string);
          }
        };
        reader.readAsDataURL(blob);
      });
  }, [onImageUpload]);

  if (uploadedImage) {
    return (
      <div className="glass-card p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Image className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">Satellite Image Uploaded</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="text-muted-foreground hover:text-destructive"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="relative rounded-lg overflow-hidden">
          <img
            src={uploadedImage}
            alt="Uploaded satellite imagery"
            className="w-full h-64 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent pointer-events-none" />
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-8 animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <Upload className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-lg">Upload Satellite Image</h3>
      </div>
      
      <div
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        className={cn(
          "border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer",
          isDragging 
            ? "border-primary bg-primary/10" 
            : "border-border hover:border-primary/50 hover:bg-muted/30"
        )}
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
          id="image-upload"
        />
        <label htmlFor="image-upload" className="cursor-pointer">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <div>
              <p className="font-medium mb-1">Drop your satellite image here</p>
              <p className="text-sm text-muted-foreground">or click to browse</p>
            </div>
            <p className="text-xs text-muted-foreground">
              Supports: PNG, JPG, WEBP (max 20MB)
            </p>
          </div>
        </label>
      </div>

      <div className="mt-6 flex justify-center">
        <Button
          variant="outline"
          onClick={loadDemoImage}
          className="gap-2"
        >
          <Sparkles className="w-4 h-4" />
          Load Demo Image
        </Button>
      </div>
    </div>
  );
};
