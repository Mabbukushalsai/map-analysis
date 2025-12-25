import { Building2, GraduationCap, Briefcase, TreePine, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FacilityType } from "@/types/analysis";
import { cn } from "@/lib/utils";

interface FacilitySelectorProps {
  onSelect: (facility: FacilityType) => void;
  onBack: () => void;
  selected: FacilityType | null;
}

const facilities: { type: FacilityType; label: string; icon: React.ElementType; description: string }[] = [
  { type: 'hospital', label: 'Hospital', icon: Building2, description: 'Medical facility requiring high accessibility' },
  { type: 'school', label: 'School', icon: GraduationCap, description: 'Educational institution in safe areas' },
  { type: 'office', label: 'Office', icon: Briefcase, description: 'Commercial space with transport links' },
  { type: 'park', label: 'Park', icon: TreePine, description: 'Recreational area in green zones' },
  { type: 'other', label: 'Other', icon: MoreHorizontal, description: 'Custom facility type' },
];

export const FacilitySelector = ({ onSelect, onBack, selected }: FacilitySelectorProps) => {
  return (
    <div className="glass-card p-8 animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <Building2 className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-lg">Select Facility Type</h3>
      </div>

      <p className="text-muted-foreground text-sm mb-6">
        Choose the type of facility you want to place. This affects the analysis criteria and recommendations.
      </p>

      <div className="grid gap-3 mb-6">
        {facilities.map((facility) => {
          const Icon = facility.icon;
          const isSelected = selected === facility.type;
          
          return (
            <button
              key={facility.type}
              onClick={() => onSelect(facility.type)}
              className={cn(
                "flex items-center gap-4 p-4 rounded-xl border transition-all text-left",
                isSelected
                  ? "border-primary bg-primary/10"
                  : "border-border hover:border-primary/50 hover:bg-muted/30"
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-lg flex items-center justify-center",
                isSelected ? "bg-primary text-primary-foreground" : "bg-muted"
              )}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="font-medium">{facility.label}</p>
                <p className="text-sm text-muted-foreground">{facility.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button 
          onClick={() => selected && onSelect(selected)} 
          disabled={!selected}
          className="flex-1"
        >
          Start Analysis
        </Button>
      </div>
    </div>
  );
};
