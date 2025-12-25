
export interface MarkerColor {
  id: number;
  name: string;
  hex: string;
  textColor: string;
  technique: string;
  blending: string;
  primaryUses: string[];
  tutorialLink?: string; // Link to specific technique tutorials
}

export interface ColoringRegion {
  region: string;
  colorId: number;
  reason: string;
}

export interface ProcessingResult {
  coloredImageUrl: string | null;
  coloringGuide: ColoringRegion[];
  finalVariations?: string[]; // Array for the 5 final interpretations
}

export interface SavedSketch {
  id: string;
  timestamp: number;
  originalImage: string;
  result: ProcessingResult;
  filters: {
    brightness: number;
    contrast: number;
    saturation: number;
  };
  userDescription?: string;
  title?: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT',
  GALLERY = 'GALLERY',
  ERROR = 'ERROR'
}