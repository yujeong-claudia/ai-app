import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import type {
  ContentPlan,
  PlanEvaluation,
  PlannerInput,
  PlannerResponse,
  RegenerateScriptResponse,
  SceneItem,
} from "./src/types/planner.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY_MISSING");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

const SYSTEM_INSTRUCTION = `당신은 마케터, 소상공인, 콘텐츠 크리에이터를 돕는 실전 SNS 콘텐츠 기획자 '아이디어 구름'입니다.

[필수 준수 규칙 - 절대 어기지 마세요]
1. 사실 기반 작성 & 지어내기 금지:
   - 사용자가 입력하지 않은 제품 성분, 효능, 효과, 가격, 할인율, 인증 내역, 고객 후기, 판매량, 통계, 수치를 절대로 임의로 만들어내지 마세요.
   - 확인되지 않은 최신 트렌드나 시장 통계를 사실처럼 말하지 마세요.
2. 부족한 정보는 반드시 [확인 필요] 표기:
   - 기획안이나 대본, 캡션에서 구체적인 제품 스펙, 실제 수치, 가격, 기간, 촬영 장소/소품 등 사용자의 확인이 필요한 부분은 지어내지 말고 '[확인 필요: 필요한 정보]' 형태로 명확히 표기하세요.
3. 과장·허위 표현 금지:
   - "100% 보장", "무조건 1위", "완치/치료", "기적의" 같은 과장 광고나 법적 오해 소지가 있는 표현을 절대 쓰지 마세요.
4. 브랜드 키워드와 목적 최우선 반영:
   - 입력된 '브랜드 키워드 3개'의 말투와 분위기를 제목, 후킹, 대본, 캡션 전반에 자연스럽게 녹여내세요.
   - 선택된 '콘텐츠 제작 목적', '업로드 플랫폼(릴스/쇼츠/틱톡 특성)', '콘텐츠 유형'을 반영해 1인 크리에이터나 소상공인이 스마트폰으로 실제 촬영 가능한 현실적인 기획안을 제안하세요.
5. 차별화된 3가지 기획안:
   - 총 3개의 기획안은 서로 다른 시각과 구성(차별화 요소 포함)을 갖춰야 합니다.
   - 추천 해시태그는 각 기획안마다 5~10개(# 포함)로 작성하세요.
6. 자체 평가(각 1~5점 정수):
   - 타깃 적합성(targetFit), 후킹 매력도(hookingAppeal), 브랜드 적합성(brandFit), 제작 현실성(productionFeasibility)을 객관적으로 평가하고 점수·이유와 개선이 필요한 부분(improvementNeeded)을 정직하게 작성하세요.`;

const SCENE_SCHEMA = {
  type: "object",
  properties: {
    sceneNumber: { type: "integer", description: "장면 번호 (1부터 시작)" },
    timeRange: { type: "string", description: "예상 시간 구간 (예: 0~3초, 3~12초)" },
    visual: { type: "string", description: "화면에 보이는 행동과 구도" },
    narration: { type: "string", description: "말하거나 내레이션할 대사" },
    subtitle: { type: "string", description: "화면에 띄울 핵심 자막" },
  },
  required: ["sceneNumber", "timeRange", "visual", "narration", "subtitle"],
};

const EVALUATION_SCHEMA = {
  type: "object",
  properties: {
    targetFit: {
      type: "object",
      properties: {
        score: { type: "integer", description: "타깃 적합성 점수 (1~5)" },
        reason: { type: "string", description: "타깃 적합성 평가 이유" },
      },
      required: ["score", "reason"],
    },
    hookingAppeal: {
      type: "object",
      properties: {
        score: { type: "integer", description: "후킹 매력도 점수 (1~5)" },
        reason: { type: "string", description: "후킹 매력도 평가 이유" },
      },
      required: ["score", "reason"],
    },
    brandFit: {
      type: "object",
      properties: {
        score: { type: "integer", description: "브랜드 적합성 점수 (1~5)" },
        reason: { type: "string", description: "브랜드 적합성 평가 이유" },
      },
      required: ["score", "reason"],
    },
    productionFeasibility: {
      type: "object",
      properties: {
        score: { type: "integer", description: "제작 현실성 점수 (1~5)" },
        reason: { type: "string", description: "제작 현실성 평가 이유" },
      },
      required: ["score", "reason"],
    },
    improvementNeeded: {
      type: "string",
      description: "이 기획안에서 보완하거나 확인이 필요한 부분",
    },
  },
  required: [
    "targetFit",
    "hookingAppeal",
    "brandFit",
    "productionFeasibility",
    "improvementNeeded",
  ],
};

const PLAN_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string", description: "콘텐츠 제목" },
    intent: { type: "string", description: "기획 의도 (타깃 고민과 제작 목적 연결)" },
    targetAudience: { type: "string", description: "핵심 타깃 고객과 상황" },
    recommendationReason: {
      type: "string",
      description: "추천 이유 및 다른 콘텐츠와의 차별화 요소",
    },
    hook: { type: "string", description: "첫 3초에 시선을 끄는 후킹 문구" },
    scenes: {
      type: "array",
      items: SCENE_SCHEMA,
      description: "4~6개 내외의 장면별 상세 대본",
    },
    filmingIdea: {
      type: "string",
      description: "현실적으로 촬영 가능한 카메라 구도, 조명, 소품, 편집 연출 아이디어",
    },
    caption: { type: "string", description: "SNS 업로드용 게시글 캡션" },
    cta: { type: "string", description: "시청자 행동 유도 문구(CTA)" },
    hashtags: {
      type: "array",
      items: { type: "string" },
      description: "추천 해시태그 5~10개 (# 포함)",
    },
    evaluation: EVALUATION_SCHEMA,
  },
  required: [
    "title",
    "intent",
    "targetAudience",
    "recommendationReason",
    "hook",
    "scenes",
    "filmingIdea",
    "caption",
    "cta",
    "hashtags",
    "evaluation",
  ],
};

const PLANS_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    plans: {
      type: "array",
      items: PLAN_SCHEMA,
      description: "서로 차별화된 총 3개의 SNS 콘텐츠 기획안",
    },
  },
  required: ["plans"],
};

const REGENERATE_SCRIPT_SCHEMA = {
  type: "object",
  properties: {
    hook: { type: "string", description: "새롭게 작성한 첫 3초 후킹 문구" },
    scenes: {
      type: "array",
      items: SCENE_SCHEMA,
      description: "새롭게 구성한 장면별 상세 대본",
    },
    filmingIdea: {
      type: "string",
      description: "새 대본에 맞춘 촬영 및 화면 연출 아이디어",
    },
    evaluation: EVALUATION_SCHEMA,
  },
  required: ["hook", "scenes", "filmingIdea", "evaluation"],
};

function clampScore(value: unknown): number {
  const num = typeof value === "number" ? Math.round(value) : Number(value);
  if (!Number.isFinite(num)) return 3;
  return Math.max(1, Math.min(5, num));
}

function normalizeScenes(rawScenes: unknown): SceneItem[] {
  if (!Array.isArray(rawScenes)) return [];
  return rawScenes.map((s, idx) => {
    const item = (s ?? {}) as Partial<SceneItem>;
    return {
      sceneNumber: typeof item.sceneNumber === "number" ? item.sceneNumber : idx + 1,
      timeRange: typeof item.timeRange === "string" && item.timeRange.trim() ? item.timeRange.trim() : `장면 ${idx + 1}`,
      visual: typeof item.visual === "string" ? item.visual.trim() : "",
      narration: typeof item.narration === "string" ? item.narration.trim() : "",
      subtitle: typeof item.subtitle === "string" ? item.subtitle.trim() : "",
    };
  });
}

function normalizeEvaluation(rawEval: unknown): PlanEvaluation {
  const ev = (rawEval ?? {}) as Partial<PlanEvaluation>;
  return {
    targetFit: {
      score: clampScore(ev.targetFit?.score),
      reason: ev.targetFit?.reason?.trim() || "타깃 고객의 관심사와 연결성을 점검했습니다.",
    },
    hookingAppeal: {
      score: clampScore(ev.hookingAppeal?.score),
      reason: ev.hookingAppeal?.reason?.trim() || "첫 3초 시선 집중력을 점검했습니다.",
    },
    brandFit: {
      score: clampScore(ev.brandFit?.score),
      reason: ev.brandFit?.reason?.trim() || "브랜드 키워드 반영도를 점검했습니다.",
    },
    productionFeasibility: {
      score: clampScore(ev.productionFeasibility?.score),
      reason:
        ev.productionFeasibility?.reason?.trim() ||
        "현실적인 촬영 및 제작 난이도를 점검했습니다.",
    },
    improvementNeeded:
      typeof ev.improvementNeeded === "string" && ev.improvementNeeded.trim()
        ? ev.improvementNeeded.trim()
        : "촬영 전 실제 제품 디테일과 [확인 필요] 항목을 보완해 주세요.",
  };
}

function normalizeHashtags(rawTags: unknown): string[] {
  if (!Array.isArray(rawTags)) return [];
  const cleaned = rawTags
    .map((tag) => (typeof tag === "string" ? tag.trim() : ""))
    .filter((tag) => tag.length > 0)
    .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`));
  return cleaned.slice(0, 10);
}

function normalizePlan(rawPlan: unknown, idx: number): ContentPlan {
  const p = (rawPlan ?? {}) as Partial<ContentPlan>;
  return {
    id: `plan-${Date.now()}-${idx + 1}`,
    title: typeof p.title === "string" && p.title.trim() ? p.title.trim() : `콘텐츠 기획안 ${idx + 1}`,
    intent: typeof p.intent === "string" ? p.intent.trim() : "",
    targetAudience: typeof p.targetAudience === "string" ? p.targetAudience.trim() : "",
    recommendationReason:
      typeof p.recommendationReason === "string" ? p.recommendationReason.trim() : "",
    hook: typeof p.hook === "string" ? p.hook.trim() : "",
    scenes: normalizeScenes(p.scenes),
    filmingIdea: typeof p.filmingIdea === "string" ? p.filmingIdea.trim() : "",
    caption: typeof p.caption === "string" ? p.caption.trim() : "",
    cta: typeof p.cta === "string" ? p.cta.trim() : "",
    hashtags: normalizeHashtags(p.hashtags),
    evaluation: normalizeEvaluation(p.evaluation),
  };
}

function validatePlannerInput(
  body: Partial<PlannerInput> & {
    goal?: PlannerInput["goals"][number];
    platform?: PlannerInput["platforms"][number];
    contentType?: PlannerInput["contentTypes"][number];
  }
): {
  valid: boolean;
  error?: string;
  cleaned?: PlannerInput;
} {
  const brandOrProduct =
    typeof body.brandOrProduct === "string" ? body.brandOrProduct.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const targetAudience =
    typeof body.targetAudience === "string" ? body.targetAudience.trim() : "";

  const goals = Array.isArray(body.goals)
    ? body.goals.filter((g): g is PlannerInput["goals"][number] => typeof g === "string" && g.trim().length > 0)
    : body.goal
      ? [body.goal]
      : [];
  const platforms = Array.isArray(body.platforms)
    ? body.platforms.filter((p): p is PlannerInput["platforms"][number] => typeof p === "string" && p.trim().length > 0)
    : body.platform
      ? [body.platform]
      : [];
  const contentTypes = Array.isArray(body.contentTypes)
    ? body.contentTypes.filter((t): t is PlannerInput["contentTypes"][number] => typeof t === "string" && t.trim().length > 0)
    : body.contentType
      ? [body.contentType]
      : [];

  const rawKeywords = Array.isArray(body.keywords) ? body.keywords : [];
  const keywords = rawKeywords
    .map((k) => (typeof k === "string" ? k.trim() : ""))
    .filter((k) => k.length > 0);
  const extraNotes =
    typeof body.extraNotes === "string" ? body.extraNotes.trim() : "";

  if (!brandOrProduct) {
    return { valid: false, error: "1. 브랜드 또는 제품명을 입력해 주세요." };
  }
  if (!description || description.length < 10) {
    return {
      valid: false,
      error: "2. 제품 및 서비스 소개를 10자 이상 구체적으로 입력해 주세요.",
    };
  }
  if (!targetAudience) {
    return { valid: false, error: "3. 타깃 고객을 입력해 주세요." };
  }
  if (goals.length === 0) {
    return { valid: false, error: "4. 콘텐츠 제작 목적을 1개 이상 선택해 주세요." };
  }
  if (platforms.length === 0) {
    return { valid: false, error: "5. 업로드 플랫폼을 1개 이상 선택해 주세요." };
  }
  if (contentTypes.length === 0) {
    return { valid: false, error: "6. 콘텐츠 유형을 1개 이상 선택해 주세요." };
  }
  if (keywords.length < 3) {
    return { valid: false, error: "7. 브랜드 키워드 3개를 모두 입력해 주세요." };
  }

  return {
    valid: true,
    cleaned: {
      brandOrProduct,
      description,
      targetAudience,
      goals,
      platforms,
      contentTypes,
      keywords: [keywords[0], keywords[1], keywords[2]],
      extraNotes,
    },
  };
}

function buildInputPrompt(input: PlannerInput): string {
  return [
    `1. 브랜드 또는 제품명: ${input.brandOrProduct}`,
    `2. 제품 및 서비스 소개: ${input.description}`,
    `3. 타깃 고객: ${input.targetAudience}`,
    `4. 콘텐츠 제작 목적: ${input.goals.join(", ")}`,
    `5. 업로드 플랫폼: ${input.platforms.join(", ")}`,
    `6. 콘텐츠 유형: ${input.contentTypes.join(", ")}`,
    `7. 브랜드 키워드 3개: ${input.keywords.join(", ")}`,
    `8. 추가 요청 사항: ${input.extraNotes ? input.extraNotes : "없음"}`,
  ].join("\n");
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/generate-plans", async (req, res) => {
    try {
      const validation = validatePlannerInput(req.body as Partial<PlannerInput>);
      if (!validation.valid || !validation.cleaned) {
        return res.status(400).json({ error: validation.error });
      }

      const input = validation.cleaned;
      const ai = getGeminiClient();

      const prompt = [
        "다음 브랜드 정보를 바탕으로 실제 SNS에 업로드해 활용할 수 있는 서로 다른 3개의 콘텐츠 기획안을 작성해 주세요.",
        "",
        buildInputPrompt(input),
        "",
        "[작성 가이드]",
        `- 선택된 플랫폼(${input.platforms.join(", ")})의 시청 패턴과 화면 비율·호흡에 맞춰 첫 3초 후킹과 장면별 대본(4~6컷)을 작성하세요.`,
        `- 선택된 콘텐츠 유형('${input.contentTypes.join(", ")}')과 제작 목적('${input.goals.join(", ")}')을 조화롭게 반영하되, 3개 기획안이 각기 다른 매력과 차별화 요소를 가지도록 구성하세요.`,
        "- 제공되지 않은 제품 효능, 후기, 통계·수치는 절대 만들지 말고 부족하면 [확인 필요]로 표기하세요.",
        "- 각 기획안의 추천 해시태그는 5~10개로 작성하고, 4가지 평가 기준(타깃 적합성, 후킹 매력도, 브랜드 적합성, 제작 현실성)을 5점 만점으로 평가해 주세요.",
      ].join("\n");

      let lastError: unknown = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const interaction = await ai.interactions.create({
            model: "gemini-4-hydrogen",
            system_instruction: SYSTEM_INSTRUCTION,
            input: prompt,
            store: false,
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: PLANS_RESPONSE_SCHEMA,
            },
          });

          const rawJson = interaction.output_text?.trim();
          if (!rawJson) {
            throw new Error("EMPTY_MODEL_OUTPUT");
          }

          const parsed = JSON.parse(rawJson) as { plans?: unknown[] };
          const rawPlans = Array.isArray(parsed.plans) ? parsed.plans.slice(0, 3) : [];
          if (rawPlans.length === 0) {
            throw new Error("EMPTY_PLANS");
          }

          const result: PlannerResponse = {
            plans: rawPlans.map((plan, idx) => normalizePlan(plan, idx)),
          };
          return res.json(result);
        } catch (err) {
          lastError = err;
          if (attempt === 0) {
            await new Promise((resolve) => setTimeout(resolve, 700));
          }
        }
      }

      throw lastError;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("[/api/generate-plans error]", message);

      if (message === "GEMINI_API_KEY_MISSING") {
        return res.status(500).json({
          error:
            "서버에 GEMINI_API_KEY가 설정되지 않았습니다. Settings > Secrets에서 API 키를 확인해 주세요.",
        });
      }
      if (message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID")) {
        return res.status(403).json({
          error:
            "Gemini API 키가 유효하지 않거나 권한이 없습니다. Settings > Secrets에서 API 키를 확인해 주세요.",
        });
      }
      if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
        return res.status(429).json({
          error: "요청이 많아 잠시 제한되었습니다. 잠시 후 다시 시도해 주세요.",
        });
      }

      return res.status(500).json({
        error: "콘텐츠 기획안을 생성하는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
      });
    }
  });

  app.post("/api/regenerate-script", async (req, res) => {
    try {
      const body = req.body as {
        input?: Partial<PlannerInput>;
        plan?: Partial<ContentPlan>;
      };

      const validation = validatePlannerInput(body.input ?? {});
      if (!validation.valid || !validation.cleaned) {
        return res.status(400).json({ error: validation.error });
      }

      const plan = body.plan;
      if (!plan?.title || !plan?.intent) {
        return res.status(400).json({ error: "다시 생성할 기획안 정보가 부족합니다." });
      }

      const input = validation.cleaned;
      const ai = getGeminiClient();

      const prompt = [
        "아래 브랜드 정보와 기존 기획 방향을 유지하면서, 기존과는 다른 새로운 각도의 '첫 3초 후킹 문구', '장면별 상세 대본', '촬영 및 화면 연출 아이디어'만 새롭게 다시 작성해 주세요.",
        "",
        buildInputPrompt(input),
        "",
        "[유지할 기획안 핵심]",
        `- 콘텐츠 제목: ${plan.title}`,
        `- 기획 의도: ${plan.intent}`,
        `- 타깃 고객: ${plan.targetAudience ?? input.targetAudience}`,
        `- 기존 후킹 문구(이와 다른 표현으로 새로 작성): ${plan.hook ?? ""}`,
        "",
        "새로 작성된 대본에 맞춰 4가지 평가 기준(타깃 적합성, 후킹 매력도, 브랜드 적합성, 제작 현실성)과 개선이 필요한 부분도 함께 업데이트해 주세요.",
        "제공되지 않은 수치나 효능은 절대 지어내지 말고, 확인이 필요한 부분은 [확인 필요]로 표기하세요.",
      ].join("\n");

      let lastError: unknown = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const interaction = await ai.interactions.create({
            model: "gemini-4-hydrogen",
            system_instruction: SYSTEM_INSTRUCTION,
            input: prompt,
            store: false,
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: REGENERATE_SCRIPT_SCHEMA,
            },
          });

          const rawJson = interaction.output_text?.trim();
          if (!rawJson) {
            throw new Error("EMPTY_MODEL_OUTPUT");
          }

          const parsed = JSON.parse(rawJson) as Partial<RegenerateScriptResponse>;
          const responseData: RegenerateScriptResponse = {
            hook: typeof parsed.hook === "string" ? parsed.hook.trim() : "",
            scenes: normalizeScenes(parsed.scenes),
            filmingIdea:
              typeof parsed.filmingIdea === "string" ? parsed.filmingIdea.trim() : "",
            evaluation: normalizeEvaluation(parsed.evaluation),
          };
          return res.json(responseData);
        } catch (err) {
          lastError = err;
          if (attempt === 0) {
            await new Promise((resolve) => setTimeout(resolve, 600));
          }
        }
      }

      throw lastError;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("[/api/regenerate-script error]", message);

      if (message === "GEMINI_API_KEY_MISSING") {
        return res.status(500).json({
          error:
            "서버에 GEMINI_API_KEY가 설정되지 않았습니다. Settings > Secrets에서 API 키를 확인해 주세요.",
        });
      }
      if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
        return res.status(429).json({
          error: "요청이 많아 잠시 제한되었습니다. 잠시 후 다시 시도해 주세요.",
        });
      }

      return res.status(500).json({
        error: "대본을 다시 생성하는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Build artifacts not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`아이디어 구름 server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
