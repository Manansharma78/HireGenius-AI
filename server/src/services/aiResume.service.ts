import axios from "axios";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";

const PRIMARY_MODEL = "gemini-3.6-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface ResumeAIAnalysis {
  resumeScore: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  missingContent: string[];
}

interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: {
        text?: string;
      }[];
    };
  }[];
}

const isRetryableError = (error: unknown): boolean => {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  const status = error.response?.status;

  return (
    status === 429 ||
    status === 500 ||
    status === 503 ||
    error.code === "ECONNABORTED" ||
    error.code === "ETIMEDOUT"
  );
};

const validateAnalysis = (value: unknown): ResumeAIAnalysis => {
  if (typeof value !== "object" || value === null) {
    throw new Error("Invalid Gemini response");
  }

  const parsed = value as Record<string, unknown>;

  if (typeof parsed.resumeScore !== "number") {
    throw new Error("Missing resumeScore");
  }

  if (!Array.isArray(parsed.strengths)) {
    throw new Error("Invalid strengths");
  }

  if (!Array.isArray(parsed.weaknesses)) {
    throw new Error("Invalid weaknesses");
  }

  if (!Array.isArray(parsed.suggestions)) {
    throw new Error("Invalid suggestions");
  }

  if (!Array.isArray(parsed.missingContent)) {
    throw new Error("Invalid missingContent");
  }

  const isStringArray = (items: unknown[]) =>
    items.every((item) => typeof item === "string");

  if (
    !isStringArray(parsed.strengths) ||
    !isStringArray(parsed.weaknesses) ||
    !isStringArray(parsed.suggestions) ||
    !isStringArray(parsed.missingContent)
  ) {
    throw new Error("Gemini returned invalid analysis items");
  }

  return {
    resumeScore: Math.max(0, Math.min(100, Math.round(parsed.resumeScore))),
    strengths: parsed.strengths,
    weaknesses: parsed.weaknesses,
    suggestions: parsed.suggestions,
    missingContent: parsed.missingContent,
  };
};

export const analyzeResumeWithAI = async (
  resume: unknown,
): Promise<ResumeAIAnalysis> => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const prompt = `
You are an expert resume evaluator for a recruitment
platform called HireGenius.

Analyze the student's resume below.

IMPORTANT:

- Evaluate the actual resume content.
- Do not give a high score merely because fields exist.
- Do not invent experience, skills, achievements,
  metrics, qualifications, or technologies.
- Give practical feedback that a student can actually
  implement.
- The Resume Score measures overall resume quality.
- Do NOT calculate an ATS Score.
- Do NOT perform job-description keyword matching.
- Do NOT suggest unrelated technologies.
- Scores must be integers from 0 to 100.
- Return ONLY valid JSON.
- Do not use markdown.
- Do not wrap the JSON in code fences.

RESUME:

${JSON.stringify(resume, null, 2)}

Evaluate:

1. Resume Score

Consider:

- Content quality
- Professional summary
- Skills
- Experience
- Projects
- Education
- Certifications
- Achievements
- Quantifiable impact
- Clarity
- Professionalism
- Overall completeness
- Strength of descriptions
- Quality of resume content

2. Strengths

Give 3-5 specific strengths based only on the
student's actual resume.

3. Weaknesses

Give 3-5 specific weaknesses based only on the
student's actual resume.

4. Suggestions

Give 5 practical improvements that the student
can actually make.

5. Missing Content

Identify important resume content that appears to
be missing.

Examples may include:

- Professional summary
- Project descriptions
- Achievement details
- Experience responsibilities
- Dates
- Relevant links
- Technical details
- Quantifiable results

Only mention content that is genuinely relevant
to this student's resume.

Do NOT invent information.

Return exactly this JSON structure:

{
  "resumeScore": 0,
  "strengths": [],
  "weaknesses": [],
  "suggestions": [],
  "missingContent": []
}
`;

  const requestBody = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
    },
  };

  const models = [PRIMARY_MODEL, FALLBACK_MODEL];

  let lastError: unknown;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];

    try {
      console.log(`AI RESUME ANALYSIS: ${model}`);

      const response = await axios.post<GeminiResponse>(
        `${GEMINI_API_URL}/${model}:generateContent`,
        requestBody,
        {
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          timeout: 25000,
        },
      );

      const output =
        response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

      if (!output) {
        throw new Error("Gemini returned an empty response");
      }

      let parsed: unknown;

      try {
        parsed = JSON.parse(output);
      } catch {
        throw new Error("Gemini returned invalid JSON");
      }

      const analysis = validateAnalysis(parsed);

      console.log(`AI RESUME ANALYSIS SUCCESS: ${model}`);

      return analysis;
    } catch (error: unknown) {
      lastError = error;

      if (axios.isAxiosError(error)) {
        console.error(
          `Gemini error (${model}):`,
          error.response?.data || error.message,
        );
      } else if (error instanceof Error) {
        console.error(`Gemini error (${model}):`, error.message);
      } else {
        console.error(`Gemini error (${model}):`, error);
      }

      // Do not retry invalid JSON or non-retryable errors.
      if (!isRetryableError(error) || i === models.length - 1) {
        throw error;
      }

      console.log("Primary model failed. Trying fallback model...");

      await sleep(1500);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Unable to analyze resume");
};
