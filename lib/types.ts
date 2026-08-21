import { PriorityLevel } from "@prisma/client";

export type AiAnalysis = {
  issueType: string;
  priorityLevel: PriorityLevel;
  priorityScore: number;
  confidence: number;
  reasoning: string;
  recommendedDepartment: string;
  estimatedRepairHours: number;
  estimatedCost: number;
  sensitiveLocation: boolean;
  publicSafetyRisk: number;
};

export type DashboardStats = {
  total: number;
  solved: number;
  pending: number;
  critical: number;
  aiVerified: number;
};
