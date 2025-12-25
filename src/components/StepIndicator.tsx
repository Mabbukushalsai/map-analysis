import { Check } from "lucide-react";
import { AppStep } from "@/types/analysis";
import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  currentStep: AppStep;
}

const steps: { key: AppStep; label: string }[] = [
  { key: 'upload', label: 'Upload' },
  { key: 'coordinates', label: 'Location' },
  { key: 'verify', label: 'Verify' },
  { key: 'facility', label: 'Facility' },
  { key: 'analyzing', label: 'Analyze' },
  { key: 'results', label: 'Results' },
];

const getStepIndex = (step: AppStep): number => {
  return steps.findIndex(s => s.key === step);
};

export const StepIndicator = ({ currentStep }: StepIndicatorProps) => {
  const currentIndex = getStepIndex(currentStep);

  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {steps.map((step, index) => {
        const isComplete = index < currentIndex;
        const isActive = index === currentIndex;
        const isPending = index > currentIndex;

        return (
          <div key={step.key} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "step-indicator",
                  isActive && "step-active",
                  isComplete && "step-complete",
                  isPending && "step-pending"
                )}
              >
                {isComplete ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>
              <span className={cn(
                "text-xs mt-1 transition-colors",
                isActive && "text-primary font-medium",
                isComplete && "text-primary/70",
                isPending && "text-muted-foreground"
              )}>
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={cn(
                "w-8 h-0.5 mx-2 transition-colors",
                index < currentIndex ? "bg-primary/50" : "bg-border"
              )} />
            )}
          </div>
        );
      })}
    </div>
  );
};
