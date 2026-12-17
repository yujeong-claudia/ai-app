import { RefreshCw } from "lucide-react";
import type { ContentPlan } from "../types/planner";
import {
  countCharacters,
  formatScenesText,
  formatSinglePlanText,
} from "../utils/formatters";
import { CopyButton } from "./CopyButton";
import { HighlightText } from "./HighlightText";

interface PlanCardProps {
  plan: ContentPlan;
  index: number;
  onRegenerateScript: (planIndex: number) => void;
  isRegeneratingScript: boolean;
}

function getScoreLabel(score: number): { text: string; toneClass: string } {
  if (score >= 4) {
    return { text: "우수", toneClass: "text-[#0369A1]" };
  }
  if (score === 3) {
    return { text: "보통", toneClass: "text-slate-700" };
  }
  return { text: "보완 필요", toneClass: "text-amber-800" };
}

export function PlanCard({
  plan,
  index,
  onRegenerateScript,
  isRegeneratingScript,
}: PlanCardProps) {
  const fullText = formatSinglePlanText(plan, index);
  const fullCounts = countCharacters(fullText);
  const scenesText = formatScenesText(plan.scenes);
  const captionCounts = countCharacters(plan.caption);
  const hashtagsText = plan.hashtags.join(" ");

  const evaluationItems = [
    { key: "targetFit", label: "타깃 적합성", data: plan.evaluation.targetFit },
    { key: "hookingAppeal", label: "후킹 매력도", data: plan.evaluation.hookingAppeal },
    { key: "brandFit", label: "브랜드 적합성", data: plan.evaluation.brandFit },
    {
      key: "productionFeasibility",
      label: "제작 현실성",
      data: plan.evaluation.productionFeasibility,
    },
  ] as const;

  const totalEvalScore =
    plan.evaluation.targetFit.score +
    plan.evaluation.hookingAppeal.score +
    plan.evaluation.brandFit.score +
    plan.evaluation.productionFeasibility.score;

  return (
    <article
      aria-labelledby={`plan-title-${plan.id}`}
      className="rounded-3xl border border-sky-200/90 bg-white p-5 shadow-sm shadow-sky-900/5 sm:p-8"
    >
      {/* Card Header */}
      <div className="flex flex-col gap-4 border-b border-sky-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="font-mono-num flex flex-wrap items-center gap-2 text-sm font-semibold text-[#0369A1]">
            <span>기획안 0{index + 1}</span>
            <span className="text-sky-300" aria-hidden="true">·</span>
            <span className="text-[#4A6580]">
              총 {fullCounts.withSpaces.toLocaleString()}자 (공백 제외{" "}
              {fullCounts.withoutSpaces.toLocaleString()}자)
            </span>
          </div>
          <h3
            id={`plan-title-${plan.id}`}
            className="mt-2 text-2xl leading-snug font-bold tracking-tight text-[#0F2942] [text-wrap:balance]"
          >
            <HighlightText text={plan.title} />
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onRegenerateScript(index)}
            disabled={isRegeneratingScript}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-[#0369A1] transition-colors hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
          >
            <RefreshCw
              className={`h-4 w-4 shrink-0 ${isRegeneratingScript ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>{isRegeneratingScript ? "대본 다시 생성 중..." : "대본만 다시 생성"}</span>
          </button>

          <CopyButton
            text={fullText}
            label="이 기획안 전체 복사"
            variant="primary"
          />
        </div>
      </div>

      {/* 1~4: 전략 요약 (제목, 기획 의도, 타깃 고객, 추천 이유) */}
      <div className="grid grid-cols-1 gap-6 py-6 md:grid-cols-2">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-base font-bold text-[#0F2942] sm:text-[17px]">
              1. 콘텐츠 제목
            </h4>
            <CopyButton text={plan.title} label="제목 복사" />
          </div>
          <p className="mt-2 text-base leading-[1.7] text-[#1E3A56] sm:text-[17px]">
            <HighlightText text={plan.title} />
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-base font-bold text-[#0F2942] sm:text-[17px]">
              2. 기획 의도
            </h4>
            <CopyButton text={plan.intent} label="의도 복사" />
          </div>
          <p className="mt-2 text-base leading-[1.7] text-[#1E3A56] sm:text-[17px]">
            <HighlightText text={plan.intent} />
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-base font-bold text-[#0F2942] sm:text-[17px]">
              3. 타깃 고객
            </h4>
            <CopyButton text={plan.targetAudience} label="타깃 복사" />
          </div>
          <p className="mt-2 text-base leading-[1.7] text-[#1E3A56] sm:text-[17px]">
            <HighlightText text={plan.targetAudience} />
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-base font-bold text-[#0F2942] sm:text-[17px]">
              4. 추천 이유 및 차별화 포인트
            </h4>
            <CopyButton text={plan.recommendationReason} label="이유 복사" />
          </div>
          <p className="mt-2 text-base leading-[1.7] text-[#1E3A56] sm:text-[17px]">
            <HighlightText text={plan.recommendationReason} />
          </p>
        </div>
      </div>

      {/* 5: 첫 3초 후킹 문구 */}
      <div className="border-t border-sky-100 py-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-lg font-bold text-[#0F2942]">
            5. 첫 3초 후킹 문구
          </h4>
          <CopyButton text={plan.hook} label="후킹 복사" variant="secondary" />
        </div>
        <div className="mt-3 rounded-2xl border border-sky-200 bg-[#F4F9FF] p-4 text-lg leading-relaxed font-semibold text-[#0F2942] sm:p-5 sm:text-xl">
          <HighlightText text={plan.hook} />
        </div>
      </div>

      {/* 6: 장면별 상세 대본 */}
      <div className="border-t border-sky-100 py-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <h4 className="text-lg font-bold text-[#0F2942]">
              6. 장면별 상세 대본
            </h4>
            <span className="font-mono-num text-sm text-[#4A6580]">
              총 {plan.scenes.length}장면
            </span>
          </div>
          <CopyButton text={scenesText} label="대본 복사" variant="secondary" />
        </div>

        <div
          className={`mt-4 divide-y divide-sky-100 rounded-2xl border border-sky-200/80 bg-[#F9FCFF] transition-opacity ${
            isRegeneratingScript ? "opacity-55" : "opacity-100"
          }`}
        >
          {plan.scenes.map((scene) => (
            <div key={scene.sceneNumber} className="p-4 sm:p-5">
              <div className="font-mono-num flex flex-wrap items-center gap-2 text-sm font-bold text-[#0369A1]">
                <span>장면 {scene.sceneNumber}</span>
                <span className="text-sky-300" aria-hidden="true">·</span>
                <span>{scene.timeRange}</span>
              </div>
              <dl className="mt-2.5 space-y-2 text-base leading-relaxed text-[#1E3A56] sm:text-[17px]">
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-12 sm:gap-3">
                  <dt className="font-semibold text-[#4A6580] sm:col-span-3">화면 구도</dt>
                  <dd className="sm:col-span-9">
                    <HighlightText text={scene.visual} />
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-12 sm:gap-3">
                  <dt className="font-semibold text-[#4A6580] sm:col-span-3">대사 · 내레이션</dt>
                  <dd className="font-medium text-[#0F2942] sm:col-span-9">
                    <HighlightText text={scene.narration} />
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-12 sm:gap-3">
                  <dt className="font-semibold text-[#4A6580] sm:col-span-3">화면 자막</dt>
                  <dd className="text-[#0369A1] sm:col-span-9">
                    <HighlightText text={scene.subtitle} />
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </div>

      {/* 7: 촬영 및 화면 연출 아이디어 */}
      <div className="border-t border-sky-100 py-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-lg font-bold text-[#0F2942]">
            7. 촬영 및 화면 연출 아이디어
          </h4>
          <CopyButton text={plan.filmingIdea} label="연출 복사" />
        </div>
        <p className="mt-2.5 text-base leading-[1.75] whitespace-pre-wrap text-[#1E3A56] sm:text-[17px]">
          <HighlightText text={plan.filmingIdea} />
        </p>
      </div>

      {/* 8~10: 캡션, CTA, 해시태그 */}
      <div className="space-y-6 border-t border-sky-100 py-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-2">
              <h4 className="text-lg font-bold text-[#0F2942]">
                8. 게시글 캡션
              </h4>
              <span className="font-mono-num text-sm text-[#4A6580]">
                {captionCounts.withSpaces.toLocaleString()}자
              </span>
            </div>
            <CopyButton text={plan.caption} label="캡션 복사" variant="secondary" />
          </div>
          <div className="mt-3 rounded-2xl border border-sky-200/80 bg-[#F7FBFF] p-4 text-base leading-[1.8] whitespace-pre-wrap text-[#0F2942] sm:p-5 sm:text-[17px]">
            <HighlightText text={plan.caption} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-lg font-bold text-[#0F2942]">
                9. 행동 유도 문구 (CTA)
              </h4>
              <CopyButton text={plan.cta} label="CTA 복사" />
            </div>
            <p className="mt-2.5 text-base leading-[1.75] font-medium text-[#0F2942] sm:text-[17px]">
              <HighlightText text={plan.cta} />
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <h4 className="text-lg font-bold text-[#0F2942]">
                  10. 추천 해시태그
                </h4>
                <span className="font-mono-num text-sm text-[#4A6580]">
                  {plan.hashtags.length}개
                </span>
              </div>
              <CopyButton text={hashtagsText} label="해시태그 복사" />
            </div>
            <p className="mt-2.5 text-base leading-[1.8] font-medium text-[#0369A1] sm:text-[17px]">
              {hashtagsText}
            </p>
          </div>
        </div>
      </div>

      {/* 7. 기획안 평가 (4가지 기준 5점 만점 + 개선 필요 부분) */}
      <div className="border-t border-sky-200 pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-lg font-bold text-[#0F2942] sm:text-xl">
            기획안 자체 평가 (4가지 기준)
          </h4>
          <span className="font-mono-num text-base font-bold text-[#0369A1]">
            종합 {totalEvalScore} / 20점
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {evaluationItems.map(({ key, label, data }) => {
            const status = getScoreLabel(data.score);
            const widthPct = Math.round((data.score / 5) * 100);
            return (
              <div
                key={key}
                className="rounded-2xl border border-sky-200/80 bg-[#F7FBFF] p-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-base font-bold text-[#0F2942]">
                    {label}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-sm font-semibold ${status.toneClass}`}>
                      {status.text}
                    </span>
                    <span className="font-mono-num text-lg font-bold text-[#0284C7]">
                      {data.score} / 5점
                    </span>
                  </div>
                </div>
                <div
                  className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-sky-100"
                  role="progressbar"
                  aria-valuenow={data.score}
                  aria-valuemin={0}
                  aria-valuemax={5}
                  aria-label={`${label} ${data.score}점 / 5점`}
                >
                  <div
                    className="h-full rounded-full bg-[#0284C7] transition-all duration-300"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#274663] sm:text-[15px]">
                  <HighlightText text={data.reason} />
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5">
          <h5 className="text-base font-bold text-amber-950">
            개선이 필요한 부분
          </h5>
          <p className="mt-1.5 text-base leading-relaxed text-amber-950">
            <HighlightText text={plan.evaluation.improvementNeeded} />
          </p>
        </div>
      </div>
    </article>
  );
}
