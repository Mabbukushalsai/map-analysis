import { MapPin, CheckCircle2, AlertTriangle, TrendingUp, Navigation, Droplets, Building } from "lucide-react";
import { AnalysisResult, FacilityType, LandUseData } from "@/types/analysis";
import { cn } from "@/lib/utils";

interface AnalysisResultsProps {
  result: AnalysisResult;
  facilityType: FacilityType;
  image: string;
}

const landUseLabels: Record<keyof LandUseData, { label: string; color: string }> = {
  urban: { label: 'Urban', color: 'bg-urban' },
  forest: { label: 'Forest', color: 'bg-forest' },
  water: { label: 'Water', color: 'bg-water' },
  agriculture: { label: 'Agriculture', color: 'bg-agriculture' },
  barren: { label: 'Barren', color: 'bg-barren' },
};

export const AnalysisResults = ({ result, facilityType, image }: AnalysisResultsProps) => {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Image with Segmentation Overlay */}
      <div className="glass-card p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Building className="w-5 h-5 text-primary" />
          Land Use Segmentation
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Original Image</p>
            <div className="rounded-lg overflow-hidden">
              <img src={image} alt="Original satellite" className="w-full h-48 object-cover" />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">AI Detection Overlay</p>
            <div className="rounded-lg overflow-hidden relative">
              <img src={image} alt="Segmented" className="w-full h-48 object-cover" />
              <div className="absolute inset-0 bg-gradient-to-br from-urban/30 via-forest/20 to-water/30 mix-blend-overlay" />
              <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1">
                {Object.entries(result.landUse).map(([key, value]) => {
                  if (value < 5) return null;
                  const info = landUseLabels[key as keyof LandUseData];
                  return (
                    <span
                      key={key}
                      className={cn("px-2 py-0.5 rounded text-xs font-medium text-white", info.color)}
                    >
                      {info.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Land Use Statistics */}
      <div className="glass-card p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Land Use Distribution
        </h3>
        <p className="text-sm text-muted-foreground mb-4">{result.imageDescription}</p>
        <div className="space-y-3">
          {Object.entries(result.landUse)
            .sort(([, a], [, b]) => b - a)
            .map(([key, value]) => {
              const info = landUseLabels[key as keyof LandUseData];
              return (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{info.label}</span>
                    <span className="font-mono">{value.toFixed(1)}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all duration-1000", info.color)}
                      style={{ width: `${value}%` }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Infrastructure Metrics */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Navigation className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">Road Connectivity</span>
          </div>
          <p className="text-2xl font-bold">{result.roadConnectivity}%</p>
          <p className="text-xs text-muted-foreground mt-1">
            {result.roadConnectivity > 70 ? 'Excellent access' : result.roadConnectivity > 40 ? 'Moderate access' : 'Limited access'}
          </p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Droplets className="w-4 h-4 text-water" />
            <span className="text-sm text-muted-foreground">Flood Risk</span>
          </div>
          <p className={cn(
            "text-2xl font-bold",
            result.floodRisk === 'Low' ? 'text-forest' : result.floodRisk === 'Medium' ? 'text-accent' : 'text-destructive'
          )}>
            {result.floodRisk}
          </p>
          <p className="text-xs text-muted-foreground mt-1">Based on water proximity</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Building className="w-4 h-4 text-urban" />
            <span className="text-sm text-muted-foreground">Urban Density</span>
          </div>
          <p className="text-2xl font-bold">{result.urbanDensity}</p>
          <p className="text-xs text-muted-foreground mt-1">Development level</p>
        </div>
      </div>

      {/* Recommendations */}
      <div className="glass-card p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-accent" />
          Recommended Locations for {facilityType.charAt(0).toUpperCase() + facilityType.slice(1)}
        </h3>
        <div className="space-y-4">
          {result.recommendations.map((rec, index) => (
            <div
              key={rec.id}
              className={cn(
                "p-4 rounded-xl border transition-all",
                index === 0 ? "border-accent bg-accent/10" : "border-border"
              )}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {index === 0 ? (
                    <CheckCircle2 className="w-5 h-5 text-accent" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-muted-foreground" />
                  )}
                  <span className="font-medium">Location {index + 1}</span>
                </div>
                <div className={cn(
                  "px-3 py-1 rounded-full text-sm font-medium",
                  rec.suitabilityScore >= 80 ? "bg-forest/20 text-forest" :
                  rec.suitabilityScore >= 60 ? "bg-accent/20 text-accent" :
                  "bg-muted text-muted-foreground"
                )}>
                  {rec.suitabilityScore}% suitable
                </div>
              </div>
              <p className="text-sm font-mono text-muted-foreground mb-2">
                {rec.latitude.toFixed(6)}, {rec.longitude.toFixed(6)}
              </p>
              <p className="text-sm mb-3">{rec.reason}</p>
              <div className="flex flex-wrap gap-2">
                {rec.features.map((feature, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 bg-muted rounded text-xs"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
