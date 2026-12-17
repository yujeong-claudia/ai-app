import { useEffect, useRef, useState } from "react";
import type {
  ContentPlan,
  PlannerInput,
  PlannerResponse,
  RegenerateScriptResponse,
} from "./types/planner";
import { PlannerForm } from "./components/PlannerForm";
import { PlannerResults } from "./components/PlannerResults";

const STORAGE_INPUT_KEY = "ideacloud_planner_input_v1";
const STORAGE_PLANS_KEY = "ideacloud_planner_plans_v1";

const EMPTY_INPUT: PlannerInput = {
  brandOrProduct: "",
  description: "",
  targetAudience: "",
  goals: ["신규 고객 유입"],
  platforms: ["인스타그램 릴스"],
  contentTypes: ["공감형"],
  keywords: ["", "", ""],
  extraNotes: "",
};

const SAMPLE_INPUT: PlannerInput = {
  brandOrProduct: "하늘담 로스터리 · 밤에도 마시는 디카페인 드립백",
  description:
    "물만 부어 바로 내려 마시는 1회용 개별 포장 드립백 커피입니다. 카페인 부담을 줄인 원두를 사용해 오후나 저녁 시간에도 가볍게 즐길 수 있습니다. 1박스 10개입 구성으로 집이나 사무실 책상 서랍에 두고 마시기 좋습니다.",
  targetAudience:
    "오후 3시 이후 커피가 당기지만 수면 걱정 때문에 망설이는 2030 직장인 및 프리랜서",
  goals: ["신규 고객 유입", "제품 판매"],
  platforms: ["인스타그램 릴스", "유튜브 쇼츠"],
  contentTypes: ["공감형", "제품 소개형"],
  keywords: ["포근한", "부담 없는", "현실적인"],
  extraNotes:
    "1인 사업자가 사무실 책상에서 스마트폰으로 얼굴 노출 없이 손과 커피 내리는 모습 위주로 찍고 싶습니다.",
};

export default function App() {
  const [input, setInput] = useState<PlannerInput>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_INPUT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PlannerInput> & {
          goal?: PlannerInput["goals"][number];
          platform?: PlannerInput["platforms"][number];
          contentType?: PlannerInput["contentTypes"][number];
        };
        if (
          typeof parsed.brandOrProduct === "string" &&
          typeof parsed.description === "string" &&
          typeof parsed.targetAudience === "string" &&
          Array.isArray(parsed.keywords) &&
          parsed.keywords.length === 3
        ) {
          const goals = Array.isArray(parsed.goals)
            ? parsed.goals
            : parsed.goal
              ? [parsed.goal]
              : EMPTY_INPUT.goals;
          const platforms = Array.isArray(parsed.platforms)
            ? parsed.platforms
            : parsed.platform
              ? [parsed.platform]
              : EMPTY_INPUT.platforms;
          const contentTypes = Array.isArray(parsed.contentTypes)
            ? parsed.contentTypes
            : parsed.contentType
              ? [parsed.contentType]
              : EMPTY_INPUT.contentTypes;

          return {
            brandOrProduct: parsed.brandOrProduct,
            description: parsed.description,
            targetAudience: parsed.targetAudience,
            goals,
            platforms,
            contentTypes,
            keywords: [
              String(parsed.keywords[0] ?? ""),
              String(parsed.keywords[1] ?? ""),
              String(parsed.keywords[2] ?? ""),
            ],
            extraNotes: typeof parsed.extraNotes === "string" ? parsed.extraNotes : "",
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return EMPTY_INPUT;
  });

  const [plans, setPlans] = useState<ContentPlan[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PLANS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ContentPlan[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [isLoading, setIsLoading] = useState(false);
  const [regeneratingIndex, setRegeneratingIndex] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [resultError, setResultError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_INPUT_KEY, JSON.stringify(input));
    } catch {
      // ignore storage errors
    }
  }, [input]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PLANS_KEY, JSON.stringify(plans));
    } catch {
      // ignore storage errors
    }
  }, [plans]);

  const validateClientInput = (): string | null => {
    if (!input.brandOrProduct.trim()) {
      return "1. 브랜드 또는 제품명을 입력해 주세요.";
    }
    if (input.description.trim().length < 10) {
      return "2. 제품 및 서비스 소개를 10자 이상 입력해 주세요.";
    }
    if (!input.targetAudience.trim()) {
      return "3. 타깃 고객을 입력해 주세요.";
    }
    if (input.goals.length === 0) {
      return "4. 콘텐츠 제작 목적을 1개 이상 선택해 주세요.";
    }
    if (input.platforms.length === 0) {
      return "5. 업로드 플랫폼을 1개 이상 선택해 주세요.";
    }
    if (input.contentTypes.length === 0) {
      return "6. 콘텐츠 유형을 1개 이상 선택해 주세요.";
    }
    if (input.keywords.some((k) => !k.trim())) {
      return "7. 브랜드 키워드 3개를 모두 입력해 주세요.";
    }
    return null;
  };

  const handleLoadSample = () => {
    setInput(SAMPLE_INPUT);
    setFormError(null);
    setResultError(null);
    document
      .getElementById("planner-input")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleReset = () => {
    setInput(EMPTY_INPUT);
    setPlans([]);
    setFormError(null);
    setResultError(null);
  };

  const handleGeneratePlans = async () => {
    const validationError = validateClientInput();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError(null);
    setResultError(null);
    setIsLoading(true);

    if (window.innerWidth < 1024) {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    try {
      const response = await fetch("/api/generate-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      const data = (await response.json()) as PlannerResponse & { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "기획안 생성 요청에 실패했습니다.");
      }

      setPlans(data.plans);

      if (window.innerWidth < 1024) {
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 80);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "콘텐츠 기획안을 만드는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.";
      setFormError(msg);
      if (plans.length > 0) {
        setResultError(msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerateScript = async (planIndex: number) => {
    const targetPlan = plans[planIndex];
    if (!targetPlan) return;

    const validationError = validateClientInput();
    if (validationError) {
      setResultError(validationError);
      return;
    }

    setResultError(null);
    setRegeneratingIndex(planIndex);

    try {
      const response = await fetch("/api/regenerate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, plan: targetPlan }),
      });

      const data = (await response.json()) as RegenerateScriptResponse & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || "대본 재생성 요청에 실패했습니다.");
      }

      setPlans((prev) =>
        prev.map((item, idx) =>
          idx === planIndex
            ? {
                ...item,
                hook: data.hook,
                scenes: data.scenes,
                filmingIdea: data.filmingIdea,
                evaluation: data.evaluation,
              }
            : item
        )
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "대본을 다시 생성하는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.";
      setResultError(msg);
    } finally {
      setRegeneratingIndex(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#D7ECFF] via-[#EAF5FF] to-[#F5FAFF] text-[#0F2942]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-sky-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:h-16 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display flex shrink-0 items-center gap-2 text-xl font-bold tracking-tight text-[#0F2942] whitespace-nowrap"
          >
            <svg
              viewBox="0 0 28 20"
              className="h-6 w-7 shrink-0 text-[#0284C7]"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M22.4 8.2C21.8 4.4 18.5 1.5 14.5 1.5c-3.3 0-6.2 2-7.4 4.9C3.6 6.8 1 9.7 1 13.2 1 17 4 20 7.8 20h13.8c3 0 5.4-2.4 5.4-5.4 0-2.8-2-5.1-4.6-6.4z" />
            </svg>
            <span>아이디어 구름</span>
          </a>

          <nav
            aria-label="페이지 섹션"
            className="hidden items-center gap-6 text-[15px] font-medium text-[#375573] md:flex"
          >
            <a
              href="#planner-input"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0284C7] hover:underline hover:underline-offset-4"
            >
              정보 입력
            </a>
            <a
              href="#planner-results"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0284C7] hover:underline hover:underline-offset-4"
            >
              기획안 3개
            </a>
            <a
              href="#service-rules"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0284C7] hover:underline hover:underline-offset-4"
            >
              이용 원칙
            </a>
          </nav>

          <div className="shrink-0">
            <a
              href="#planner-input"
              className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-xl bg-[#0284C7] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0369A1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
            >
              기획 시작하기
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        {/* Hero */}
        <section className="mb-8 max-w-3xl sm:mb-10">
          <h1 className="text-3xl leading-[1.25] font-bold tracking-tight text-[#0F2942] [text-wrap:balance] sm:text-4xl">
            아이디어 구름과 함께 바로 찍을 수 있는 SNS 콘텐츠 3편을 기획해 보세요
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#375573] sm:text-lg">
            브랜드·제품 정보와 타깃 고객, 제작 목적만 입력하면 첫 3초 후킹 문구부터
            장면별 대본, 촬영 연출, 게시글 캡션, 4가지 기준 평가까지 한 번에 완성합니다.
          </p>
        </section>

        {/* Input & Results 2-Column Workspace */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <PlannerForm
              value={input}
              onChange={setInput}
              onSubmit={handleGeneratePlans}
              onLoadSample={handleLoadSample}
              onReset={handleReset}
              isLoading={isLoading}
              errorMessage={formError}
            />
          </div>

          <div ref={resultsRef} className="lg:col-span-7">
            <PlannerResults
              plans={plans}
              isLoading={isLoading}
              regeneratingIndex={regeneratingIndex}
              errorMessage={resultError}
              onRegenerateAll={handleGeneratePlans}
              onRegenerateScript={handleRegenerateScript}
              onLoadSample={handleLoadSample}
            />
          </div>
        </div>

        {/* Service Principles */}
        <section
          id="service-rules"
          aria-labelledby="rules-heading"
          className="mt-12 rounded-3xl border border-sky-200/80 bg-white/90 p-6 sm:mt-14 sm:p-8"
        >
          <h2 id="rules-heading" className="text-xl font-bold text-[#0F2942] sm:text-2xl">
            아이디어 구름이 지키는 콘텐츠 기획 원칙
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <h3 className="text-base font-bold text-[#0284C7] sm:text-[17px]">
                01. 없는 정보와 수치 지어내지 않기
              </h3>
              <p className="mt-1.5 text-base leading-relaxed text-[#375573]">
                입력하지 않은 제품 효능, 고객 후기, 판매 통계는 임의로 만들지 않고 부족한 부분은 [확인 필요]로 안내합니다.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0284C7] sm:text-[17px]">
                02. 과장 광고 없는 진정성 있는 톤
              </h3>
              <p className="mt-1.5 text-base leading-relaxed text-[#375573]">
                과장되거나 오해 소지가 있는 문구를 피하고, 브랜드 키워드 3개와 콘텐츠 목적을 최우선으로 반영합니다.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0284C7] sm:text-[17px]">
                03. 바로 촬영·업로드 가능한 실용성
              </h3>
              <p className="mt-1.5 text-base leading-relaxed text-[#375573]">
                릴스·쇼츠·틱톡 플랫폼 특성에 맞춘 대본과 캡션, 해시태그를 항목별·전체 복사 버튼으로 바로 활용할 수 있습니다.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-sky-200/70 bg-white/60 py-6 text-center text-sm text-[#4A6580]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          아이디어 구름 · 마케터와 소상공인, 크리에이터를 위한 SNS 콘텐츠 기획 스튜디오
        </div>
      </footer>
    </div>
  );
}
