export interface PcaQuestion {
  id: string;
  stageId: number;
  caseStudy?: string;
  scenario: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  xpReward: number;
  difficulty: 'Associate' | 'Architect' | 'Boss';
}

export interface StageConfig {
  id: number;
  key: string;
  name: string;
  subtitle: string;
  guardianName: string;
  guardianTitle: string;
  themeColor: string;
  passThreshold: number; // minimum correct answers to clear stage (e.g. 3 out of 4)
  badgeName: string;
  badgeIcon: string;
  questions: PcaQuestion[];
}

export interface StageBestScore {
  correct: number;
  total: number;
  xp: number;
}

export interface PlayerProgress {
  uid?: string;
  displayName: string;
  photoURL?: string | null;
  xp: number;
  unlockedStage: number; // 1..5 (starts at 1, becomes 6 when all 5 cleared)
  completedStages: number[];
  stageBestScores: Record<number, StageBestScore>;
  badges: string[];
  totalAttempts: number;
  bestStreak: number;
  updatedAt?: string;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL?: string | null;
  xp: number;
  completedStagesCount: number;
  rankTitle: string;
}
