import type { FormEvent } from "react";
import { RotateCcw, Sparkles, ArrowRight } from "lucide-react";
import type {
  ContentGoal,
  ContentType,
  PlannerInput,
  UploadPlatform,
} from "../types/planner";
import { countCharacters } from "../utils/formatters";

interface PlannerFormProps {
  value: PlannerInput;
  onChange: (next: PlannerInput) => void;
  onSubmit: () => void;
  onLoadSample: () => void;
  onReset: () => void;
  isLoading: boolean;
  errorMessage: string | null;
}

const GOALS: ContentGoal[] = [
  "브랜드 인지도 향상",
  "신규 고객 유입",
  "제품 판매",
  "팔로워 증가",
  "고객 소통 및 참여 유도",
];

const PLATFORMS: UploadPlatform[] = [
  "인스타그램 릴스",
  "유튜브 쇼츠",
  "틱톡",
];

const CONTENT_TYPES: ContentType[] = [
  "정보 전달형",
  "공감형",
  "상황극",
  "제품 소개형",
  "트렌드 활용형",
];

export function PlannerForm({
  value,
  onChange,
  onSubmit,
  onLoadSample,
  onReset,
  isLoading,
  errorMessage,
}: PlannerFormProps) {
  const descCounts = countCharacters(value.description);

  const handleKeywordChange = (index: 0 | 1 | 2, nextVal: string) => {
    const nextKeywords: [string, string, string] = [...value.keywords] as [
      string,
      string,
      string,
    ];
    nextKeywords[index] = nextVal;
    onChange({ ...value, keywords: nextKeywords });
  };

  const toggleItem = <T extends string>(list: T[], item: T): T[] => {
    return list.includes(item)
      ? list.filter((entry) => entry !== item)
      : [...list, item];
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section
      id="planner-input"
      aria-labelledby="planner-input-heading"
      className="rounded-3xl border border-sky-200/90 bg-white p-5 shadow-sm shadow-sky-900/5 sm:p-7"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 pb-4">
        <div>
          <h2
            id="planner-input-heading"
            className="text-xl font-bold tracking-tight text-[#0F2942] sm:text-2xl"
          >
            콘텐츠 정보 입력
          </h2>
          <p className="mt-1 text-sm text-[#4A6580] sm:text-base">
            실제 제품 정보만 적어주시면 과장 없이 기획해 드립니다.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onLoadSample}
            disabled={isLoading}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-sm font-semibold text-[#0369A1] transition-colors hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>예시 채우기</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            disabled={isLoading}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>입력 내용 초기화</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* 1. 브랜드 또는 제품명 */}
        <div>
          <label
            htmlFor="brand-or-product"
            className="mb-2 block text-base font-bold text-[#0F2942] sm:text-[17px]"
          >
            1. 브랜드 또는 제품명
          </label>
          <input
            id="brand-or-product"
            type="text"
            value={value.brandOrProduct}
            onChange={(e) => onChange({ ...value, brandOrProduct: e.target.value })}
            placeholder="예: 구름로스터리 · 저카페인 드립백 커피"
            className="min-h-[48px] w-full rounded-xl border border-sky-200 bg-[#F7FBFF] px-4 py-3 text-base text-[#0F2942] placeholder:text-slate-400 transition-colors focus:border-[#0284C7] focus:bg-white focus:outline-none focus:ring-3 focus:ring-sky-500/20 sm:text-[17px]"
          />
        </div>

        {/* 2. 제품 및 서비스 소개 */}
        <div>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <label
              htmlFor="product-description"
              className="text-base font-bold text-[#0F2942] sm:text-[17px]"
            >
              2. 제품 및 서비스 소개
            </label>
            <span className="font-mono-num text-xs font-medium text-[#4A6580] sm:text-sm">
              공백 포함 {descCounts.withSpaces.toLocaleString()}자
            </span>
          </div>
          <textarea
            id="product-description"
            rows={4}
            value={value.description}
            onChange={(e) => onChange({ ...value, description: e.target.value })}
            placeholder="특징, 사용 방법, 가격대, 매장 위치 등 실제로 확인된 내용만 편하게 적어 주세요."
            className="w-full resize-y rounded-xl border border-sky-200 bg-[#F7FBFF] px-4 py-3 text-base leading-relaxed text-[#0F2942] placeholder:text-slate-400 transition-colors focus:border-[#0284C7] focus:bg-white focus:outline-none focus:ring-3 focus:ring-sky-500/20 sm:text-[17px]"
          />
        </div>

        {/* 3. 타깃 고객 */}
        <div>
          <label
            htmlFor="target-audience"
            className="mb-2 block text-base font-bold text-[#0F2942] sm:text-[17px]"
          >
            3. 타깃 고객
          </label>
          <input
            id="target-audience"
            type="text"
            value={value.targetAudience}
            onChange={(e) => onChange({ ...value, targetAudience: e.target.value })}
            placeholder="예: 오후에도 커피가 당기지만 밤에 잠을 잘 못 자는 2030 직장인"
            className="min-h-[48px] w-full rounded-xl border border-sky-200 bg-[#F7FBFF] px-4 py-3 text-base text-[#0F2942] placeholder:text-slate-400 transition-colors focus:border-[#0284C7] focus:bg-white focus:outline-none focus:ring-3 focus:ring-sky-500/20 sm:text-[17px]"
          />
        </div>

        {/* 4. 콘텐츠 제작 목적 */}
        <div>
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-base font-bold text-[#0F2942] sm:text-[17px]">
              4. 콘텐츠 제작 목적
            </span>
            <span className="text-sm text-[#4A6580]">중복 선택 가능</span>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="콘텐츠 제작 목적">
            {GOALS.map((goal) => {
              const active = value.goals.includes(goal);
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() =>
                    onChange({ ...value, goals: toggleItem(value.goals, goal) })
                  }
                  aria-pressed={active}
                  className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] sm:text-[15px] ${
                    active
                      ? "border-[#0284C7] bg-[#0284C7] text-white shadow-xs"
                      : "border-sky-200 bg-[#F7FBFF] text-[#274663] hover:bg-sky-100/70"
                  }`}
                >
                  {goal}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. 업로드 플랫폼 */}
        <div>
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-base font-bold text-[#0F2942] sm:text-[17px]">
              5. 업로드 플랫폼
            </span>
            <span className="text-sm text-[#4A6580]">중복 선택 가능</span>
          </div>
          <div
            className="grid grid-cols-1 gap-2 sm:grid-cols-3"
            role="group"
            aria-label="업로드 플랫폼"
          >
            {PLATFORMS.map((platform) => {
              const active = value.platforms.includes(platform);
              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...value,
                      platforms: toggleItem(value.platforms, platform),
                    })
                  }
                  aria-pressed={active}
                  className={`min-h-[46px] shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] sm:text-[15px] ${
                    active
                      ? "border-[#0284C7] bg-[#0284C7] text-white shadow-xs"
                      : "border-sky-200 bg-[#F7FBFF] text-[#274663] hover:bg-sky-100/70"
                  }`}
                >
                  {platform}
                </button>
              );
            })}
          </div>
        </div>

        {/* 6. 콘텐츠 유형 */}
        <div>
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-base font-bold text-[#0F2942] sm:text-[17px]">
              6. 콘텐츠 유형
            </span>
            <span className="text-sm text-[#4A6580]">중복 선택 가능</span>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="콘텐츠 유형">
            {CONTENT_TYPES.map((type) => {
              const active = value.contentTypes.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...value,
                      contentTypes: toggleItem(value.contentTypes, type),
                    })
                  }
                  aria-pressed={active}
                  className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] sm:text-[15px] ${
                    active
                      ? "border-[#0284C7] bg-[#0284C7] text-white shadow-xs"
                      : "border-sky-200 bg-[#F7FBFF] text-[#274663] hover:bg-sky-100/70"
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {/* 7. 브랜드 키워드 3개 */}
        <div>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-base font-bold text-[#0F2942] sm:text-[17px]">
              7. 브랜드 키워드 3개
            </span>
            <span className="text-sm text-[#4A6580]">말투와 분위기에 반영됩니다</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {([0, 1, 2] as const).map((idx) => (
              <div key={idx}>
                <label htmlFor={`brand-keyword-${idx}`} className="sr-only">
                  브랜드 키워드 {idx + 1}
                </label>
                <input
                  id={`brand-keyword-${idx}`}
                  type="text"
                  value={value.keywords[idx]}
                  onChange={(e) => handleKeywordChange(idx, e.target.value)}
                  placeholder={
                    idx === 0
                      ? "키워드 1 (예: 담백한)"
                      : idx === 1
                        ? "키워드 2 (예: 편안한)"
                        : "키워드 3 (예: 정직한)"
                  }
                  className="min-h-[48px] w-full rounded-xl border border-sky-200 bg-[#F7FBFF] px-3.5 py-2.5 text-base text-[#0F2942] placeholder:text-slate-400 transition-colors focus:border-[#0284C7] focus:bg-white focus:outline-none focus:ring-3 focus:ring-sky-500/20"
                />
              </div>
            ))}
          </div>
        </div>

        {/* 8. 추가 요청 사항 */}
        <div>
          <label
            htmlFor="extra-notes"
            className="mb-2 block text-base font-bold text-[#0F2942] sm:text-[17px]"
          >
            8. 추가 요청 사항{" "}
            <span className="text-sm font-normal text-[#4A6580]">(선택)</span>
          </label>
          <textarea
            id="extra-notes"
            rows={2}
            value={value.extraNotes}
            onChange={(e) => onChange({ ...value, extraNotes: e.target.value })}
            placeholder="예: 얼굴 노출 없이 손과 제품 위주로 찍고 싶어요 / 반말 말고 친근한 존댓말로 써주세요"
            className="w-full resize-y rounded-xl border border-sky-200 bg-[#F7FBFF] px-4 py-3 text-base leading-relaxed text-[#0F2942] placeholder:text-slate-400 transition-colors focus:border-[#0284C7] focus:bg-white focus:outline-none focus:ring-3 focus:ring-sky-500/20 sm:text-[17px]"
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-base font-medium text-rose-900"
          >
            {errorMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0284C7] px-6 py-4 text-lg font-bold text-white shadow-sm shadow-sky-900/15 transition-all hover:bg-[#0369A1] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] disabled:cursor-not-allowed disabled:bg-sky-400"
        >
          {isLoading ? (
            <>
              <span
                className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"
                aria-hidden="true"
              />
              <span>기획안 3개를 만들고 있습니다...</span>
            </>
          ) : (
            <>
              <span>SNS 콘텐츠 기획안 3개 만들기</span>
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </section>
  );
}
