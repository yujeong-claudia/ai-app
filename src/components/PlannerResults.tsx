import { RefreshCw, Lightbulb, CheckCircle2, ShieldCheck } from "lucide-react";
import type { ContentPlan } from "../types/planner";
import { countCharacters, formatAllPlansText } from "../utils/formatters";
import { CopyButton } from "./CopyButton";
import { PlanCard } from "./PlanCard";

interface PlannerResultsProps {
  plans: ContentPlan[];
  isLoading: boolean;
  regeneratingIndex: number | null;
  errorMessage: string | null;
  onRegenerateAll: () => void;
  onRegenerateScript: (planIndex: number) => void;
  onLoadSample: () => void;
}

export function PlannerResults({
  plans,
  isLoading,
  regeneratingIndex,
  errorMessage,
  onRegenerateAll,
  onRegenerateScript,
  onLoadSample,
}: PlannerResultsProps) {
  if (isLoading) {
    return (
      <section
        id="planner-results"
        aria-live="polite"
        className="rounded-3xl border border-sky-200/90 bg-white p-6 shadow-sm shadow-sky-900/5 sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span
            className="h-6 w-6 animate-spin rounded-full border-2 border-sky-200 border-t-[#0284C7]"
            aria-hidden="true"
          />
          <h2 className="text-xl font-bold text-[#0F2942] sm:text-2xl">
            맞춤형 SNS 콘텐츠 기획안 3개를 구상하고 있습니다
          </h2>
        </div>
        <p className="mt-2 text-base leading-relaxed text-[#4A6580] sm:text-[17px]">
          타깃 고객의 관심사와 플랫폼 특성, 브랜드 키워드를 반영해
          후킹 문구부터 장면별 대본, 캡션, 자체 평가까지 작성 중입니다.
        </p>

        <div className="mt-6 space-y-5">
          {[0, 1, 2].map((skeleton) => (
            <div
              key={skeleton}
              className="space-y-3 rounded-2xl border border-sky-100 bg-[#F7FBFF] p-5"
            >
              <div className="h-6 w-2/3 animate-pulse rounded-lg bg-sky-100" />
              <div className="h-4 w-full animate-pulse rounded-lg bg-sky-100/80" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-sky-100/70" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (plans.length === 0) {
    return (
      <section
        id="planner-results"
        className="rounded-3xl border border-sky-200/90 bg-white p-6 shadow-sm shadow-sky-900/5 sm:p-8"
      >
        <h2 className="text-2xl font-bold tracking-tight text-[#0F2942]">
          생성된 기획안이 여기에 표시됩니다
        </h2>
        <p className="mt-2 text-base leading-relaxed text-[#4A6580] sm:text-[17px]">
          브랜드 정보와 타깃, 업로드할 플랫폼을 입력하면 바로 촬영에 쓸 수 있는
          콘텐츠 기획안 3개를 만들어 드립니다.
        </p>

        <div className="mt-7 space-y-4 border-t border-sky-100 pt-6">
          <h3 className="text-base font-bold text-[#0F2942] sm:text-[17px]">
            아이디어 구름이 함께 만들어 드리는 내용
          </h3>
          <ul className="space-y-3 text-base leading-relaxed text-[#274663] sm:text-[17px]">
            <li className="flex items-start gap-2.5">
              <Lightbulb className="mt-1 h-5 w-5 shrink-0 text-[#0284C7]" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-[#0F2942]">서로 다른 3가지 기획안</strong> —
                첫 3초 후킹 문구, 장면별 대본, 촬영·연출 아이디어, 캡션, CTA, 해시태그까지 한 번에 제공합니다.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-[#0284C7]" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-[#0F2942]">4가지 기준 5점 자체 평가</strong> —
                타깃 적합성, 후킹 매력도, 브랜드 적합성, 제작 현실성을 점수와 이유로 짚어 드립니다.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-[#0284C7]" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-[#0F2942]">지어내지 않는 정직한 기획</strong> —
                제공하지 않은 효능이나 후기, 수치는 만들지 않고 부족한 정보는{" "}
                <mark className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-950">
                  [확인 필요]
                </mark>
                로 표시합니다.
              </span>
            </li>
          </ul>

          <div className="pt-3">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-sky-300 bg-sky-50 px-5 py-3 text-base font-semibold text-[#0369A1] transition-colors hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
            >
              예시 정보로 먼저 체험해 보기
            </button>
          </div>
        </div>
      </section>
    );
  }

  const allPlansText = formatAllPlansText(plans);
  const allCounts = countCharacters(allPlansText);

  return (
    <section id="planner-results" aria-label="생성된 콘텐츠 기획안" className="space-y-6">
      {/* Top Action & Summary Bar */}
      <div className="flex flex-col gap-4 rounded-3xl border border-sky-200/90 bg-white p-5 shadow-sm shadow-sky-900/5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="text-xl font-bold text-[#0F2942] sm:text-2xl">
            추천 콘텐츠 기획안 {plans.length}가지
          </h2>
          <p className="font-mono-num mt-1 text-sm font-medium text-[#4A6580] sm:text-base">
            전체 결과 {allCounts.withSpaces.toLocaleString()}자 (공백 제외{" "}
            {allCounts.withoutSpaces.toLocaleString()}자)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onRegenerateAll}
            disabled={isLoading || regeneratingIndex !== null}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-[#0369A1] transition-colors hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
          >
            <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>기획안 다시 생성</span>
          </button>

          <CopyButton
            text={allPlansText}
            label="전체 기획안 복사"
            variant="primary"
          />
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-base font-medium text-rose-900"
        >
          {errorMessage}
        </div>
      )}

      {/* 3 Plan Cards */}
      <div className="space-y-6">
        {plans.map((plan, idx) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            index={idx}
            onRegenerateScript={onRegenerateScript}
            isRegeneratingScript={regeneratingIndex === idx}
          />
        ))}
      </div>
    </section>
  );
}
