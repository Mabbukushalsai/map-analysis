import { Check, MapPin, Image } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Coordinates } from "@/types/analysis";
import { MapPreview } from "./MapPreview";

interface VerificationStepProps {
  image: string;
  coordinates: Coordinates;
  onConfirm: () => void;
  onBack: () => void;
}

export const VerificationStep = ({ image, coordinates, onConfirm, onBack }: VerificationStepProps) => {
  return (
    <div className="glass-card p-8 animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <Check className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-lg">Verify Image & Location</h3>
      </div>

      <p className="text-muted-foreground text-sm mb-6">
        Please confirm that the satellite image matches the specified location on the map.
      </p>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Image className="w-4 h-4 text-primary" />
            <span>Satellite Image</span>
          </div>
          <div className="rounded-lg overflow-hidden">
            <img
              src={image}
              alt="Satellite imagery"
              className="w-full h-48 object-cover"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <MapPin className="w-4 h-4 text-primary" />
            <span>Map Location</span>
          </div>
          <MapPreview coordinates={coordinates} className="h-48" />
        </div>
      </div>

      <div className="p-4 rounded-lg bg-muted/50 mb-6">
        <p className="text-sm font-mono">
          <span className="text-muted-foreground">Coordinates: </span>
          <span className="text-primary">{coordinates.latitude.toFixed(4)}, {coordinates.longitude.toFixed(4)}</span>
        </p>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button onClick={onConfirm} className="flex-1">
          Confirm & Continue
        </Button>
      </div>
    </div>
  );
};
