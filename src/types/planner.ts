export type ContentGoal =
  | "브랜드 인지도 향상"
  | "신규 고객 유입"
  | "제품 판매"
  | "팔로워 증가"
  | "고객 소통 및 참여 유도";

export type UploadPlatform = "인스타그램 릴스" | "유튜브 쇼츠" | "틱톡";

export type ContentType =
  | "정보 전달형"
  | "공감형"
  | "상황극"
  | "제품 소개형"
  | "트렌드 활용형";

export interface PlannerInput {
  brandOrProduct: string;
  description: string;
  targetAudience: string;
  goals: ContentGoal[];
  platforms: UploadPlatform[];
  contentTypes: ContentType[];
  keywords: [string, string, string];
  extraNotes: string;
}

export interface SceneItem {
  sceneNumber: number;
  timeRange: string;
  visual: string;
  narration: string;
  subtitle: string;
}

export interface PlanEvaluationCriterion {
  score: number;
  reason: string;
}

export interface PlanEvaluation {
  targetFit: PlanEvaluationCriterion;
  hookingAppeal: PlanEvaluationCriterion;
  brandFit: PlanEvaluationCriterion;
  productionFeasibility: PlanEvaluationCriterion;
  improvementNeeded: string;
}

export interface ContentPlan {
  id: string;
  title: string;
  intent: string;
  targetAudience: string;
  recommendationReason: string;
  hook: string;
  scenes: SceneItem[];
  filmingIdea: string;
  caption: string;
  cta: string;
  hashtags: string[];
  evaluation: PlanEvaluation;
}

export interface PlannerResponse {
  plans: ContentPlan[];
}

export interface RegenerateScriptResponse {
  hook: string;
  scenes: SceneItem[];
  filmingIdea: string;
  evaluation: PlanEvaluation;
}
