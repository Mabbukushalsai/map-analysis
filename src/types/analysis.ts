export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LandUseData {
  urban: number;
  forest: number;
  water: number;
  agriculture: number;
  barren: number;
}

export interface Recommendation {
  id: string;
  latitude: number;
  longitude: number;
  suitabilityScore: number;
  reason: string;
  features: string[];
}

export interface AnalysisResult {
  landUse: LandUseData;
  recommendations: Recommendation[];
  roadConnectivity: number;
  floodRisk: string;
  urbanDensity: string;
  imageDescription: string;
}

export type FacilityType = 'hospital' | 'school' | 'office' | 'park' | 'other';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export type AppStep = 'upload' | 'coordinates' | 'verify' | 'facility' | 'analyzing' | 'results';
