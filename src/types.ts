export interface MummaProfile {
  name: string;
  age: number;
  weight: number; // kg
  height: number; // cm
  wakeUpTime: string;
  sleepTime: string;
  diseases: string[];
  allergies: string[];
  favouriteFoods: string[];
  dislikedFoods: string[];
  doctorInstructions: string[];
  language: string; // "Hindi", "Bhojpuri", "Maithili", etc.
}

export interface Medicine {
  id: string;
  name: string;
  purpose: string; // e.g. "रक्तचाप (BP)" or "Sugar"
  timing: {
    morning: boolean;
    afternoon: boolean;
    evening: boolean;
    night: boolean;
  };
  dosage: string; // e.g., "1 गोली", "1/2 चम्मच"
  stock: number; // number of tablets
  takenToday: {
    morning?: boolean;
    afternoon?: boolean;
    evening?: boolean;
    night?: boolean;
  };
  explanationHindi: string; // Simple Hindi explanation of what it is
  interactionsHindi?: string; // Food/drug interactions
}

export interface Meal {
  title: string;
  hindiTitle: string;
  time: string;
  descriptionHindi: string;
  nutrients: {
    protein?: string;
    fiber?: string;
    iron?: string;
    calcium?: string;
    calories?: string;
  };
  whyChosenHindi: string;
}

export interface DailyMealPlan {
  breakfast: Meal;
  lunch: Meal;
  eveningSnack: Meal;
  dinner: Meal;
  tipsHindi: string[];
}

export interface WaterLog {
  target: number; // glasses
  consumed: number; // glasses
  history: string[]; // timestamps e.g. "09:30 AM"
}

export interface ExerciseItem {
  id: string;
  title: string;
  hindiTitle: string;
  type: "walking" | "yoga" | "stretch" | "breathing" | "joints";
  duration: string; // e.g., "10 मिनट"
  descriptionHindi: string;
  stepsHindi: string[];
  iconName: string;
  completedToday: boolean;
}

export interface MedicalReport {
  id: string;
  fileName: string;
  title: string;
  date: string;
  summaryHindi: string;
  abnormalValues: {
    parameter: string;
    value: string;
    referenceRange: string;
    severity: "normal" | "low" | "high" | "critical";
    simpleExplanationHindi: string;
  }[];
  dietaryAdviceHindi: string;
  preparedQuestionsHindi: string[];
  trendAnalysis?: string;
}

export interface AIConversationMessage {
  id: string;
  sender: "mumma" | "ai" | "system";
  text: string;
  timestamp: string;
  spoken?: boolean;
}

export interface GardenPlant {
  id: string;
  name: string;
  hindiName: string;
  stage: 1 | 2 | 3 | 4; // 1: seed, 2: sprout, 3: growing, 4: blooming
  healthPoints: number; // 0 to 100
  flowers: number;
}

export interface CaregiverAlert {
  id: string;
  type: "medicine_missed" | "low_stock" | "abnormal_report" | "water_low" | "high_sugar_bp";
  title: string;
  description: string;
  timestamp: string;
  resolved: boolean;
}
