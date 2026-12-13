import axios from "axios";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";

const PRIMARY_MODEL = "gemini-3.6-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

interface ATSAnalysisResult {
  atsScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  skillsMatch: {
    skill: string;
    matched: boolean;
  }[];
  recommendations: string[];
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

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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

const validateATSResult = (value: unknown): ATSAnalysisResult => {
  if (typeof value !== "object" || value === null) {
    throw new Error("Invalid ATS response from Gemini");
  }

  const parsed = value as Record<string, unknown>;

  if (typeof parsed.atsScore !== "number") {
    throw new Error("Invalid ATS score");
  }

  const isStringArray = (items: unknown): items is string[] =>
    Array.isArray(items) && items.every((item) => typeof item === "string");

  if (!isStringArray(parsed.matchedKeywords)) {
    throw new Error("Invalid matched keywords");
  }

  if (!isStringArray(parsed.missingKeywords)) {
    throw new Error("Invalid missing keywords");
  }

  if (!isStringArray(parsed.recommendations)) {
    throw new Error("Invalid ATS recommendations");
  }

  if (
    !Array.isArray(parsed.skillsMatch) ||
    !parsed.skillsMatch.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Record<string, unknown>).skill === "string" &&
        typeof (item as Record<string, unknown>).matched === "boolean",
    )
  ) {
    throw new Error("Invalid skills match");
  }

  return {
    atsScore: Math.max(0, Math.min(100, Math.round(parsed.atsScore))),
    matchedKeywords: parsed.matchedKeywords,
    missingKeywords: parsed.missingKeywords,
    skillsMatch: parsed.skillsMatch as ATSAnalysisResult["skillsMatch"],
    recommendations: parsed.recommendations,
  };
};

export const analyzeResumeForATS = async (
  resume: unknown,
  jobDescription: string,
): Promise<ATSAnalysisResult> => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const prompt = `
You are an expert Applicant Tracking System (ATS)
evaluator for HireGenius AI.

Analyze how well the student's resume matches the
provided job description.

IMPORTANT:
- This is an ATS analysis, NOT a general resume-quality score.
- Evaluate the resume specifically against the job description.
- Do not invent skills, experience, qualifications, or keywords.
- Do not recommend unrelated technologies.
- Return ONLY valid JSON.
- Do not use markdown.
- Scores must be integers from 0 to 100.

RESUME:

${JSON.stringify(resume, null, 2)}

JOB DESCRIPTION:

${jobDescription}

Evaluate:

1. ATS Score

Consider:
- Job-specific keyword relevance
- Required skills
- Technical skills
- Job responsibilities
- Education requirements
- Experience requirements
- Resume structure
- Relevance of projects and experience
- Keyword coverage

2. Matched Keywords

List important keywords from the job description
that are already represented in the student's resume.

3. Missing Keywords

List important keywords or requirements from the
job description that appear to be missing from the
student's resume.

Do not invent keywords.

4. Skills Match

Identify important skills from the job description
and indicate whether they are present in the resume.

Return objects with:

{
  "skill": "skill name",
  "matched": true
}

5. Recommendations

Give 3-5 practical recommendations for improving
the resume specifically for this job.

Do not tell the student to add a skill they do not
actually possess unless clearly phrased as a future
learning recommendation.

Return exactly:

{
  "atsScore": 0,
  "matchedKeywords": [],
  "missingKeywords": [],
  "skillsMatch": [],
  "recommendations": []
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
      console.log(`ATS ANALYSIS STARTED: ${model}`);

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
        throw new Error("Gemini returned an empty ATS response");
      }

      let parsed: unknown;

      try {
        parsed = JSON.parse(output);
      } catch {
        throw new Error("Gemini returned invalid ATS JSON");
      }

      const result = validateATSResult(parsed);

      console.log(`ATS ANALYSIS SUCCESS: ${model}`);

      return result;
    } catch (error: unknown) {
      lastError = error;

      if (axios.isAxiosError(error)) {
        console.error(
          `ATS Gemini error (${model}):`,
          error.response?.data || error.message,
        );
      } else if (error instanceof Error) {
        console.error(`ATS Gemini error (${model}):`, error.message);
      } else {
        console.error(`ATS Gemini error (${model}):`, error);
      }

      if (!isRetryableError(error) || i === models.length - 1) {
        throw error;
      }

      console.log("ATS primary model failed. Trying fallback model...");

      await sleep(1500);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Unable to analyze resume for ATS");
};
