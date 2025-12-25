import { useState, useCallback, useEffect } from "react";
import { Satellite } from "lucide-react";
import { StepIndicator } from "@/components/StepIndicator";
import { ImageUpload } from "@/components/ImageUpload";
import { CoordinateInput } from "@/components/CoordinateInput";
import { VerificationStep } from "@/components/VerificationStep";
import { FacilitySelector } from "@/components/FacilitySelector";
import { AnalyzingLoader } from "@/components/AnalyzingLoader";
import { AnalysisResults } from "@/components/AnalysisResults";
import { AIChatBox } from "@/components/AIChatBox";
import { AppStep, Coordinates, FacilityType, AnalysisResult } from "@/types/analysis";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [step, setStep] = useState<AppStep>('upload');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [facilityType, setFacilityType] = useState<FacilityType | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analyzeStage, setAnalyzeStage] = useState(0);
  const { toast } = useToast();

  const handleImageUpload = useCallback((imageData: string) => {
    setUploadedImage(imageData);
    setStep('coordinates');
  }, []);

  const handleClearImage = useCallback(() => {
    setUploadedImage(null);
    setStep('upload');
  }, []);

  const handleCoordinatesSubmit = useCallback((coords: Coordinates) => {
    setCoordinates(coords);
    setStep('verify');
  }, []);

  const handleVerify = useCallback(() => {
    setStep('facility');
  }, []);

  const handleFacilitySelect = useCallback((facility: FacilityType) => {
    setFacilityType(facility);
    if (facility) {
      setStep('analyzing');
      runAnalysis(facility);
    }
  }, [uploadedImage, coordinates]);

  const runAnalysis = async (facility: FacilityType) => {
    if (!uploadedImage || !coordinates) return;

    try {
      // Simulate stages for UX
      const stageInterval = setInterval(() => {
        setAnalyzeStage(prev => Math.min(prev + 1, 3));
      }, 2000);

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          imageData: uploadedImage,
          coordinates,
          facilityType: facility,
        }),
      });

      clearInterval(stageInterval);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Analysis failed');
      }

      const result = await response.json();
      setAnalysisResult(result);
      setStep('results');
      
      toast({
        title: "Analysis Complete",
        description: "AI has analyzed your satellite image and generated recommendations.",
      });
    } catch (error) {
      console.error('Analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Please try again later.",
        variant: "destructive",
      });
      setStep('facility');
    }
  };

  const handleBack = useCallback(() => {
    if (step === 'coordinates') setStep('upload');
    else if (step === 'verify') setStep('coordinates');
    else if (step === 'facility') setStep('verify');
  }, [step]);

  const resetAnalysis = useCallback(() => {
    setStep('upload');
    setUploadedImage(null);
    setCoordinates(null);
    setFacilityType(null);
    setAnalysisResult(null);
    setAnalyzeStage(0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm sticky top-0 z-50 bg-background/80">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center">
              <Satellite className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-lg gradient-text">UrbanPlan AI</h1>
              <p className="text-xs text-muted-foreground">Satellite Analysis Tool</p>
            </div>
          </div>
          {step === 'results' && (
            <button
              onClick={resetAnalysis}
              className="text-sm text-primary hover:underline"
            >
              New Analysis
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <StepIndicator currentStep={step} />

        {step === 'upload' && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8 animate-fade-in">
              <h2 className="text-3xl font-bold mb-3">
                <span className="gradient-text">AI-Powered</span> Urban Planning
              </h2>
              <p className="text-muted-foreground max-w-lg mx-auto">
                Upload a satellite image to analyze land use patterns and get AI-driven 
                facility placement recommendations.
              </p>
            </div>
            <ImageUpload
              onImageUpload={handleImageUpload}
              uploadedImage={uploadedImage}
              onClear={handleClearImage}
            />
          </div>
        )}

        {step === 'coordinates' && (
          <div className="max-w-2xl mx-auto">
            <CoordinateInput
              onCoordinatesSubmit={handleCoordinatesSubmit}
              onBack={handleBack}
            />
          </div>
        )}

        {step === 'verify' && uploadedImage && coordinates && (
          <div className="max-w-3xl mx-auto">
            <VerificationStep
              image={uploadedImage}
              coordinates={coordinates}
              onConfirm={handleVerify}
              onBack={handleBack}
            />
          </div>
        )}

        {step === 'facility' && (
          <div className="max-w-2xl mx-auto">
            <FacilitySelector
              onSelect={handleFacilitySelect}
              onBack={handleBack}
              selected={facilityType}
            />
          </div>
        )}

        {step === 'analyzing' && (
          <div className="max-w-2xl mx-auto">
            <AnalyzingLoader stage={analyzeStage} />
          </div>
        )}

        {step === 'results' && analysisResult && uploadedImage && coordinates && facilityType && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <AnalysisResults
                result={analysisResult}
                facilityType={facilityType}
                image={uploadedImage}
              />
            </div>
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <AIChatBox
                  analysisResult={analysisResult}
                  facilityType={facilityType}
                  coordinates={coordinates}
                  imageData={uploadedImage}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>UrbanPlan AI - Powered by advanced satellite imagery analysis</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
