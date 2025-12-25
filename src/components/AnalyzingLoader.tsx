import { useEffect, useState } from "react";
import { Loader2, Cpu, Satellite, MapPin, Brain } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalyzingLoaderProps {
  stage: number;
}

const stages = [
  { icon: Satellite, label: "Parsing satellite imagery", description: "Extracting color patterns and textures..." },
  { icon: Cpu, label: "Running segmentation model", description: "Classifying land use regions..." },
  { icon: MapPin, label: "Detecting roads & infrastructure", description: "Mapping connectivity patterns..." },
  { icon: Brain, label: "Generating recommendations", description: "Analyzing optimal locations..." },
];

export const AnalyzingLoader = ({ stage }: AnalyzingLoaderProps) => {
  const [dots, setDots] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? "" : prev + ".");
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-card p-8 animate-fade-in">
      <div className="flex flex-col items-center text-center mb-8">
        <div className="relative mb-6">
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
          <div className="absolute inset-0 rounded-full animate-pulse-glow" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Analyzing Satellite Image</h3>
        <p className="text-muted-foreground text-sm">
          AI-powered land use analysis in progress{dots}
        </p>
      </div>

      <div className="space-y-4">
        {stages.map((s, index) => {
          const Icon = s.icon;
          const isActive = index === stage;
          const isComplete = index < stage;

          return (
            <div
              key={index}
              className={cn(
                "flex items-center gap-4 p-4 rounded-lg transition-all",
                isActive && "bg-primary/10 border border-primary/30",
                isComplete && "opacity-50",
                !isActive && !isComplete && "opacity-30"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center",
                isActive ? "bg-primary text-primary-foreground" : "bg-muted"
              )}>
                {isActive ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>
              <div>
                <p className={cn("font-medium", isActive && "text-primary")}>{s.label}</p>
                <p className="text-sm text-muted-foreground">{s.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
