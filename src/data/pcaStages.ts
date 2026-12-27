import type { StageConfig } from '../types/game';
import { STAGE_1_QUESTIONS } from './questions/stage1Architecture';
import { STAGE_2_QUESTIONS } from './questions/stage2Networking';
import { STAGE_3_QUESTIONS } from './questions/stage3ComputeData';
import { STAGE_4_QUESTIONS } from './questions/stage4Reliability';
import { STAGE_5_QUESTIONS } from './questions/stage5BossSpire';

export const PCA_STAGES: StageConfig[] = [
  {
    id: 1,
    key: 'architecture',
    name: 'Architecture Citadel',
    subtitle: 'Design, Migration & Case Studies',
    guardianName: 'Arch. Aria',
    guardianTitle: 'Keeper of Blueprints',
    themeColor: '#38BDF8',
    passThreshold: 3,
    badgeName: 'Blueprint Seal',
    badgeIcon: '🏛️',
    questions: STAGE_1_QUESTIONS,
  },
  {
    id: 2,
    key: 'networking',
    name: 'VPC Fortress',
    subtitle: 'Hybrid Networking, Security & IAM',
    guardianName: 'Sentinel Kael',
    guardianTitle: 'Lord of Zero-Trust',
    themeColor: '#00E5A0',
    passThreshold: 3,
    badgeName: 'Zero-Trust Shield',
    badgeIcon: '🛡️',
    questions: STAGE_2_QUESTIONS,
  },
  {
    id: 3,
    key: 'compute-data',
    name: 'Compute & Data Sanctum',
    subtitle: 'GKE, Serverless & Storage',
    guardianName: 'Oracle Vega',
    guardianTitle: 'Alchemist of Pipelines',
    themeColor: '#FFD166',
    passThreshold: 3,
    badgeName: 'Spanner Key',
    badgeIcon: '⚡',
    questions: STAGE_3_QUESTIONS,
  },
  {
    id: 4,
    key: 'reliability',
    name: 'SRE Outpost',
    subtitle: 'Reliability, DR, Observability & FinOps',
    guardianName: 'Captain Sol',
    guardianTitle: 'Guardian of Five Nines',
    themeColor: '#FB923C',
    passThreshold: 3,
    badgeName: 'Five-Nines Emblem',
    badgeIcon: '🔥',
    questions: STAGE_4_QUESTIONS,
  },
  {
    id: 5,
    key: 'boss-spire',
    name: "Architect's Spire (Final Boss)",
    subtitle: 'Multi-Constraint PCA Scenarios',
    guardianName: 'Drakon Cloud',
    guardianTitle: 'Grand PCA Examiner',
    themeColor: '#FF4D6D',
    passThreshold: 3,
    badgeName: 'Cloud Architect Crown',
    badgeIcon: '👑',
    questions: STAGE_5_QUESTIONS,
  },
];

export function getRankTitle(xp: number): string {
  if (xp >= 2000) return 'PCA Master';
  if (xp >= 1400) return 'Senior Architect';
  if (xp >= 800) return 'Network Engineer';
  if (xp >= 300) return 'GCP Explorer';
  return 'Cloud Apprentice';
}
