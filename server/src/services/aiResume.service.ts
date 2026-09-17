import axios from "axios";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";

const PRIMARY_MODEL = "gemini-3.6-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const isRetryableError = (error: any) => {
  const status = error?.response?.status;

  return status === 429 || status === 500 || status === 503;
};

export const analyzeResumeWithAI = async (resume: any) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  /*
   * =====================================================
   * RESUME BUILDER AI
   *
   * ATS scoring is intentionally NOT included here.
   * ATS analysis will be handled by the ATS Scanner.
   * =====================================================
   */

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
        parts: [
          {
            text: prompt,
          },
        ],
      },
    ],

    generationConfig: {
      responseMimeType: "application/json",
    },
  };

  /*
   * =====================================================
   * TRY GEMINI
   * =====================================================
   */

  const models = [PRIMARY_MODEL, FALLBACK_MODEL];

  let lastError: any = null;

  for (const model of models) {
    /*
     * Retry each model up to 3 times.
     *
     * 1st retry  -> 2 seconds
     * 2nd retry  -> 4 seconds
     * 3rd retry  -> 8 seconds
     */

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        console.log(`AI RESUME ANALYSIS: ${model} attempt ${attempt + 1}/3`);

        const response = await axios.post(
          `${GEMINI_API_URL}/${model}:generateContent`,
          requestBody,
          {
            headers: {
              "Content-Type": "application/json",

              "x-goog-api-key": apiKey,
            },

            timeout: 30000,
          },
        );

        const output =
          response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

        if (!output) {
          throw new Error("Gemini returned an empty response");
        }

        /*
         * =================================================
         * PARSE JSON
         * =================================================
         */

        try {
          const parsed = JSON.parse(output);

          /*
           * Basic validation so malformed AI output
           * doesn't get saved to MongoDB.
           */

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

          /*
           * Keep score inside 0-100.
           */

          parsed.resumeScore = Math.max(
            0,
            Math.min(100, Math.round(parsed.resumeScore)),
          );

          console.log(`AI RESUME ANALYSIS SUCCESS: ${model}`);

          return parsed;
        } catch (parseError) {
          console.error("Gemini returned invalid JSON:", output);

          throw new Error("AI returned invalid analysis format");
        }
      } catch (error: any) {
        lastError = error;

        const status = error?.response?.status;

        console.error(
          `Gemini error (${model}, attempt ${attempt + 1}):`,
          error?.response?.data || error?.message || error,
        );

        /*
         * If this isn't a temporary Gemini error,
         * don't keep retrying it.
         */

        if (!isRetryableError(error)) {
          throw error;
        }

        /*
         * If there are retries remaining,
         * wait using exponential backoff.
         */

        if (attempt < 2) {
          const delay = 2000 * Math.pow(2, attempt);

          console.log(
            `Gemini ${status || "temporary"} error. Retrying in ${
              delay / 1000
            } seconds...`,
          );

          await sleep(delay);
        }
      }
    }

    /*
     * Primary model failed after all retries.
     *
     * Move to fallback model.
     */

    console.warn(`Primary Gemini model ${model} failed. Trying next model...`);
  }

  /*
   * =====================================================
   * ALL MODELS FAILED
   * =====================================================
   */

  console.error("All Gemini resume analysis attempts failed.");

  throw lastError || new Error("Unable to analyze resume");
};
