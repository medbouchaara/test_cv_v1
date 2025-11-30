import { PresetOption } from "./types";

export const BACKGROUND_PRESETS: PresetOption[] = [
  { id: 'bg-white', label: 'أبيض', value: 'pure white background', color: '#ffffff' },
  { id: 'bg-green', label: 'أخضر', value: 'green screen background', color: '#22c55e' },
  { id: 'bg-blue', label: 'أزرق', value: 'studio blue background', color: '#3b82f6' },
  { id: 'bg-office', label: 'مكتب', value: 'modern office background, blurred', color: '#94a3b8' },
  { id: 'bg-beach', label: 'شاطئ', value: 'sunny beach background', color: '#fcd34d' },
  { id: 'bg-city', label: 'مدينة', value: 'city street at night, bokeh', color: '#475569' },
];

export const CLOTHING_PRESETS: PresetOption[] = [
  { id: 'cloth-suit', label: 'بدلة رسمية', value: 'dark blue business suit, white shirt, red tie' },
  { id: 'cloth-thobe', label: 'ثوب تقليدي', value: 'traditional white Saudi Thobe' },
  { id: 'cloth-casual', label: 'كاجوال', value: 'white t-shirt and denim jacket' },
  { id: 'cloth-doctor', label: 'طبيب', value: 'white doctor coat with stethoscope' },
  { id: 'cloth-cyber', label: 'سايبر بانك', value: 'futuristic cyberpunk neon jacket' },
];
