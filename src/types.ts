export interface User {
  id: string;
  emailOrPhone: string;
  name: string;
}

export interface FarmProfile {
  id: string;
  userId: string;
  name: string;
  cropType: string;
  locationName: string;
  latitude: number;
  longitude: number;
  plantingDate: string;
  createdAt: string;
}

export interface WeatherForecast {
  date: string; // e.g., "Monday, Jul 5"
  temp: number; // in Celsius
  condition: string; // e.g., "Rainy", "Sunny"
  description: string; // e.g., "moderate rain"
  rainChance: number; // percentage
}

export interface AnalysisResult {
  diseaseName: string;
  confidence: number; // 0 to 100
  description: string;
  organicTreatment: string;
  chemicalTreatment: string;
  weatherImpact: string; // How current weather alters treatment (e.g. "Rain tomorrow: Delay spraying")
  actionPlan: string[];
}

export type AgentName = 'Orchestrator' | 'Diagnosis' | 'Weather' | 'Treatment' | 'Scheduler';

export interface AgentThinkingStep {
  agent: AgentName;
  status: 'running' | 'completed' | 'failed';
  message: string;
  timestamp: string; // ISO string
}

export interface ScanHistory {
  id: string;
  farmId: string;
  userId: string;
  imageUrl: string; // base64 string
  cropType: string;
  analysis: AnalysisResult;
  thinkingSteps: AgentThinkingStep[];
  weatherForecast: WeatherForecast[];
  createdAt: string;
  reminderScheduled: boolean;
  reminderDays?: number;
  reminderDate?: string;
}

export interface Reminder {
  id: string;
  userId: string;
  farmId: string;
  farmName: string;
  scanId: string;
  cropType: string;
  diseaseName: string;
  scheduledDate: string; // ISO string or YYYY-MM-DD
  daysCount: number;
  status: 'pending' | 'completed';
  createdAt: string;
}
