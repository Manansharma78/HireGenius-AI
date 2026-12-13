import api from "./api";

export const getResume = () => api.get("/resume");

export const saveResume = (data: Record<string, unknown>) =>
  api.put("/resume", data);

export const analyzeResume = () =>
  api.get("/ai/resume/analyze", {
    timeout: 60000,
  });

export const analyzeATS = (
  resume: Record<string, unknown>,
  jobDescription: string,
) =>
  api.post("/ats/analyze", {
    resume,
    jobDescription,
  });

export const getLatestATS = () => api.get("/ats/latest");
