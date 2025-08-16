export type Recommendation = {
  title: string;
  description: string;
};

export type RecommendationState = {
  recommendations: Recommendation[];
  isLoading: boolean;
  error: string | null;
};

export type SleepStats = {
  sleepScore: number;
  sleepDuration: string;
  bedtime: string;
  wakeupTime: string;
};
