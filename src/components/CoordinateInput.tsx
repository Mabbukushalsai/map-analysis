import { useState } from "react";
import { MapPin, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Coordinates } from "@/types/analysis";

interface CoordinateInputProps {
  onCoordinatesSubmit: (coords: Coordinates) => void;
  onBack: () => void;
}

export const CoordinateInput = ({ onCoordinatesSubmit, onBack }: CoordinateInputProps) => {
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [errors, setErrors] = useState<{ lat?: string; lng?: string }>({});

  const validateCoordinates = (): boolean => {
    const newErrors: { lat?: string; lng?: string } = {};
    
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || lat < -90 || lat > 90) {
      newErrors.lat = "Latitude must be between -90 and 90";
    }
    if (isNaN(lng) || lng < -180 || lng > 180) {
      newErrors.lng = "Longitude must be between -180 and 180";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateCoordinates()) {
      onCoordinatesSubmit({
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
      });
    }
  };

  const loadSampleCoordinates = () => {
    setLatitude("40.7128");
    setLongitude("-74.0060");
    setErrors({});
  };

  return (
    <div className="glass-card p-8 animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <MapPin className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-lg">Enter Location Coordinates</h3>
      </div>

      <p className="text-muted-foreground text-sm mb-6">
        Provide the center coordinates of your satellite image for accurate geo-referencing.
      </p>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="space-y-2">
          <Label htmlFor="latitude">Latitude</Label>
          <Input
            id="latitude"
            type="number"
            step="any"
            placeholder="e.g., 40.7128"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            className={errors.lat ? "border-destructive" : ""}
          />
          {errors.lat && (
            <p className="text-xs text-destructive flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              {errors.lat}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="longitude">Longitude</Label>
          <Input
            id="longitude"
            type="number"
            step="any"
            placeholder="e.g., -74.0060"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            className={errors.lng ? "border-destructive" : ""}
          />
          {errors.lng && (
            <p className="text-xs text-destructive flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              {errors.lng}
            </p>
          )}
        </div>
      </div>

      <Button
        variant="link"
        onClick={loadSampleCoordinates}
        className="text-primary p-0 h-auto mb-6"
      >
        Use sample coordinates (New York City)
      </Button>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button onClick={handleSubmit} className="flex-1">
          Continue
        </Button>
      </div>
    </div>
  );
};
