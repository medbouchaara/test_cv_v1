export enum EditMode {
  NONE = 'NONE',
  BACKGROUND = 'BACKGROUND',
  CLOTHES = 'CLOTHES',
}

export interface PresetOption {
  id: string;
  label: string;
  value: string;
  color?: string; // For background colors
  image?: string; // For preview images
  icon?: any;
}

export interface GenerationConfig {
  prompt: string;
  originalImage: string; // Base64
}
