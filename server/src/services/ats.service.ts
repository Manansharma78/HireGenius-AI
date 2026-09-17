import axios from "axios";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";

const MODEL = "gemini-3.6-flash";

export const analyzeResumeForATS = async (
  resume: any,
  jobDescription: string,
) => {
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

  try {
    const response = await axios.post(
      `${GEMINI_API_URL}/${MODEL}:generateContent`,
      {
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
      },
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
      throw new Error("Gemini returned an empty ATS response");
    }

    try {
      const result = JSON.parse(output);

      result.atsScore = Math.max(
        0,
        Math.min(100, Math.round(result.atsScore || 0)),
      );

      return result;
    } catch {
      console.error("Invalid ATS JSON:", output);

      throw new Error("AI returned invalid ATS analysis format");
    }
  } catch (error: any) {
    console.error(
      "ATS analysis error:",
      error?.response?.data || error?.message || error,
    );

    throw error;
  }
};
