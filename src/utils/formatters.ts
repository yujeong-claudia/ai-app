import type { ContentPlan, SceneItem } from "../types/planner";

export function countCharacters(text: string): {
  withSpaces: number;
  withoutSpaces: number;
} {
  return {
    withSpaces: text.length,
    withoutSpaces: text.replace(/\s/g, "").length,
  };
}

export function formatScenesText(scenes: SceneItem[]): string {
  return scenes
    .map(
      (s) =>
        `[장면 ${s.sceneNumber} | ${s.timeRange}]\n- 화면: ${s.visual}\n- 대사/내레이션: ${s.narration}\n- 화면 자막: ${s.subtitle}`
    )
    .join("\n\n");
}

export function formatSinglePlanText(plan: ContentPlan, index: number): string {
  const scenesText = formatScenesText(plan.scenes);
  const hashtagsText = plan.hashtags.join(" ");

  return [
    `=== 기획안 ${index + 1}: ${plan.title} ===`,
    "",
    `1. 콘텐츠 제목\n${plan.title}`,
    "",
    `2. 기획 의도\n${plan.intent}`,
    "",
    `3. 타깃 고객\n${plan.targetAudience}`,
    "",
    `4. 추천 이유\n${plan.recommendationReason}`,
    "",
    `5. 첫 3초 후킹 문구\n${plan.hook}`,
    "",
    `6. 장면별 상세 대본\n${scenesText}`,
    "",
    `7. 촬영 및 화면 연출 아이디어\n${plan.filmingIdea}`,
    "",
    `8. 게시글 캡션\n${plan.caption}`,
    "",
    `9. 행동 유도 문구(CTA)\n${plan.cta}`,
    "",
    `10. 추천 해시태그\n${hashtagsText}`,
    "",
    `[기획안 자체 평가]`,
    `- 타깃 적합성: ${plan.evaluation.targetFit.score}/5점 (${plan.evaluation.targetFit.reason})`,
    `- 후킹 매력도: ${plan.evaluation.hookingAppeal.score}/5점 (${plan.evaluation.hookingAppeal.reason})`,
    `- 브랜드 적합성: ${plan.evaluation.brandFit.score}/5점 (${plan.evaluation.brandFit.reason})`,
    `- 제작 현실성: ${plan.evaluation.productionFeasibility.score}/5점 (${plan.evaluation.productionFeasibility.reason})`,
    `- 개선이 필요한 부분: ${plan.evaluation.improvementNeeded}`,
  ].join("\n");
}

export function formatAllPlansText(plans: ContentPlan[]): string {
  return plans.map((plan, idx) => formatSinglePlanText(plan, idx)).join("\n\n\n");
}
